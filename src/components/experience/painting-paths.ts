/**
 * The picture, as path data. Four months stacked from far to near, the way
 * Rajasthan's barahmasa paintings stack them: a dry sun, a dust storm, the
 * first cloudbank, then rain on a full lake. Built once, on the server.
 */
import { arch, bangla, box, disc, dome, dot, finial, lancet, merlons, n, pavilion, place, rng, windows } from "./draw";
import { JHAROKHA_WIDE } from "@/components/ui/arch-defs";
import { SHEET } from "./route";

const W = SHEET.width;
const H = SHEET.height;
const TAU = Math.PI * 2;

/* ---------- City gates ---------- */
export interface GateArt {
  shadow: string;
  inside: string;
  /** Centre block, with the doorway cut out by the even-odd rule. */
  block: string;
  towers: string;
  shade: string;
  roofs: string;
  trim: string;
  lit: string;
}
export function gate(cx: number, base: number): GateArt {
  const door = arch(cx, base, 50, 84);
  const side = 65;
  let roofs = "";
  let towers = merlons(cx - 46, cx + 46, base - 117, 11.5);
  let trim = box(cx - 46, base - 119, 92, 3) + box(cx - 46, base - 92, 92, 2);
  let lit = windows(cx, base - 96, 5, 15, 8, 16);
  let shade = "";
  for (const k of [-1, 1]) {
    const x = cx + k * side;
    const p = pavilion(x, base - 98, 28);
    towers += box(x - 19, base - 98, 38, 98) + p.frame;
    roofs += p.roof;
    trim += box(x - 22, base - 100, 44, 4) + box(x - 19, base - 70, 38, 2) + box(x - 19, base - 28, 38, 2);
    lit += lancet(x, base - 36, 13, 28) + windows(x, base - 76, 2, 14, 7, 14);
    shade += box(x + 7, base - 96, 12, 96);
  }
  return {
    shadow: `M${cx - 84} ${base}H${cx - 25}L${cx - 5} ${base + 20}H${cx - 60}ZM${cx + 25} ${base}H${cx + 84}L${cx + 118} ${base + 20}H${cx + 50}Z`,
    inside: door,
    block: box(cx - 46, base - 118, 92, 118) + door,
    towers,
    shade,
    roofs,
    trim,
    lit,
  };
}

/* ---------- Houses ---------- */
export interface HouseArt {
  body: string;
  shade: string;
  trim: string;
  holes: string;
}
function house(x: number, base: number, w: number, floors: number, fh: number, bay: boolean): HouseArt {
  const h = floors * fh;
  const top = base - h;
  let body = box(x, top, w, h) + merlons(x, x + w, top, 13);
  let trim = "";
  let holes = "";
  const count = Math.max(2, Math.round(w / 25));
  const pitch = (w - 10) / count;
  const bayX = x + w * 0.42;
  const bayW = Math.min(54, w * 0.46);
  for (let f = 0; f < floors; f++) {
    const y = base - f * fh;
    trim += box(x - 3, y - fh, w + 6, 3.5);
    for (let i = 0; i < count; i++) {
      const wx = x + w / 2 + (i - (count - 1) / 2) * pitch;
      // none behind the bay
      if (bay && f === floors - 1 && Math.abs(wx - bayX) < (bayW + pitch * 0.5) / 2 + 2) continue;
      holes += lancet(wx, y - fh * 0.2, pitch * 0.5, fh * 0.52);
    }
  }
  let shade = box(x + w * 0.82, top, w * 0.18, h);
  if (bay) {
    // a jharokha bay hangs off the upper floor
    const cx = bayX;
    const bw = bayW;
    const by = base - fh * (floors - 1) + 6;
    body += `${box(cx - bw / 2, by - fh * 1.06, bw, fh * 1.06)}M${n(cx + bw / 2)} ${n(by - 1)}Q${n(cx + bw * 0.3)} ${n(by + 16)} ${n(cx)} ${n(by + 20)}Q${n(cx - bw * 0.3)} ${n(by + 16)} ${n(cx - bw / 2)} ${n(by - 1)}Z`;
    trim += bangla(cx, by - fh * 0.98, bw * 1.36, 24) + box(cx - bw / 2 - 3, by - 8, bw + 6, 4) + finial(cx, by - fh * 0.98 - 23, 14);
    holes += windows(cx, by - 12, 3, bw * 0.3, bw * 0.21, fh * 0.6);
    shade += box(cx + bw * 0.3, by - fh, bw * 0.2, fh);
  }
  return { body, shade, trim, holes };
}
const street = (rows: HouseArt[]): HouseArt => ({
  body: rows.map((r) => r.body).join(""),
  shade: rows.map((r) => r.shade).join(""),
  trim: rows.map((r) => r.trim).join(""),
  holes: rows.map((r) => r.holes).join(""),
});

/* ---------- Ground ---------- */
type Line = (x: number) => number;
const under = (f: Line, bottom: number, step = 25): string => {
  let d = `M-2 ${bottom}`;
  for (let x = 0; x <= W; x += step) d += `L${x} ${n(f(x))}`;
  return `${d}L${W + 2} ${n(f(W))}V${bottom}Z`;
};
/** Fort wall that follows a ridge. */
function rampart(f: Line, from: number, to: number, tall: number): string {
  let d = `M${from} ${n(f(from) + 6)}`;
  for (let x = from; x < to; x += 9) d += `V${n(f(x) - tall)}h5v3.5h4`;
  for (let x = to; x >= from; x -= 30) d += `L${n(x)} ${n(f(x) + 6)}`;
  d += "Z";
  for (let x = from + 34; x < to - 20; x += 96) d += `${box(x, f(x) - tall - 13, 17, tall + 16)}${merlons(x - 1.5, x + 18.5, f(x) - tall - 13, 5)}`;
  return d;
}

const farHill: Line = (x) => 372 - 34 * Math.sin(x / 118 + 0.4) - 13 * Math.sin(x / 47);
const nearHill: Line = (x) => 420 - 20 * Math.sin(x / 150 + 2.7) - 7 * Math.sin(x / 52 + 1);

function cracks(): string {
  const rand = rng(31);
  let d = "";
  for (let i = 0; i < 15; i++) {
    let x = 20 + rand() * 760;
    let y = 452 + rand() * 105;
    d += `M${n(x)} ${n(y)}`;
    for (let k = 0; k < 4; k++) {
      x += 8 + rand() * 20;
      y += (rand() - 0.5) * 17;
      d += `L${n(x)} ${n(y)}`;
      if (k === 1) d += `l${n(rand() * 7 - 3)} ${n(8 + rand() * 7)}M${n(x)} ${n(y)}`;
    }
  }
  return d;
}

/* ---------- Trees ---------- */
/** Branches in three weights, thickest first. */
function bareTree(x: number, base: number, h: number, seed: number): string[] {
  const rand = rng(seed);
  const tiers = ["", "", ""];
  const grow = (px: number, py: number, angle: number, len: number, depth: number) => {
    const turn = angle + (rand() - 0.5) * 0.5;
    const ex = px + Math.cos(turn) * len;
    const ey = py + Math.sin(turn) * len;
    tiers[Math.min(2, depth)] += `M${n(px)} ${n(py)}Q${n(px + Math.cos(angle) * len * 0.5)} ${n(py + Math.sin(angle) * len * 0.5)} ${n(ex)} ${n(ey)}`;
    if (depth === 4) return;
    const forks = depth === 0 ? 3 : 2;
    for (let k = 0; k < forks; k++) grow(ex, ey, turn + (k - (forks - 1) / 2) * (0.75 + rand() * 0.35), len * (0.6 + rand() * 0.18), depth + 1);
  };
  grow(x, base, -Math.PI / 2, h * 0.36, 0);
  return tiers;
}

/** A palm in the wind, which blows from left to right. */
export interface PalmArt {
  trunk: string;
  crown: string;
}
function windPalm(x: number, base: number, h: number, lean: number): PalmArt {
  const cx = x + lean;
  const cy = base - h;
  const mx = x + lean * 0.1;
  const my = base - h * 0.55;
  const trunk = `M${n(x - 5)} ${base}Q${n(mx - 3)} ${n(my)} ${n(cx - 2)} ${n(cy)}L${n(cx + 3)} ${n(cy + 2)}Q${n(mx + 5)} ${n(my + 4)} ${n(x + 6)} ${base}Z`;
  let crown = "";
  const len = h * 0.5;
  for (const [a, k] of [[-2.35, 0.72], [-1.75, 0.92], [-1.2, 1.06], [-0.72, 1.12], [-0.26, 1.1], [0.24, 0.98], [0.8, 0.78]] as const) {
    const l = len * k;
    const tx = cx + Math.cos(a) * l * 0.72 + l * 0.5;
    const ty = cy + Math.sin(a) * l * 0.72 + l * 0.2;
    const qx = cx + Math.cos(a) * l * 0.62;
    const qy = cy + Math.sin(a) * l * 0.72 - l * 0.06;
    crown += `M${n(cx)} ${n(cy)}Q${n(qx)} ${n(qy)} ${n(tx)} ${n(ty)}`;
    // the underside is cut into leaflets, all combed one way
    for (let i = 7; i >= 1; i--) {
      const t = i / 7.6;
      const u = 1 - t;
      const px = u * u * cx + 2 * u * t * qx + t * t * tx;
      const py = u * u * cy + 2 * u * t * qy + t * t * ty;
      const drop = l * 0.26 * Math.sin(t * 2.5 + 0.35);
      crown += `L${n(px + drop * 0.9)} ${n(py + drop * 0.8)}L${n(px - 0.5)} ${n(py + 2)}`;
    }
    crown += "Z";
  }
  return { trunk, crown };
}

export interface LeafTree { trunk: string; dark: string; light: string; leaves: string }
function leafTree(x: number, base: number, r: number, seed: number): LeafTree {
  const rand = rng(seed);
  const cy = base - r * 1.7;
  let dark = disc(x, cy, r * 0.82);
  let light = "";
  let leaves = "";
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + rand() * 0.3;
    dark += disc(x + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.6, r * (0.36 + rand() * 0.12));
  }
  for (const [dx, dy, s] of [[-0.42, -0.42, 0.36], [0.14, -0.62, 0.34], [0.5, -0.18, 0.28], [-0.1, -0.02, 0.36]] as const) {
    light += disc(x + dx * r, cy + dy * r, s * r);
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * TAU;
      const k = i === 8 ? 0 : s * r * 0.64;
      leaves += dot(x + dx * r + Math.cos(a) * k, cy + dy * r + Math.sin(a) * k);
    }
  }
  return { trunk: `M${n(x - r * 0.1)} ${base}Q${n(x - r * 0.04)} ${n(base - r * 0.5)} ${n(x - r * 0.12)} ${n(cy)}H${n(x + r * 0.12)}Q${n(x + r * 0.05)} ${n(base - r * 0.5)} ${n(x + r * 0.13)} ${base}Z`, dark, light, leaves };
}
const cypress = (x: number, base: number, h: number): string =>
  `M${n(x)} ${n(base - h)}C${n(x + h * 0.15)} ${n(base - h * 0.66)} ${n(x + h * 0.17)} ${n(base - h * 0.24)} ${n(x + h * 0.03)} ${n(base - h * 0.1)}V${base}H${n(x - h * 0.03)}V${n(base - h * 0.1)}C${n(x - h * 0.17)} ${n(base - h * 0.24)} ${n(x - h * 0.15)} ${n(base - h * 0.66)} ${n(x)} ${n(base - h)}Z`;

/* ---------- Weather ---------- */
/** A ribbon of dust that ends in a curl. */
function gust(x0: number, x1: number, y: number, r: number): string {
  return `M${n(x0)} ${n(y)}C${n(x0 + (x1 - x0) * 0.3)} ${n(y - 16)} ${n(x0 + (x1 - x0) * 0.6)} ${n(y + 12)} ${n(x1)} ${n(y)}a${r} ${r} 0 1 0 ${-r} ${-r}a${n(r * 0.58)} ${n(r * 0.58)} 0 1 0 ${n(r * 0.58)} ${n(-r * 0.58)}`;
}

export interface CloudRow {
  puffs: string;
  edges: string;
  rims: string;
  tone: 0 | 1 | 2 | 3;
}
/** Cloudbank in overlapping scales, rolling in from the right. Each row is laid in two passes so neighbours cover each other's outlines. */
function cloudbank(): CloudRow[] {
  const rand = rng(77);
  const rows: CloudRow[] = [];
  const edge = (x: number) => 1136 - 150 * Math.pow(Math.max(0, x) / W, 1.5) - 24 * Math.sin(x / 74) - 10 * Math.sin(x / 31 + 1);
  for (let row = 0; row < 8; row++) {
    const y = 1000 + row * 42;
    const passes: CloudRow[] = [0, 1].map(() => ({ puffs: "", edges: "", rims: "", tone: Math.min(3, Math.floor(row / 1.9)) as CloudRow["tone"] }));
    let i = 0;
    for (let x = -30 + (row % 2) * 48; x < W + 60; x += 80 + rand() * 24) {
      const r = 47 + rand() * 22;
      const cy = y + (rand() - 0.5) * 14;
      if (cy - r * 0.2 < edge(x)) continue;
      const pass = passes[i++ % 2]!;
      pass.puffs += `M${n(x - r)} ${n(cy)}a${n(r)} ${n(r)} 0 0 1 ${n(r * 2)} 0v52h${n(-r * 2)}Z`;
      pass.edges += `M${n(x - r)} ${n(cy)}a${n(r)} ${n(r)} 0 0 1 ${n(r * 2)} 0`;
      for (const k of [0.76, 0.52, 0.28]) pass.rims += `M${n(x - r * k)} ${n(cy)}a${n(r * k)} ${n(r * k)} 0 0 1 ${n(r * k * 2)} 0`;
    }
    rows.push(...passes);
  }
  return rows;
}

function rain(from: number, to: number, count: number, seed: number): string {
  const rand = rng(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const l = 16 + rand() * 26;
    d += `M${n(rand() * (W + 40) - 10)} ${n(from + rand() * (to - from))}l${n(-l * 0.2)} ${n(l)}`;
  }
  return d;
}

/** Forked, tapering, filled. */
const bolt =
  "M716 1262L684 1326L706 1324L664 1390L688 1387L640 1476L712 1376L690 1378L734 1312L711 1315L742 1262Z" +
  "M680 1372L716 1410L707 1413L748 1466L726 1414L737 1411L694 1366Z";

/** White egrets fly ahead of the first dark clouds. In the old paintings that is how you know the rain is close. */
const EGRET =
  "M-15 3C-9 -2 -3 -2 3 0C7 1 8 -4 12 -4L20 -2L12 -1C10 4 5 6 -1 6C-6 6 -10 5 -15 3ZM-3 0C-6 -9 -14 -15 -25 -16C-18 -10 -13 -3 -5 3ZM0 0C2 -9 0 -17 -6 -24C5 -19 9 -9 6 2Z";
const flock: ReadonlyArray<readonly [number, number, number, number]> = [
  [376, 1050, 0.86, -12], [418, 1030, 0.96, -10], [466, 1014, 1.08, -7], [522, 1003, 1.24, -4], [586, 998, 1.42, -1],
];

/** Sits on a roof with its train hanging over the edge. */
const PEACOCK = (() => {
  let train = "";
  let eyes = "";
  for (let i = 0; i < 9; i++) {
    const x = -70 + i * 9.5;
    const y = 30 + Math.sin((i / 8) * Math.PI * 0.9) * 28 + i * 2;
    train += `M4 -12C${n(-14 + i * 2)} -8 ${n(x * 0.62 + 4)} ${n(y * 0.2)} ${n(x)} ${n(y)}`;
    eyes += dot(x, y) + (i % 2 ? dot(x * 0.62 + 1, y * 0.42) : "");
  }
  return {
    train,
    eyes,
    body: "M-6 -14C4 -24 14 -25 20 -31C25 -36 22 -45 26 -51C30 -57 39 -55 39 -48L48 -44.500L38 -42.500C35 -35 38 -25 33 -14C28 -1 12 5 -2 0Z",
    legs: "M12 0L11 14M20 -3L21 14",
    crest: "M30 -53L25 -65M32.500 -54L32 -68M35 -54L39 -66",
    plumes: dot(25, -65) + dot(32, -68) + dot(39, -66),
  };
})();

/* ---------- Frame ---------- */
const ARCH_TOP = 16;
const ARCH_FOOT = 196;
/** The corners above a cusped arch, cut from the shape the whole site uses. */
const spandrel = `M0 0H${W}V${ARCH_FOOT}H0Z${place(JHAROKHA_WIDE.replace("M0 1V.3", "M0 .3").replace("V1Z", "Z"), 0, ARCH_TOP, W, (ARCH_FOOT - ARCH_TOP) / 0.3)}`;
const archLine = place(JHAROKHA_WIDE.replace("M0 1V.3", "M0 .3").replace("V1Z", ""), 0, ARCH_TOP, W, (ARCH_FOOT - ARCH_TOP) / 0.3);

function flower(x: number, y: number, r: number, petals: number, turn = 0): string {
  let d = "";
  for (let i = 0; i < petals; i++) {
    const a = turn + (i / petals) * TAU;
    const s = Math.PI / petals;
    const p = (k: number, b: number) => `${n(x + Math.cos(a + b) * r * k)} ${n(y + Math.sin(a + b) * r * k)}`;
    d += `M${p(0.18, 0)}Q${p(0.72, -s)} ${p(1, 0)}Q${p(0.72, s)} ${p(0.18, 0)}Z`;
  }
  return d;
}

/* ---------- Sun ---------- */
const SUN = { x: 400, y: 208, r: 74 } as const;
function rays(): { straight: string; wavy: string } {
  let straight = "";
  let wavy = "";
  const count = 32;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU - Math.PI / 2;
    const at = (r: number, b: number) => `${n(SUN.x + Math.cos(a + b) * r)} ${n(SUN.y + Math.sin(a + b) * r)}`;
    if (i % 2 === 0) straight += `M${at(86, -0.085)}L${at(160, 0)}L${at(86, 0.085)}Z`;
    else wavy += `M${at(86, -0.08)}C${at(104, -0.13)} ${at(118, 0.05)} ${at(140, 0.035)}C${at(126, 0.12)} ${at(106, 0.0)} ${at(86, 0.08)}Z`;
  }
  return { straight, wavy };
}

/* ---------- August ---------- */
const gardenHill: Line = (x) => 1632 - 18 * Math.sin(x / 128 + 1.9) - 9 * Math.sin(x / 50);
const lawn: Line = (x) => 1722 + 18 * Math.sin(x / 170 + 0.5) + 6 * Math.sin(x / 61);
const shore: Line = (x) => 1884 + 13 * Math.sin(x / 120 + 2.1);

function lotus(x: number, y: number, s: number): { petals: string; leaf: string } {
  const p = (k: number, w: number, h: number) => `M${n(x + k * s - w * s)} ${n(y)}Q${n(x + k * 1.5 * s - w * 1.1 * s)} ${n(y - h * 0.7 * s)} ${n(x + k * 2.1 * s)} ${n(y - h * s)}Q${n(x + k * 1.5 * s + w * 1.1 * s)} ${n(y - h * 0.7 * s)} ${n(x + k * s + w * s)} ${n(y)}Z`;
  return {
    petals: p(-9, 5, 13) + p(9, 5, 13) + p(-4.5, 6, 20) + p(4.5, 6, 20) + p(0, 6.5, 25),
    leaf: `M${n(x - 27 * s)} ${n(y + 4 * s)}a${n(27 * s)} ${n(6.5 * s)} 0 1 0 ${n(54 * s)} 0a${n(27 * s)} ${n(6.5 * s)} 0 1 0 ${n(-54 * s)} 0Z`,
  };
}
const lotuses = [lotus(92, 2026, 1.3), lotus(196, 2074, 1), lotus(300, 2012, 0.8), lotus(716, 2084, 1.15), lotus(372, 2106, 1.1), lotus(736, 1984, 0.75)];

const LANDING = 2012;
const ghat = (() => {
  let d = "";
  for (let i = 0; i < 5; i++) d += box(446 - i * 13, LANDING - 2 + i * 11, 204 + i * 26, 11);
  return d;
})();
const lakeHouse = (() => {
  const main = pavilion(548, LANDING, 104);
  const left = pavilion(472, LANDING, 34);
  const right = pavilion(624, LANDING, 34);
  return { frame: main.frame + left.frame + right.frame, roof: main.roof + left.roof + right.roof, inside: box(500, LANDING - 74, 96, 64) };
})();

const farFort = `${box(118, 306, 96, 40)}${merlons(118, 214, 306, 8)}${box(136, 284, 34, 30)}${merlons(136, 170, 284, 7)}${box(190, 292, 18, 20)}${dome(199, 292, 20, 13)}${finial(199, 280, 8)}`;

export const painting = {
  frame: { spandrel, archLine, flowers: flower(62, 58, 40, 8) + flower(738, 58, 40, 8) + flower(170, 34, 19, 8, 0.39) + flower(630, 34, 19, 8, 0.39) + flower(26, 128, 17, 8, 0.39) + flower(774, 128, 17, 8, 0.39), hearts: dot(62, 58) + dot(738, 58), seeds: dot(118, 40) + dot(682, 40) + dot(30, 94) + dot(770, 94) + dot(214, 22) + dot(586, 22) + dot(108, 92) + dot(692, 92) },
  may: {
    sun: SUN,
    rays: rays(),
    rosette: flower(SUN.x, SUN.y, 50, 12) ,
    farHill: under(farHill, 470),
    rampart: rampart(farHill, 0, W, 9) + farFort,
    nearHill: under(nearHill, 520),
    plain: under((x) => 446 + 6 * Math.sin(x / 90), 700),
    cracks: cracks(),
    trees: [bareTree(708, 470, 108, 5), bareTree(330, 462, 62, 12), bareTree(752, 548, 74, 23)],
  },
  june: {
    haze: under((x) => 576 + 20 * Math.sin(x / 130 + 1) + 7 * Math.sin(x / 40), 900),
    floor: under((x) => 838 + 10 * Math.sin(x / 140), 1240),
    left: street([house(-14, 872, 92, 4, 50, true), house(78, 878, 72, 3, 47, false)]),
    right: street([house(470, 934, 88, 2, 48, false), house(558, 940, 128, 3, 52, true), house(686, 946, 126, 2, 56, false)]),
    palms: [windPalm(396, 990, 184, 30), windPalm(340, 996, 114, 20)],
    dust: [gust(-10, 236, 664, 22), gust(-10, 168, 718, 15), gust(452, 742, 800, 21), gust(520, 660, 862, 15), gust(-10, 116, 936, 18), gust(-10, 70, 988, 13)],
  },
  july: {
    clouds: cloudbank(),
    bolt,
    rain: rain(1300, 1640, 130, 9),
    egret: EGRET,
    flock,
    town: street([house(-12, 1650, 104, 2, 56, true), house(92, 1650, 92, 1, 66, false), house(330, 1650, 100, 1, 54, false), house(700, 1650, 112, 2, 58, true)]),
    peacock: PEACOCK,
  },
  august: {
    hill: under(gardenHill, 1860),
    lawn: under(lawn, 1960),
    lake: under(shore, H + 2),
    bank: under(shore, H + 2).replace(/V\d+Z$/, "").replace(/^M-2 \d+/, "M-2 1892"),
    far: [leafTree(222, 1668, 25, 3), leafTree(268, 1662, 31, 8), leafTree(452, 1662, 27, 4), leafTree(500, 1670, 34, 15), leafTree(662, 1664, 28, 6), leafTree(12, 1684, 25, 2)],
    near: [leafTree(58, 1872, 58, 10)],
    cypresses: cypress(326, 1842, 98) + cypress(136, 1868, 84),
    rain: rain(1620, 2080, 80, 21),
    lotuses,
    ghat,
    lakeHouse,
  },
};
