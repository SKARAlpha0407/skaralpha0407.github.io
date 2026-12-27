import { gsap } from "@/animations/gsap-config";
import { motionAllowed, subscribeMotion } from "@/lib/motion-preference";
import { getStory, subscribeStory } from "@/lib/story-time";
import { clamp } from "@/lib/utils";
import { skyAt } from "./palette";
import { fragment, vertex } from "./shader";
import { drawFar, drawFore, drawNear, type Layout, type TitleLine } from "./silhouettes";

const UNIFORMS = [
  "uRes", "uSun", "uMoon", "uPtr", "uT", "uHor", "uAsp", "uSink", "uName", "uSunP", "uMoonP", "uStars", "uLights", "uFore",
  "cZen", "cMid", "cLow", "cHor", "cSun", "tFar", "tNear", "tFore",
] as const;
type Uniform = (typeof UNIFORMS)[number];

interface Gpu {
  gl: WebGL2RenderingContext;
  loc: Record<Uniform, WebGLUniformLocation | null>;
  textures: WebGLTexture[];
  program: WebGLProgram;
  buffer: WebGLBuffer;
}

const isSmall = () => window.innerWidth < 800;

/** Hands the main thread back so taps and scrolling are not kept waiting. */
const breathe = () => new Promise<void>((done) => setTimeout(done, 0));

/** Compiles off the main thread where the browser can, and waits without blocking. */
async function build(gl: WebGL2RenderingContext): Promise<Gpu | null> {
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment(isSmall() ? 12 : 22));
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  if (!vs || !fs || !program || !buffer) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  if (parallel) {
    for (let i = 0; i < 400 && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR); i++)
      await new Promise((done) => setTimeout(done, 16));
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (process.env.NODE_ENV !== "production" && !gl.isContextLost()) console.error("scene shader:", gl.getShaderInfoLog(fs));
    return null;
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const loc = Object.fromEntries(UNIFORMS.map((u) => [u, gl.getUniformLocation(program, u)])) as Gpu["loc"];
  const textures = [0, 1, 2].map((unit) => {
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  });
  gl.uniform1i(loc.tFar, 0);
  gl.uniform1i(loc.tNear, 1);
  gl.uniform1i(loc.tFore, 2);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  return { gl, loc, textures, program, buffer };
}

/** Reads the hero title's own geometry, so the lettering in the sky matches the real <h1>. */
function readTitle(): TitleLine[] {
  const h1 = document.querySelector<HTMLElement>("[data-scene-title]");
  if (!h1) return [];
  const frame = h1.closest("[data-hero-stage]")?.getBoundingClientRect();
  if (!frame) return [];
  const style = getComputedStyle(h1);
  const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return [...h1.querySelectorAll<HTMLElement>("[data-line]")].map((el) => {
    const r = el.getBoundingClientRect();
    const mark = el.querySelector<HTMLElement>("[data-baseline]")?.getBoundingClientRect();
    return {
      text: el.dataset.line ?? "",
      x: r.left - frame.left,
      baseline: (mark?.bottom ?? r.bottom) - frame.top,
      font,
      letterSpacing: style.letterSpacing === "normal" ? "0px" : style.letterSpacing,
    };
  });
}

export function startScene(canvas: HTMLCanvasElement, onLive: (live: boolean) => void): () => void {
  const options: WebGLContextAttributes = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" };
  const fast = canvas.getContext("webgl2", { ...options, failIfMajorPerformanceCaveat: true });
  const gl = fast ?? canvas.getContext("webgl2", options);
  if (!gl) return () => {};

  let gpu: Gpu | null = null;
  let layout: Layout = { width: 1, height: 1, horizon: 0.3 };
  /** No graphics chip: show stills that follow the hour instead of a moving picture. */
  let still = fast === null;
  let quality = still ? 0.5 : 1;
  let job = 0;
  let running = false;
  let ready = false;
  let live = false;
  let disposed = false;
  let clock = 0;
  let slow = 0;
  let frames = 0;
  let crawl = 0;
  let spent = 0;
  let before = 0;
  let tuning = true;
  let heroRun = 1;
  let heroHeight = 1;
  const visible = new Set<Element>();
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const enter = { fore: 0 };

  const sizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall() ? 1.5 : 1.6);
    // Cap the pixel count so a 4K monitor costs no more than a laptop.
    const cap = Math.sqrt(Math.min(1, (isSmall() ? 9e5 : 2.6e6) / (layout.width * layout.height * dpr * dpr)));
    canvas.width = Math.round(layout.width * dpr * cap * quality);
    canvas.height = Math.round(layout.height * dpr * cap * quality);
  };

  const paint = () => {
    if (!gpu || !ready || disposed) return;
    const { loc } = gpu;
    const s = skyAt(getStory().hour);
    const y = window.scrollY;
    const moving = motionAllowed() && !still;
    const sink = moving ? clamp(y / heroRun, 0, 1) : 0;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(loc.uRes, canvas.width, canvas.height);
    gl.uniform1f(loc.uT, clock);
    gl.uniform1f(loc.uHor, layout.horizon);
    gl.uniform1f(loc.uAsp, layout.width / (layout.height * (1 - layout.horizon)));
    gl.uniform1f(loc.uSink, sink * sink * (3 - 2 * sink) * 0.95);
    gl.uniform1f(loc.uName, y < heroHeight ? 1 : 0);
    gl.uniform1f(loc.uFore, enter.fore);
    gl.uniform2f(loc.uPtr, ptr.x, ptr.y);
    gl.uniform2f(loc.uSun, ...s.sun);
    gl.uniform2f(loc.uMoon, ...s.moon);
    gl.uniform1f(loc.uSunP, s.sunPower);
    gl.uniform1f(loc.uMoonP, s.moonPower);
    gl.uniform1f(loc.uStars, s.stars);
    gl.uniform1f(loc.uLights, s.lights);
    gl.uniform3f(loc.cZen, ...s.zenith);
    gl.uniform3f(loc.cMid, ...s.mid);
    gl.uniform3f(loc.cLow, ...s.low);
    gl.uniform3f(loc.cHor, ...s.horizon);
    gl.uniform3f(loc.cSun, ...s.sunColor);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!live) {
      live = true;
      onLive(true);
    }
  };

  const tick = (_: number, delta: number) => {
    clock += Math.min(delta, 50) / 1000;
    ptr.x += (ptr.tx - ptr.x) * 0.045;
    ptr.y += (ptr.ty - ptr.y) * 0.045;
    // If frames keep arriving late, trade resolution for smoothness.
    frames++;
    spent += delta;
    if (delta > 24) slow++;
    if (delta > 90) crawl++;
    if (frames === 45) {
      if (crawl > 25) {
        still = true;
        quality = 0.5;
        sizeCanvas();
        sync();
      } else if (tuning) {
        // A phone held at 30 frames a second is not overloaded. Keep a lower resolution only if it helped.
        const average = spent / frames;
        if (before && average > before * 0.9) {
          quality = 1;
          tuning = false;
          sizeCanvas();
        } else if (slow > 20 && quality > 0.5) {
          before = average;
          quality *= 0.8;
          sizeCanvas();
        } else before = 0;
      }
      frames = slow = crawl = spent = 0;
    }
    paint();
  };

  const sync = () => {
    const shouldRun = !disposed && ready && gpu !== null && visible.size > 0 && !document.hidden && motionAllowed() && !still;
    if (shouldRun === running) return;
    running = shouldRun;
    if (running) gsap.ticker.add(tick);
    else gsap.ticker.remove(tick);
  };

  const upload = async () => {
    const turn = ++job;
    const scale = Math.min((window.devicePixelRatio || 1) * 0.9, isSmall() ? 1.5 : 1.35);
    const k = Math.min(scale, 2400 / layout.width);
    const layers = [() => drawFar(layout, k), () => drawNear(layout, readTitle(), k), () => drawFore(layout, Math.min(k, 1.2))];
    for (const [unit, draw] of layers.entries()) {
      const image = draw();
      await breathe();
      // A newer size, a lost context or an unmount makes this drawing out of date.
      if (turn !== job || disposed || !gpu) return false;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      image.width = image.height = 0;
      await breathe();
    }
    return turn === job && !disposed;
  };

  const measure = async () => {
    const r = canvas.getBoundingClientRect();
    const portrait = r.width < r.height * 0.9;
    layout = { width: Math.max(1, r.width), height: Math.max(1, r.height), horizon: portrait ? 0.4 : 0.31 };
    const hero = document.getElementById("top");
    heroHeight = hero?.offsetHeight ?? layout.height;
    heroRun = Math.max(1, heroHeight - window.innerHeight);
    if (!(await upload())) return;
    ready = true;
    sizeCanvas();
    paint();
    sync();
  };

  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  const ro = new ResizeObserver(([entry]) => {
    const box = entry?.contentRect;
    if (box && Math.abs(box.width - layout.width) < 1 && Math.abs(box.height - layout.height) < 1) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => void measure(), 140);
  });
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      if (visible.size) paint();
      sync();
    },
    { rootMargin: "80px" },
  );
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
    ptr.ty = 1 - (e.clientY / window.innerHeight) * 2;
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    gpu = null;
    ready = live = false;
    onLive(false);
    sync();
  };
  const onRestored = async () => {
    enter.fore = 1;
    gpu = await build(gl);
    if (gpu) await measure();
  };

  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", sync);
  const offMotion = subscribeMotion(() => {
    sync();
    if (ready) void measure();
  });
  // With motion off nothing loops; the sky is repainted only when the hour changes.
  let settle: ReturnType<typeof setTimeout> | undefined;
  const offStory = subscribeStory(() => {
    if (running || !visible.size) return;
    if (!still) return paint();
    clearTimeout(settle);
    settle = setTimeout(paint, 160);
  });

  const begin = async () => {
    await document.fonts.ready;
    if (disposed) return;
    gpu = await build(gl);
    ro.observe(canvas);
    document.querySelectorAll("[data-scene-window]").forEach((el) => io.observe(el));
    if (!gpu || disposed) return;
    await measure();
    if (disposed) return;
    if (motionAllowed() && !still) gsap.to(enter, { fore: 1, duration: 2.2, ease: "power3.out", delay: 0.1 });
    else {
      enter.fore = 1;
      paint();
    }
  };
  void begin();

  return () => {
    disposed = true;
    clearTimeout(resizeTimer);
    clearTimeout(settle);
    gsap.killTweensOf(enter);
    gsap.ticker.remove(tick);
    ro.disconnect();
    io.disconnect();
    offMotion();
    offStory();
    window.removeEventListener("pointermove", onPointer);
    document.removeEventListener("visibilitychange", sync);
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
    if (gpu) {
      gpu.textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(gpu.buffer);
      gl.deleteProgram(gpu.program);
      gpu = null;
    }
    onLive(false);
  };
}
