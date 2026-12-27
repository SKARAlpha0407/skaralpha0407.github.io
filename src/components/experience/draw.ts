/** Small path builders for the section's drawings. Everything returns SVG path data. */
import { JHAROKHA } from "@/components/ui/arch-defs";

export const n = (v: number): number => Math.round(v * 10) / 10;

/** Seeded generator, so the same picture is drawn on every render. */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Redraws a unit-square path (M, C, L, V only) at a given place and size. */
export function place(d: string, x: number, y: number, w: number, h: number): string {
  return d.replace(/([MCLV])([^MCLVZ]*)/g, (_, cmd: string, args: string) => {
    const nums = args.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
    return cmd + nums.map((v, i) => (cmd === "V" || i % 2 === 1 ? n(y + v * h) : n(x + v * w))).join(" ");
  });
}

export const box = (x: number, y: number, w: number, h: number): string => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
export const disc = (x: number, y: number, r: number): string => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 1 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-r * 2)} 0Z`;
/** A dot, to be stroked with round caps. */
export const dot = (x: number, y: number): string => `M${n(x)} ${n(y)}h.01`;

export const arch = (cx: number, base: number, w: number, h: number): string => place(JHAROKHA, cx - w / 2, base - h, w, h);

export function lancet(cx: number, base: number, w: number, h: number): string {
  const l = cx - w / 2;
  const e = cx + w / 2;
  return `M${n(l)} ${n(base)}V${n(base - h * 0.62)}Q${n(l)} ${n(base - h * 0.88)} ${n(cx)} ${n(base - h)}Q${n(e)} ${n(base - h * 0.88)} ${n(e)} ${n(base - h * 0.62)}V${n(base)}Z`;
}

/** A run of windows centred on cx. */
export function windows(cx: number, base: number, count: number, pitch: number, w: number, h: number): string {
  let d = "";
  for (let i = 0; i < count; i++) d += lancet(cx + (i - (count - 1) / 2) * pitch, base, w, h);
  return d;
}

export function dome(cx: number, base: number, w: number, h: number): string {
  const l = cx - w / 2;
  const e = cx + w / 2;
  return `M${n(l)} ${n(base)}C${n(l - w * 0.1)} ${n(base - h * 0.55)} ${n(cx - w * 0.2)} ${n(base - h * 0.82)} ${n(cx)} ${n(base - h)}C${n(cx + w * 0.2)} ${n(base - h * 0.82)} ${n(e + w * 0.1)} ${n(base - h * 0.55)} ${n(e)} ${n(base)}Z`;
}

export function finial(cx: number, base: number, h: number): string {
  return `${disc(cx, base - h * 0.3, h * 0.17)}M${n(cx - h * 0.08)} ${n(base + 1)}L${n(cx)} ${n(base - h)}L${n(cx + h * 0.08)} ${n(base + 1)}Z`;
}

/** Curved Bengal roof with drooping corners. */
export function bangla(cx: number, base: number, w: number, h: number): string {
  return `M${n(cx - w / 2)} ${n(base + h * 0.12)}Q${n(cx - w * 0.3)} ${n(base - h)} ${n(cx)} ${n(base - h)}Q${n(cx + w * 0.3)} ${n(base - h)} ${n(cx + w / 2)} ${n(base + h * 0.12)}Q${n(cx)} ${n(base - h * 0.42)} ${n(cx - w / 2)} ${n(base + h * 0.12)}Z`;
}

/** Open pavilion: plinth, columns and eave. The dome is separate so it can take its own colour. */
export function pavilion(cx: number, base: number, w: number): { frame: string; roof: string } {
  const post = w * 0.08;
  const tall = w * 0.6;
  const eave = base - w * 0.12 - tall;
  let frame = box(cx - w * 0.56, base - w * 0.12, w * 1.12, w * 0.13);
  for (const k of [-0.46, -0.16, 0.16, 0.46]) frame += box(cx + k * w - post / 2, eave - 1, post, tall + 2);
  frame += `M${n(cx - w * 0.72)} ${n(eave + w * 0.08)}L${n(cx - w * 0.5)} ${n(eave - w * 0.09)}H${n(cx + w * 0.5)}L${n(cx + w * 0.72)} ${n(eave + w * 0.08)}Z`;
  const roof = dome(cx, eave - w * 0.08, w * 0.86, w * 0.62) + finial(cx, eave - w * 0.68, w * 0.32);
  return { frame, roof };
}

/** Kangura battlements standing on y. */
export function merlons(from: number, to: number, y: number, pitch: number, tall = 0.95): string {
  const count = Math.max(1, Math.round((to - from) / pitch));
  const p = (to - from) / count;
  const h = pitch * tall;
  let d = `M${n(from)} ${n(y + 1)}`;
  for (let i = 0; i < count; i++) {
    const x = from + i * p;
    d += `L${n(x + p * 0.1)} ${n(y)}V${n(y - h * 0.5)}Q${n(x + p * 0.16)} ${n(y - h * 0.82)} ${n(x + p / 2)} ${n(y - h)}Q${n(x + p * 0.84)} ${n(y - h * 0.82)} ${n(x + p * 0.9)} ${n(y - h * 0.5)}V${n(y)}`;
  }
  return `${d}L${n(to)} ${n(y + 1)}Z`;
}
