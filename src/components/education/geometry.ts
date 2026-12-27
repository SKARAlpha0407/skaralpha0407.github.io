/**
 * The jharokha as a compass construction, in units where half the span is 150.
 * Origin: the middle of the springing line. y grows downwards, as in SVG.
 *
 * Two guide circles share that origin. Every cusp sits on the outer one, at 15 degrees and
 * then every 22.5. Every foil is struck from the inner one, halfway between two cusps.
 * The last foil turns back on itself into a small counter-curve, which makes the tip.
 */
export interface Pt {
  x: number;
  y: number;
}
interface Arc {
  c: Pt;
  r: number;
  from: Pt;
  to: Pt;
  /** SVG sweep flag. */
  cw: boolean;
}

export const HALF = 150;
/** In the plate: depth of the piers below the springing line, the water line, and the moon. */
export const FOOT = 235;
export const LAKE = 188;
export const MOON = { x: 0, y: 24, r: 60 } as const;

export const CUSP_R = 125;
export const FOIL_R = 110;
export const CUSPS = [15, 37.5, 60, 82.5] as const;
export const FOILS = [26.25, 48.75, 71.25] as const;

const RAD = Math.PI / 180;
export const n = (v: number): number => Math.round(v * 100) / 100;
/** A point on the left half at `deg` above the springing line. */
export const polar = (r: number, deg: number): Pt => ({ x: -r * Math.cos(deg * RAD), y: -r * Math.sin(deg * RAD) });
const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);
const mirror = (p: Pt): Pt => ({ x: -p.x, y: p.y });
const towards = (a: Pt, b: Pt, d: number): Pt => {
  const k = d / dist(a, b);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
};

const cusps = CUSPS.map((d) => polar(CUSP_R, d));
export const foilCentres = FOILS.map((d) => polar(FOIL_R, d));
export const FOIL = dist(foilCentres[0]!, cusps[0]!);

const first = cusps[0]!;
/** The shoulder leaves the pier upright and lands on the first cusp. */
export const SHOULDER = ((first.x + HALF) ** 2 + first.y ** 2) / (2 * (first.x + HALF));
export const shoulderCentre: Pt = { x: -HALF + SHOULDER, y: 0 };

/** Outer crossing of two circles. */
function crossing(a: Pt, ra: number, b: Pt, rb: number): Pt {
  const d = dist(a, b);
  const t = (ra * ra - rb * rb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, ra * ra - t * t));
  const ux = (b.x - a.x) / d;
  const uy = (b.y - a.y) / d;
  const p = { x: a.x + ux * t, y: a.y + uy * t };
  const q1 = { x: p.x - uy * h, y: p.y + ux * h };
  const q2 = { x: p.x + uy * h, y: p.y - ux * h };
  return Math.hypot(q1.x, q1.y) > Math.hypot(q2.x, q2.y) ? q1 : q2;
}

/** The left half from pier to tip. `d` pushes the line out (positive) or in (negative), like a moulding. */
export function halfArch(d = 0): Arc[] {
  const centres = [shoulderCentre, ...foilCentres];
  const radii = [SHOULDER, FOIL, FOIL, FOIL].map((r) => r + d);
  const arcs: Arc[] = [];
  let from: Pt = { x: -HALF - d, y: 0 };

  for (let i = 0; i < 3; i++) {
    const c = centres[i]!;
    const next = centres[i + 1]!;
    if (d >= 0) {
      const to = crossing(c, radii[i]!, next, radii[i + 1]!);
      arcs.push({ c, r: radii[i]!, from, to, cw: true });
      from = to;
    } else {
      const cusp = cusps[i]!;
      const to = towards(cusp, c, -d);
      const out = towards(cusp, next, -d);
      arcs.push({ c, r: radii[i]!, from, to, cw: true }, { c: cusp, r: -d, from: to, to: out, cw: false });
      from = out;
    }
  }
  const last = centres[3]!;
  const r = radii[3]!;
  const tip = -HALF - d * 1.9;
  const g = (last.x ** 2 + (tip - last.y) ** 2 - r * r) / (2 * (-last.x + r));
  const gc: Pt = { x: -g, y: tip };
  const turn = towards(last, gc, r);
  arcs.push({ c: last, r, from, to: turn, cw: true }, { c: gc, r: g, from: turn, to: { x: 0, y: tip }, cw: false });
  return arcs;
}

const large = ({ c, from, to, cw }: Arc): number => {
  const a = Math.atan2(from.y - c.y, from.x - c.x);
  const b = Math.atan2(to.y - c.y, to.x - c.x);
  const turn = cw ? b - a : a - b;
  return (turn + 4 * Math.PI) % (2 * Math.PI) > Math.PI ? 1 : 0;
};

/** Length of the whole outline, or of its first `count` arcs and a share of the next. In arch units. */
export function archLength(base: number, count?: number, share = 1): number {
  const lengths = halfArch().map((a) => {
    const from = Math.atan2(a.from.y - a.c.y, a.from.x - a.c.x);
    const to = Math.atan2(a.to.y - a.c.y, a.to.x - a.c.x);
    return a.r * (((a.cw ? to - from : from - to) + 4 * Math.PI) % (2 * Math.PI));
  });
  if (count === undefined) return 2 * (base + lengths.reduce((s, l) => s + l, 0));
  return base + lengths.slice(0, count).reduce((s, l) => s + l, 0) + lengths[count]! * share;
}

interface Frame {
  /** Middle of the springing line. */
  x: number;
  y: number;
  /** Size of one unit. */
  k: number;
}
const at = (p: Pt, f: Frame): string => `${n(f.x + p.x * f.k)} ${n(f.y + p.y * f.k)}`;
const cmd = (a: Arc, f: Frame): string => `A${n(a.r * f.k)} ${n(a.r * f.k)} 0 ${large(a)} ${a.cw ? 1 : 0} ${at(a.to, f)}`;
const UNIT: Frame = { x: 0, y: 0, k: 1 };

/** Up the left pier from `base`, to the tip. */
export function leftPath(base: number, d = 0, f: Frame = UNIT): string {
  return `M${at({ x: -HALF - d, y: base }, f)}L${at({ x: -HALF - d, y: 0 }, f)}${halfArch(d).map((a) => cmd(a, f)).join("")}`;
}
/** Up the right pier, to the tip. */
export function rightPath(base: number, d = 0, f: Frame = UNIT): string {
  const flip = halfArch(d).map((a) => ({ c: mirror(a.c), r: a.r, from: mirror(a.from), to: mirror(a.to), cw: !a.cw }));
  return `M${at({ x: HALF + d, y: base }, f)}L${at({ x: HALF + d, y: 0 }, f)}${flip.map((a) => cmd(a, f)).join("")}`;
}
/** The whole outline as one stroke, left foot to right foot. Without the opening M when `join` is set. */
export function archPath(base: number, d = 0, f: Frame = UNIT, join = false): string {
  const left = halfArch(d);
  const right = [...left].reverse().map((a) => ({ c: mirror(a.c), r: a.r, from: mirror(a.to), to: mirror(a.from), cw: a.cw }));
  return `${join ? "L" : "M"}${at({ x: -HALF - d, y: base }, f)}L${at({ x: -HALF - d, y: 0 }, f)}${[...left, ...right]
    .map((a) => cmd(a, f))
    .join("")}L${at({ x: HALF + d, y: base }, f)}`;
}
/** The first `count` arcs only, and a share of the arc after them: a line that has not been finished. */
export function brokenPath(base: number, count: number, share: number, f: Frame): { d: string; end: Pt; centre: Pt } {
  const arcs = halfArch();
  const cut = arcs[count]!;
  const a = Math.atan2(cut.from.y - cut.c.y, cut.from.x - cut.c.x);
  const b = Math.atan2(cut.to.y - cut.c.y, cut.to.x - cut.c.x);
  const turn = (b - a + 4 * Math.PI) % (2 * Math.PI);
  const end: Pt = { x: cut.c.x + cut.r * Math.cos(a + turn * share), y: cut.c.y + cut.r * Math.sin(a + turn * share) };
  const part = [...arcs.slice(0, count), { ...cut, to: end }];
  return {
    d: `L${at({ x: -HALF, y: base }, f)}L${at({ x: -HALF, y: 0 }, f)}${part.map((x) => cmd(x, f)).join("")}`,
    end: { x: f.x + end.x * f.k, y: f.y + end.y * f.k },
    centre: { x: f.x + cut.c.x * f.k, y: f.y + cut.c.y * f.k },
  };
}

/** A full circle as a path that starts at `deg` (0 = right, clockwise), so it can be drawn from a chosen point. */
export function circle(c: Pt, r: number, deg = 180): string {
  const s = { x: c.x + r * Math.cos(deg * RAD), y: c.y + r * Math.sin(deg * RAD) };
  const e = { x: 2 * c.x - s.x, y: 2 * c.y - s.y };
  return `M${n(s.x)} ${n(s.y)}A${n(r)} ${n(r)} 0 1 1 ${n(e.x)} ${n(e.y)}A${n(r)} ${n(r)} 0 1 1 ${n(s.x)} ${n(s.y)}`;
}

/**
 * Engraving: one closed shape per ruled line, swelling where the picture is dark.
 * `tone` returns 0 (paper) to 1 (solid) and is sampled along each line.
 */
export function engrave(opts: {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  step: number;
  samples: number;
  tone: (x: number, y: number) => number;
}): Array<{ y: number; d: string }> {
  const { x0, x1, y0, y1, step, samples, tone } = opts;
  const r1 = (v: number) => Math.round(v * 10) / 10;
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const lines: Array<{ y: number; d: string }> = [];
  for (let y = y0; y < y1; y += step) {
    const half: number[] = [];
    for (let i = 0; i <= samples; i++) half.push((step * Math.min(1, Math.max(0, tone(x0 + ((x1 - x0) * i) / samples, y)))) / 2);
    const xs = half.map((_, i) => r1(x0 + ((x1 - x0) * i) / samples));
    const top = half.map((h, i) => `${xs[i]} ${r2(y - h)}`);
    const bottom = half.map((h, i) => `${xs[i]} ${r2(y + h)}`).reverse();
    lines.push({ y: r1(y), d: `M${top.join("L")}L${bottom.join("L")}Z` });
  }
  return lines;
}
