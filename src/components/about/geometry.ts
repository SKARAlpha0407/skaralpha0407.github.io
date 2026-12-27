import { JHAROKHA } from "@/components/ui/arch-defs";

/** Path helpers for the facade. Pure functions, run on the server, so none of this reaches the browser as script. */

const r = (v: number): string => String(Math.round(v * 10) / 10);
const pt = (x: number, y: number): string => `${r(x)} ${r(y)}`;

/** The shared jharokha as commands: ["M", [0, 1]], ["V", [.36]], ["C", [...]]... */
const COMMANDS: Array<[string, number[]]> = (JHAROKHA.match(/[MVCZ][^MVCZ]*/g) ?? []).map((c) => [
  c.charAt(0),
  (c.slice(1).match(/-?\d*\.?\d+/g) ?? []).map(Number),
]);
const SPRING = 0.36;

/**
 * The jharokha fitted to a box, keeping the arch's own proportion however tall the box is.
 * `rise` is arch height divided by width. `half` returns only apex to right foot, for drawing outwards from the top.
 */
export function arch(x: number, y: number, w: number, h: number, rise = 0.52, half = false): string {
  const X = (v: number) => x + v * w;
  const Y = (v: number) => (v >= 1 ? y + h : y + (v / SPRING) * rise * w);
  let started = !half;
  const out: string[] = half ? [`M${pt(X(0.5), y)}`] : [];
  for (const [cmd, n] of COMMANDS) {
    if (!started) {
      if (cmd === "C" && n[4] === 0.5) started = true;
      continue;
    }
    if (cmd === "V") out.push(`V${r(Y(n[0]!))}`);
    else if (cmd === "Z") out.push(half ? "" : "Z");
    else out.push(cmd + [0, 2, 4].filter((i) => i < n.length).map((i) => pt(X(n[i]!), Y(n[i + 1]!))).join(" "));
  }
  return out.join("");
}

/** A mask image with one arch-shaped hole, stretched to whatever box the stylesheet gives it. */
export function holeImage(w: number, h: number, rise?: number): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'><path d='${arch(0, 0, w, h, rise)}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export interface Facet {
  d: string;
  /** Index into the stone ramp --t0 (deep shadow) to --t8 (sunlit edge). */
  tone: number;
}

const toneOf = (v: number, lo: number, hi: number): number => Math.max(0, Math.min(8, Math.round(lo + (hi - lo) * v)));

/** Merge facets that share a tone, to keep the markup small. */
const merge = (facets: Facet[]): Facet[] => {
  const by = new Map<number, string>();
  facets.forEach((f) => by.set(f.tone, (by.get(f.tone) ?? "") + f.d));
  return [...by].map(([tone, d]) => ({ tone, d }));
};

/** Sun is low on the left. */
const SUN = -0.95;

/**
 * A ribbed solid of revolution seen straight on: dome, corbel or bud.
 * `edge` is the right-hand profile as cubic points [halfWidth, y], start then groups of three.
 */
export function loft(cx: number, edge: Array<[number, number]>, ribs: number, lo: number, hi: number): Facet[] {
  const side = (m: number, reverse: boolean): string => {
    const p = edge.map(([w, y]) => pt(cx + w * m, y));
    if (reverse) p.reverse();
    let d = p[0]!;
    for (let i = 1; i < p.length; i += 3) d += `C${p[i]} ${p[i + 1]} ${p[i + 2]}`;
    return d;
  };
  const steps = ribs * 2;
  const facets: Facet[] = [];
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / steps;
    const b = -Math.PI / 2 + (Math.PI * (i + 1)) / steps;
    const lit = 0.5 + 0.5 * Math.cos((a + b) / 2 - SUN) + (i % 2 ? -0.17 : 0.1);
    facets.push({ d: `M${side(Math.sin(a), false)}L${side(Math.sin(b), true)}Z`, tone: toneOf(Math.max(0, Math.min(1, lit)), lo, hi) });
  }
  return merge(facets);
}

export interface EaveSpec {
  cx: number;
  top: { y: number; half: number; drop: number };
  lip: { y: number; half: number; drop: number };
  ribs: number;
}
const BOW = 2.2;
const on = (cx: number, c: EaveSpec["top"], s: number): [number, number] => [cx + c.half * s, c.y + c.drop * Math.abs(s) ** BOW];

/** The curved "bangla" eave: a bent roof whose ends droop below its middle. */
export function eave({ cx, top, lip, ribs }: EaveSpec): Facet[] {
  const facets: Facet[] = [];
  const steps = ribs * 2;
  for (let i = 0; i < steps; i++) {
    const s0 = -1 + (2 * i) / steps;
    const s1 = -1 + (2 * (i + 1)) / steps;
    const lit = 0.62 - 0.38 * ((s0 + s1) / 2) + (i % 2 ? -0.26 : 0.12);
    const d = `M${pt(...on(cx, top, s0))}L${pt(...on(cx, top, s1))}L${pt(...on(cx, lip, s1))}L${pt(...on(cx, lip, s0))}Z`;
    facets.push({ d, tone: toneOf(Math.max(0, Math.min(1, lit)), 3, 8) });
  }
  return merge(facets);
}

/** A band following the eave's lip, `from` to `to` units below it. */
export function eaveBand({ cx, lip }: EaveSpec, from: number, to: number, reach = 1): string {
  const n = 28;
  const line = (dy: number) => Array.from({ length: n + 1 }, (_, i) => on(cx, lip, (-1 + (2 * i) / n) * reach)).map(([x, y]) => pt(x, y + dy));
  return `M${line(from).join("L")}L${line(to).reverse().join("L")}Z`;
}

/** Shadow of the eave on whatever is behind it: the lip slid along the light, closing to nothing at the tips. */
export function eaveShade({ cx, lip }: EaveSpec, dx: number, dy: number): string {
  const n = 28;
  const points = (k: number) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const s = -1 + (2 * i) / n;
      const [x, y] = on(cx, lip, s);
      const reach = k * (1 - Math.abs(s) ** 5);
      return pt(x + dx * reach, y + dy * reach);
    });
  return `M${points(0).join("L")}L${points(1).reverse().join("L")}Z`;
}

/** Outline of a loft, for clipping shade to it. */
export function outline(cx: number, edge: Array<[number, number]>): string {
  const run = (m: number, list: Array<[number, number]>) => {
    const p = list.map(([w, y]) => pt(cx + w * m, y));
    let d = p[0]!;
    for (let i = 1; i < p.length; i += 3) d += `C${p[i]} ${p[i + 1]} ${p[i + 2]}`;
    return d;
  };
  return `M${run(1, edge)}L${run(-1, [...edge].reverse())}Z`;
}

/** Small pendants hanging off the lip of the eave. */
export function eaveDrops({ cx, lip }: EaveSpec, dy: number, count: number, size: number): string {
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = on(cx, lip, -1 + (2 * (i + 0.5)) / count);
    const t = y + dy;
    return `M${pt(x - size, t)}C${pt(x - size, t + size)} ${pt(x - size * 0.3, t + size * 1.3)} ${pt(x, t + size * 2)}C${pt(x + size * 0.3, t + size * 1.3)} ${pt(x + size, t + size)} ${pt(x + size, t)}Z`;
  }).join("");
}

/** A row of lotus petals. Returns whole petals and their shaded right halves. */
export function petals(x0: number, x1: number, y: number, h: number, count: number, down = true): { whole: string; shade: string; rib: string } {
  const w = (x1 - x0) / count;
  const tip = down ? y + h : y - h;
  const at = (f: number) => (down ? y + h * f : y - h * f);
  let whole = "";
  let shade = "";
  let rib = "";
  for (let i = 0; i < count; i++) {
    const c = x0 + w * (i + 0.5);
    const g = w * 0.47;
    const right = `C${pt(c + g * 0.35, at(0.9))} ${pt(c + g, at(0.72))} ${pt(c + g, at(0.3))}L${pt(c + g, y)}`;
    whole += `M${pt(c - g, y)}L${pt(c - g, at(0.3))}C${pt(c - g, at(0.72))} ${pt(c - g * 0.35, at(0.9))} ${pt(c, tip)}${right}Z`;
    shade += `M${pt(c + g * 0.12, y)}L${pt(c, tip)}${right}Z`;
    rib += `M${pt(c, y)}L${pt(c, at(0.62))}`;
  }
  return { whole, shade, rib };
}

const polar = (cx: number, cy: number, rad: number, a: number): [number, number] => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];

/** One leaf or petal from `inner` to `outer` radius, pointing along angle `a`. */
export function petal(cx: number, cy: number, inner: number, outer: number, width: number, a: number): string {
  const [x0, y0] = polar(cx, cy, inner, a);
  const [x1, y1] = polar(cx, cy, outer, a);
  const mid = inner + (outer - inner) * 0.62;
  const nx = -Math.sin(a) * width;
  const ny = Math.cos(a) * width;
  const [mx, my] = polar(cx, cy, mid, a);
  return `M${pt(x0, y0)}C${pt(x0 + nx * 0.4, y0 + ny * 0.4)} ${pt(mx + nx, my + ny)} ${pt(x1, y1)}C${pt(mx - nx, my - ny)} ${pt(x0 - nx * 0.4, y0 - ny * 0.4)} ${pt(x0, y0)}Z`;
}

/** A carved flower, each petal lit by the way it faces. */
export function rosette(cx: number, cy: number, rad: number, count: number): Facet[] {
  return merge(
    Array.from({ length: count }, (_, i) => {
      const a = (Math.PI * 2 * i) / count - Math.PI / 2;
      const lit = 0.5 + 0.5 * Math.cos(a - (-Math.PI * 0.75));
      return { d: petal(cx, cy, rad * 0.24, rad, rad * 0.3, a), tone: toneOf(lit, 5, 8) };
    }),
  );
}

/** Pierced stone screen: a slab with eight-point stars and small diamonds cut out of it (use fill-rule evenodd). */
export function jaliStar(x: number, y: number, w: number, h: number, cols: number, rows: number): string {
  const cw = w / cols;
  const ch = h / rows;
  const R = Math.min(cw, ch) * 0.47;
  let d = `M${pt(x, y)}H${r(x + w)}V${r(y + h)}H${r(x)}Z`;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const cx = x + cw * (i + 0.5);
      const cy = y + ch * (j + 0.5);
      d += `M${Array.from({ length: 16 }, (_, k) => pt(...polar(cx, cy, k % 2 ? R * 0.74 : R, (Math.PI * k) / 8))).join("L")}Z`;
      if (i && j) {
        const [gx, gy] = [x + cw * i, y + ch * j];
        const q = R * 0.36;
        d += `M${pt(gx, gy - q)}L${pt(gx + q, gy)}L${pt(gx, gy + q)}L${pt(gx - q, gy)}Z`;
      }
    }
  return d;
}

/** Pierced screen with a honeycomb of hexagons, the lattice most of Jaipur's small windows use. */
export function jaliHex(x: number, y: number, w: number, h: number, size: number, bar: number): string {
  let d = `M${pt(x, y)}H${r(x + w)}V${r(y + h)}H${r(x)}Z`;
  const dx = size * Math.sqrt(3);
  const cols = Math.floor((w - bar) / dx);
  const rows = Math.floor((h - bar - size * 0.5) / (size * 1.5));
  const ox = x + (w - cols * dx) / 2;
  const oy = y + (h - (rows * 1.5 + 0.5) * size) / 2 + size;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols - (j % 2); i++) {
      const cx = ox + dx * (i + 0.5 + (j % 2) / 2);
      const cy = oy + j * size * 1.5;
      d += `M${Array.from({ length: 6 }, (_, k) => pt(...polar(cx, cy, size - bar / 2, (Math.PI * (k + 0.5)) / 3))).join("L")}Z`;
    }
  return d;
}

export interface VineNode {
  x: number;
  y: number;
  leaves: string;
  curl: string;
  flower: boolean;
}

/** A climbing stem painted from top to bottom, with a leaf spray at every bend. */
export function vine(cx: number, y0: number, y1: number, bends: number, sway: number): { stem: string; nodes: VineNode[] } {
  const step = (y1 - y0) / bends;
  let stem = `M${pt(cx, y0)}`;
  const nodes: VineNode[] = [];
  for (let i = 0; i < bends; i++) {
    const side = i % 2 ? -1 : 1;
    const a = y0 + step * i;
    const b = a + step;
    const m = a + step / 2;
    stem += `C${pt(cx + side * sway * 1.33, a + step * 0.28)} ${pt(cx + side * sway * 1.33, b - step * 0.28)} ${pt(cx, b)}`;
    // The spray grows from the bend back across the stem's hollow side.
    const hx = cx - side * sway * 0.62;
    const s = step * 0.2;
    nodes.push({
      x: hx,
      y: m,
      flower: i % 2 === 0,
      curl: `M${pt(cx + side * sway * 0.98, m - step * 0.12)}C${pt(cx + side * sway * 0.2, m - step * 0.3)} ${pt(hx - side * s * 0.5, m - step * 0.22)} ${pt(hx, m)}`,
      leaves:
        petal(cx + side * sway, m, 2, s * 1.25, s * 0.36, side > 0 ? -0.5 : Math.PI + 0.5) +
        petal(cx + side * sway, m + step * 0.1, 2, s * 1.05, s * 0.32, side > 0 ? 0.7 : Math.PI - 0.7) +
        petal(cx + side * sway * 0.55, m + step * 0.33, 2, s * 0.95, s * 0.3, side > 0 ? Math.PI - 0.5 : 0.5),
    });
  }
  return { stem, nodes };
}
