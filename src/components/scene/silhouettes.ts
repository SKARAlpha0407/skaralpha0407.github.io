/**
 * The city, drawn once into three small textures. Each colour channel is a
 * separate mask, so the shader can light, colour and reflect them on its own.
 *   far   R hills and fort    G skyline          B lit windows
 *   near  R the name          G lake palace      B palace lights
 *   fore  R palms, left       G palms, right     B rooftop sign
 * far and near cover the area above the horizon; fore covers the whole view.
 */
export interface TitleLine {
  text: string;
  /** CSS pixels from the left of the view. */
  x: number;
  /** CSS pixels from the top of the view to the text baseline. */
  baseline: number;
  font: string;
  letterSpacing: string;
}
export interface Layout {
  width: number;
  height: number;
  /** Horizon, as a fraction of the height measured from the bottom. */
  horizon: number;
}

type Ctx = CanvasRenderingContext2D;
const R = "#f00";
const G = "#0f0";
const B = "#00f";
const TAU = Math.PI * 2;

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

function layer(w: number, h: number): Ctx {
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(w));
  c.height = Math.max(2, Math.round(h));
  const ctx = c.getContext("2d", { willReadFrequently: false })!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = "lighter";
  return ctx;
}

/* ---------- far: hills, fort wall, skyline ---------- */
const ridge = (x: number, k: number): number =>
  0.5 * Math.sin(x * 2.1 + k) + 0.27 * Math.sin(x * 4.7 + k * 2.3) + 0.13 * Math.sin(x * 11.3 + k * 1.7) + 0.05 * Math.sin(x * 29 + k);

export function drawFar({ width, height, horizon }: Layout, scale: number): HTMLCanvasElement {
  const h = height * (1 - horizon) * scale;
  const w = width * scale;
  const ctx = layer(w, h);
  const u = Math.min(h, w * 0.8);
  const rnd = seeded(77);
  const span = (width / height) * 1.5;
  const hill = (px: number) => h - u * (0.105 + 0.055 * ridge((px / w) * span, 1.4) + 0.05 * Math.exp(-(((px / w - 0.2) / 0.17) ** 2)));

  ctx.fillStyle = R;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let px = 0; px <= w; px += 2) ctx.lineTo(px, hill(px));
  ctx.lineTo(w, h);
  ctx.fill();

  // Fort wall along the ridge, with crenellations, bastions and a few lamps
  const from = w * 0.03;
  const to = w * 0.47;
  const merlon = Math.max(2, u * 0.0062);
  for (let px = from, i = 0; px < to; px += merlon, i++) {
    ctx.fillStyle = R;
    ctx.fillRect(px, hill(px) - u * (i % 2 ? 0.0155 : 0.0105), merlon + 0.6, u * 0.03);
    if (i % 17 === 8) {
      const bw = merlon * 3.4;
      ctx.fillRect(px - bw / 2, hill(px) - u * 0.027, bw, u * 0.05);
      ctx.fillStyle = B;
      ctx.fillRect(px - 0.8, hill(px) - u * 0.013, 1.8, 1.8);
    }
  }

  // Skyline: dense at both ends, low in the middle where the palace and sun sit
  let px = -u * 0.02;
  while (px < w) {
    const at = px / w;
    const crowd = Math.max(Math.exp(-((at / 0.24) ** 2)), 0.92 * Math.exp(-(((at - 1) / 0.2) ** 2)));
    const bw = u * (0.022 + rnd() * 0.034);
    const bh = u * (0.02 + crowd * (0.05 + rnd() ** 1.7 * 0.27) + rnd() * 0.018);
    ctx.fillStyle = G;
    ctx.fillRect(px, h - bh, bw, bh);
    const kind = rnd();
    if (bh > u * 0.12) {
      if (kind < 0.3) ctx.fillRect(px + bw * 0.46, h - bh - u * 0.04, Math.max(1, u * 0.0022), u * 0.04);
      else if (kind < 0.6) ctx.fillRect(px + bw * 0.18, h - bh - u * 0.014, bw * 0.64, u * 0.016);
      else if (kind < 0.75) {
        ctx.beginPath();
        ctx.ellipse(px + bw / 2, h - bh, bw * 0.36, bw * 0.42, 0, Math.PI, TAU);
        ctx.fill();
      }
    }
    const cw = u * 0.0068;
    const ch = u * 0.0098;
    ctx.fillStyle = B;
    for (let wx = px + cw * 0.8; wx < px + bw - cw; wx += cw * 1.55)
      for (let wy = h - bh + ch; wy < h - ch * 0.6; wy += ch * 1.6)
        if (rnd() < 0.34) {
          ctx.globalAlpha = 0.35 + rnd() * 0.65;
          ctx.fillRect(wx, wy, cw * 0.72, ch * 0.62);
        }
    ctx.globalAlpha = 1;
    px += bw * (0.86 + rnd() * 0.3);
  }
  return ctx.canvas;
}

/* ---------- near: the name and the lake palace ---------- */
function chhatri(ctx: Ctx, cx: number, base: number, s: number): void {
  const w = s * 0.9;
  ctx.fillRect(cx - w * 0.56, base - s * 0.06, w * 1.12, s * 0.07);
  for (const k of [-0.44, -0.16, 0.16, 0.44]) ctx.fillRect(cx + k * w - s * 0.028, base - s * 0.5, s * 0.056, s * 0.46);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.78, base - s * 0.47);
  ctx.quadraticCurveTo(cx - w * 0.5, base - s * 0.53, cx - w * 0.46, base - s * 0.57);
  ctx.lineTo(cx + w * 0.46, base - s * 0.57);
  ctx.quadraticCurveTo(cx + w * 0.5, base - s * 0.53, cx + w * 0.78, base - s * 0.47);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.42, base - s * 0.56);
  ctx.bezierCurveTo(cx - w * 0.6, base - s * 0.86, cx - w * 0.2, base - s * 1.02, cx, base - s * 1.13);
  ctx.bezierCurveTo(cx + w * 0.2, base - s * 1.02, cx + w * 0.6, base - s * 0.86, cx + w * 0.42, base - s * 0.56);
  ctx.fill();
  ctx.fillRect(cx - s * 0.012, base - s * 1.32, s * 0.024, s * 0.22);
  ctx.beginPath();
  ctx.arc(cx, base - s * 1.17, s * 0.035, 0, TAU);
  ctx.fill();
}

function archPath(ctx: Ctx, x: number, base: number, w: number, h: number): void {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, base);
  ctx.lineTo(x - w / 2, base - h * 0.55);
  ctx.quadraticCurveTo(x - w / 2, base - h * 0.86, x, base - h);
  ctx.quadraticCurveTo(x + w / 2, base - h * 0.86, x + w / 2, base - h * 0.55);
  ctx.lineTo(x + w / 2, base);
  ctx.fill();
}

function palace(ctx: Ctx, cx: number, base: number, w: number): void {
  const at = (t: number) => cx + (t - 0.5) * w;
  const y = (t: number) => base - t * w;
  ctx.fillStyle = G;
  ctx.fillRect(at(-0.03), y(0.014), w * 1.06, w * 0.02);
  ctx.fillRect(at(0), y(0.112), w, w * 0.112);
  ctx.fillRect(at(-0.008), y(0.118), w * 1.016, w * 0.008);
  ctx.fillRect(at(0.13), y(0.176), w * 0.74, w * 0.07);
  ctx.fillRect(at(0.122), y(0.181), w * 0.756, w * 0.006);
  for (let i = 0; i <= 74; i++) {
    const t = i / 74;
    ctx.fillRect(at(t) - w * 0.0032, y(0.124), w * 0.0064, w * 0.008);
    if (t > 0.13 && t < 0.87) ctx.fillRect(at(t) - w * 0.0032, y(0.187), w * 0.0064, w * 0.008);
  }
  for (const t of [0.035, 0.965]) chhatri(ctx, at(t), y(0.118), w * 0.092);
  for (const t of [0.165, 0.835]) chhatri(ctx, at(t), y(0.182), w * 0.08);
  for (const t of [0.345, 0.655]) chhatri(ctx, at(t), y(0.182), w * 0.054);
  // Central pavilion under a curved bangla roof
  ctx.fillRect(at(0.415), y(0.232), w * 0.17, w * 0.056);
  ctx.beginPath();
  ctx.moveTo(at(0.392), y(0.224));
  ctx.quadraticCurveTo(at(0.425), y(0.246), at(0.5), y(0.292));
  ctx.quadraticCurveTo(at(0.575), y(0.246), at(0.608), y(0.224));
  ctx.quadraticCurveTo(at(0.5), y(0.252), at(0.392), y(0.224));
  ctx.lineTo(at(0.415), y(0.224));
  ctx.lineTo(at(0.585), y(0.224));
  ctx.fill();
  for (const t of [0.46, 0.5, 0.54]) ctx.fillRect(at(t) - w * 0.0011, y(t === 0.5 ? 0.313 : 0.29), w * 0.0022, w * 0.03);
  // Garden trees on the terrace
  const rnd = seeded(9);
  for (let i = 0; i < 44; i++) {
    const t = 0.215 + rnd() * 0.57;
    if (Math.abs(t - 0.5) < 0.1) continue;
    ctx.beginPath();
    ctx.arc(at(t), y(0.186 + rnd() * 0.016), w * (0.007 + rnd() * 0.011), 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = B;
  for (let i = 0; i < 21; i++) archPath(ctx, at(0.055 + (i * 0.89) / 20), y(0.03), w * 0.0205, w * 0.055);
  for (let i = 0; i < 13; i++) archPath(ctx, at(0.17 + (i * 0.66) / 12), y(0.13), w * 0.018, w * 0.036);
  for (const t of [0.445, 0.482, 0.518, 0.555]) archPath(ctx, at(t), y(0.186), w * 0.02, w * 0.032);
}

export function drawNear({ width, height, horizon }: Layout, title: readonly TitleLine[], scale: number): HTMLCanvasElement {
  const top = height * (1 - horizon);
  const ctx = layer(width * scale, top * scale);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.fillStyle = R;
  ctx.textBaseline = "alphabetic";
  for (const line of title) {
    ctx.font = line.font;
    if ("letterSpacing" in ctx) ctx.letterSpacing = line.letterSpacing;
    ctx.fillText(line.text, line.x, line.baseline);
  }
  const portrait = width < height * 0.9;
  const pw = portrait ? Math.min(width * 0.94, height * 0.52) : Math.min(width * 0.39, height * 0.76);
  palace(ctx, portrait ? width - pw * 0.55 : width * 0.68, top + 0.5, pw);
  ctx.restore();
  return ctx.canvas;
}

/* ---------- fore: palms and the rooftop sign ---------- */
function palm(ctx: Ctx, x: number, base: number, h: number, lean: number, seed: number): void {
  const rnd = seeded(seed);
  const tx = x + lean * h;
  const ty = base - h;
  const cx1 = x + lean * h * 0.08;
  const trunk = (t: number): [number, number] => {
    const m = 1 - t;
    return [m * m * x + 2 * m * t * cx1 + t * t * tx, m * m * base + 2 * m * t * (base - h * 0.62) + t * t * ty];
  };
  for (let i = 0; i < 150; i++) {
    const t = i / 149;
    const [px, py] = trunk(t);
    const ring = i % 4 === 0 ? 1.07 : 1;
    const r = h * (0.0135 - 0.0068 * t + 0.012 * Math.exp(-t * 16)) * ring;
    ctx.fillRect(px - r, py - h * 0.0045, r * 2, h * 0.0092);
  }
  ctx.beginPath();
  ctx.ellipse(tx, ty + h * 0.012, h * 0.018, h * 0.026, 0, 0, TAU);
  ctx.fill();

  // Leaflets are collected by thickness and stroked together: a few strokes per palm, not two thousand.
  const TIERS = 5;
  const leaflets = Array.from({ length: TIERS }, () => new Path2D());
  const fronds = 21;
  for (let f = 0; f < fronds; f++) {
    const a = Math.PI * (0.98 - (f / (fronds - 1)) * 1.96) - Math.PI / 2 + (rnd() - 0.5) * 0.16;
    const len = h * (0.3 + rnd() * 0.13);
    const drop = 0.38 + Math.abs(Math.cos(a)) * 0.5 + rnd() * 0.18;
    const ex = tx + Math.cos(a) * len;
    const ey = ty + Math.sin(a) * len * 0.78 + drop * len * 0.62;
    const mx = tx + Math.cos(a) * len * 0.56;
    const my = ty + Math.sin(a) * len * 0.95 - len * 0.12;
    const at = (t: number): [number, number] => {
      const m = 1 - t;
      return [m * m * tx + 2 * m * t * mx + t * t * ex, m * m * ty + 2 * m * t * my + t * t * ey];
    };
    ctx.lineCap = "round";
    ctx.lineWidth = h * 0.0052;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(mx, my, ex, ey);
    ctx.stroke();
    const leaves = 46;
    for (let i = 3; i <= leaves; i++) {
      const t = i / leaves;
      const [px, py] = at(t);
      const [qx, qy] = at(Math.min(1, t + 0.02));
      const dir = Math.atan2(qy - py, qx - px);
      const l = len * 0.29 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)) * (0.8 + rnd() * 0.35);
      for (const side of [-1, 1]) {
        const la = dir + side * (0.78 - t * 0.32) + (rnd() - 0.5) * 0.12;
        const ox = px + Math.cos(la) * l;
        const oy = py + Math.sin(la) * l + l * 0.34;
        const tier = leaflets[Math.min(TIERS - 1, Math.floor(t * TIERS))]!;
        tier.moveTo(px, py);
        tier.quadraticCurveTo(px + Math.cos(la) * l * 0.55, py + Math.sin(la) * l * 0.5, ox, oy);
      }
    }
  }
  leaflets.forEach((path, i) => {
    ctx.lineWidth = h * 0.0046 * (1 - ((i + 0.5) / TIERS) * 0.45);
    ctx.stroke(path);
  });
}

function undergrowth(ctx: Ctx, from: number, to: number, base: number, h: number, seed: number): void {
  const rnd = seeded(seed);
  const n = Math.round(Math.abs(to - from) / (h * 0.05)) + 8;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = from + (to - from) * t;
    const tall = h * (1 - t * 0.85) * (0.55 + rnd() * 0.6);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k - 4) * 0.27 + (rnd() - 0.5) * 0.2;
      ctx.lineWidth = Math.max(1, h * 0.02);
      ctx.beginPath();
      ctx.moveTo(x, base + 4);
      ctx.quadraticCurveTo(x + Math.cos(a) * tall * 0.5, base + Math.sin(a) * tall * 0.9, x + Math.cos(a) * tall, base + Math.sin(a) * tall * 0.72);
      ctx.stroke();
    }
  }
}

export function drawFore({ width, height, horizon }: Layout, scale: number): HTMLCanvasElement {
  const ctx = layer(width * scale, height * scale);
  ctx.save();
  ctx.scale(scale, scale);
  const portrait = width < height * 0.9;
  const side = (color: string) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
  };
  side(R);
  if (portrait) {
    palm(ctx, -width * 0.3, height * 0.55, height * 0.6, 0.0, 31);
  } else {
    palm(ctx, width * -0.09, height * 0.9, height * 1.02, -0.012, 31);
  }
  undergrowth(ctx, -10, width * (portrait ? 0.3 : 0.17), height, height * 0.1, 5);
  side(G);
  if (portrait) {
    palm(ctx, width * 1.1, height * 1.02, height * 0.43, 0.0, 83);
  } else {
    palm(ctx, width * 0.965, height * 1.05, height * 0.98, 0.035, 83);
    palm(ctx, width * 1.0, height * 1.05, height * 0.5, -0.03, 12);
  }
  undergrowth(ctx, width + 10, width * (portrait ? 0.72 : 0.85), height, height * 0.1, 8);

  // "Jaipur" in Devanagari, on a rooftop frame. On a phone the palace fills the shore, so there is no roof for it.
  if (portrait) {
    ctx.restore();
    return ctx.canvas;
  }
  const top = height * (1 - horizon);
  const size = Math.min(height * 0.032, width * 0.05);
  const sx = width * 0.255;
  ctx.fillStyle = B;
  ctx.strokeStyle = B;
  ctx.font = `700 ${size}px "Kohinoor Devanagari", "Nirmala UI", "Noto Sans Devanagari", "Mangal", sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("जयपुर", sx, top - size * 1.55);
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = Math.max(1, size * 0.07);
  ctx.beginPath();
  ctx.moveTo(sx - size * 1.35, top - size * 1.05);
  ctx.lineTo(sx + size * 1.35, top - size * 1.05);
  ctx.stroke();
  ctx.restore();
  return ctx.canvas;
}
