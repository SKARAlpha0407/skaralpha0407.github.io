import { JHAROKHA } from "@/components/ui/arch-defs";

/**
 * A Jaipur skyline as path data: city wall, gate, a five-storey honeycomb front and a watch tower.
 * Walls are filled even-odd so every window is a real hole and the sky shows through.
 */
export const PALACE = { width: 1500, height: 460 } as const;
const GROUND = PALACE.height + 2;

const r = (v: number): number => Math.round(v * 10) / 10;

/** Redraws the unit-square jharokha at a given place and size. */
function jharokha(x: number, y: number, w: number, h: number): string {
  return JHAROKHA.replace(/([MCLV])([^MCLVZ]*)/g, (_, cmd: string, args: string) => {
    const nums = args.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
    return cmd + nums.map((v, i) => (cmd === "V" || i % 2 === 1 ? r(y + v * h) : r(x + v * w))).join(" ");
  });
}

const box = (x: number, y: number, w: number, h: number): string => `M${r(x)} ${r(y)}h${r(w)}v${r(h)}h${r(-w)}Z`;

/** Small pointed window. */
function lancet(cx: number, base: number, w: number, h: number): string {
  const l = cx - w / 2;
  const e = cx + w / 2;
  return `M${r(l)} ${r(base)}V${r(base - h * 0.6)}C${r(l)} ${r(base - h * 0.84)} ${r(cx - w * 0.1)} ${r(base - h * 0.84)} ${r(cx)} ${r(base - h)}C${r(cx + w * 0.1)} ${r(base - h * 0.84)} ${r(e)} ${r(base - h * 0.84)} ${r(e)} ${r(base - h * 0.6)}V${r(base)}Z`;
}

function finial(cx: number, base: number, h: number): string {
  const b = h * 0.16;
  return `M${r(cx - b)} ${r(base - h * 0.22)}a${r(b)} ${r(b)} 0 1 1 ${r(b * 2)} 0a${r(b)} ${r(b)} 0 1 1 ${r(-b * 2)} 0ZM${r(cx - b * 0.55)} ${r(base + 1)}L${r(cx)} ${r(base - h)}L${r(cx + b * 0.55)} ${r(base + 1)}Z`;
}

function dome(cx: number, base: number, w: number, h: number): string {
  const l = cx - w / 2;
  const e = cx + w / 2;
  return `M${r(l)} ${r(base)}C${r(l - w * 0.09)} ${r(base - h * 0.52)} ${r(cx - w * 0.2)} ${r(base - h * 0.8)} ${r(cx)} ${r(base - h)}C${r(cx + w * 0.2)} ${r(base - h * 0.8)} ${r(e + w * 0.09)} ${r(base - h * 0.52)} ${r(e)} ${r(base)}Z${finial(cx, base - h, h * 0.5)}`;
}

/** Curved Bengal roof with drooping corners. */
function bangla(cx: number, base: number, w: number, h: number): string {
  return `M${r(cx - w / 2)} ${r(base + 2)}Q${r(cx - w * 0.3)} ${r(base - h)} ${r(cx)} ${r(base - h)}Q${r(cx + w * 0.3)} ${r(base - h)} ${r(cx + w / 2)} ${r(base + 2)}Q${r(cx)} ${r(base - h * 0.42)} ${r(cx - w / 2)} ${r(base + 2)}Z${box(cx - w * 0.42, base - h * 0.32, w * 0.84, h * 0.32)}`;
}

/** Open pavilion: plinth, four columns, eave, dome. */
function chhatri(cx: number, base: number, w: number): string {
  const post = w * 0.075;
  const tall = w * 0.62;
  const eave = base - w * 0.12 - tall;
  let d = box(cx - w * 0.56, base - w * 0.12, w * 1.12, w * 0.13);
  for (const k of [-0.46, -0.17, 0.17, 0.46]) d += box(cx + k * w - post / 2, eave - 1, post, tall + 2);
  d += `M${r(cx - w * 0.7)} ${r(eave + w * 0.07)}L${r(cx - w * 0.5)} ${r(eave - w * 0.09)}H${r(cx + w * 0.5)}L${r(cx + w * 0.7)} ${r(eave + w * 0.07)}Z`;
  return d + dome(cx, eave - w * 0.08, w * 0.86, w * 0.66);
}

/** A run of kangura merlons sitting on y. */
function merlons(from: number, to: number, y: number, pitch: number): string {
  const count = Math.max(1, Math.round((to - from) / pitch));
  const p = (to - from) / count;
  const h = pitch * 0.92;
  let d = `M${r(from)} ${r(y + 1)}`;
  for (let i = 0; i < count; i++) {
    const x = from + i * p;
    d += `L${r(x + p * 0.1)} ${r(y)}C${r(x + p * 0.06)} ${r(y - h * 0.62)} ${r(x + p * 0.36)} ${r(y - h * 0.6)} ${r(x + p / 2)} ${r(y - h)}C${r(x + p * 0.64)} ${r(y - h * 0.6)} ${r(x + p * 0.94)} ${r(y - h * 0.62)} ${r(x + p * 0.9)} ${r(y)}`;
  }
  return `${d}L${r(to)} ${r(y + 1)}Z`;
}

/** Where the sun of the last scene hangs, as a share of the width. The gate is built around it. */
const SUN_X = 0.36;

export interface Palace {
  walls: string[];
  trim: string;
  /** Drawn separately so phones can leave it out. */
  tower: string;
}

function buildPalace(): Palace {
  const walls: string[] = [];
  const trim: string[] = [];

  // the city wall, broken only by the gate
  walls.push(box(-40, 402, 480, GROUND - 402), box(640, 402, PALACE.width - 600, GROUND - 402));
  trim.push(merlons(-40, 396, 402, 21), merlons(1254, 1392, 402, 21));

  // corner bastion on the left
  walls.push(box(150, 352, 92, GROUND - 352) + [176, 196, 216].map((x) => lancet(x, 384, 8, 18)).join(""));
  trim.push(merlons(146, 246, 352, 16.6), chhatri(196, 340, 46));

  // the gate: one great arch, wide enough to hold the whole sun
  const mid = PALACE.width * SUN_X;
  const half = 118;
  const top = 168;
  const upper = [-75, -50, -25, 0, 25, 50, 75].map((dx) => lancet(mid + dx, 205, 12, 22)).join("");
  walls.push(box(mid - half, top, half * 2, GROUND - top) + jharokha(mid - 84, 214, 168, GROUND - 214) + upper);
  for (const cx of [mid - half - 4, mid + half + 4]) {
    const slits = [212, 268, 324, 380].map((y) => lancet(cx, y, 13, 28)).join("");
    walls.push(box(cx - 24, 172, 48, GROUND - 172) + slits);
    trim.push(box(cx - 29, 168, 58, 6), box(cx - 28, 223, 56, 4), box(cx - 28, 279, 56, 4), box(cx - 28, 335, 56, 4), chhatri(cx, 169, 46));
  }
  trim.push(merlons(mid - half + 22, mid + half - 22, top, 17.5), chhatri(mid - 66, 158, 24), chhatri(mid + 66, 158, 24));
  trim.push(...[-38, -14, 9, 33].map((dx) => box(mid + dx, 128, 5, 42)), bangla(mid, 131, 100, 25));
  trim.push(finial(mid, 107, 20), finial(mid - 23, 111, 12), finial(mid + 23, 111, 12));

  // the wing between gate and front
  walls.push(box(680, 338, 70, GROUND - 338) + [704, 728].map((x) => lancet(x, 384, 11, 26)).join(""));
  trim.push(merlons(686, 758, 338, 14.6));

  // the honeycomb front: five storeys, each a row of bays with a small dome on every free shoulder
  const bay = 38;
  const centre = 1000;
  const storeys: ReadonlyArray<readonly [bays: number, height: number]> = [[13, 62], [13, 56], [11, 52], [7, 47], [3, 43]];
  let base = 420;
  walls.push(box(centre - 6.7 * bay, base, 13.4 * bay, GROUND - base));
  storeys.forEach(([bays, height], level) => {
    const left = centre - (bays * bay) / 2;
    const top = base - height;
    let d = box(left, top, bays * bay, height + 1);
    for (let i = 0; i < bays; i++) {
      const cx = left + bay * (i + 0.5);
      d += lancet(cx, base - 9, 13, height * 0.56) + lancet(cx - 12.5, base - 9, 5, height * 0.42) + lancet(cx + 12.5, base - 9, 5, height * 0.42);
    }
    walls.push(d);
    trim.push(box(left - 4, top - 2, bays * bay + 8, 4), box(left - 3, base - 5, bays * bay + 6, 3));
    const above = storeys[level + 1]?.[0] ?? 0;
    for (let i = 0; i < bays; i++) {
      const fromCentre = Math.abs(i - (bays - 1) / 2);
      if (fromCentre > above / 2) trim.push(dome(left + bay * (i + 0.5), top - 1, bay * 0.72, bay * 0.5));
    }
    base = top;
  });
  trim.push(bangla(centre, base - 1, bay * 2.5, 27), finial(centre, base - 27, 30), finial(centre - 25, base - 22, 17), finial(centre + 25, base - 22, 17));

  // the watch tower, tapering, with two galleries
  const at = 1322;
  const tower =
    `M${at - 21} ${GROUND}L${at - 16} 208H${at + 16}L${at + 21} ${GROUND}Z` +
    box(at - 24, 264, 48, 5) + box(at - 25, 336, 50, 5) + box(at - 23, 204, 46, 6) + merlons(at - 23, at + 23, 204, 11.5) + chhatri(at, 204, 33);

  // low buildings on the right, under the palm
  walls.push(box(1396, 362, 150, GROUND - 362) + [1418, 1440, 1462, 1484].map((x) => lancet(x, 392, 9, 19)).join(""));
  trim.push(merlons(1392, 1548, 362, 15.5), chhatri(1452, 350, 34));

  return { walls, trim: trim.join(""), tower };
}

export const palace = buildPalace();
