/**
 * Grows a coconut palm as SVG path data. The base sits at 0,0 and the tree grows towards negative y.
 * Every frond is a drooping spine with two rows of curved leaflets, so the outline is never the same twice.
 */
export interface PalmOptions {
  seed: number;
  /** Trunk height in user units. */
  height: number;
  /** How far the crown sits from the base, sideways. */
  lean: number;
  /** Length of the longest frond. */
  frond: number;
  /** Leaflets along one side of a frond. */
  leaflets?: number;
}

export interface Palm {
  trunk: string;
  crown: string;
}

type Point = readonly [x: number, y: number];

/** mulberry32: small seeded generator, so a tree looks the same on every visit. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v: number): string => String(Math.round(v * 10) / 10);
const at = (x: number, y: number): string => `${n(x)} ${n(y)}`;

/** Angle of each frond above the horizon in degrees, its length, and how hard gravity bends it. */
const FRONDS: ReadonlyArray<readonly [angle: number, length: number, droop: number]> = [
  [-62, 0.5, 14],
  [-34, 0.68, 32],
  [-8, 0.86, 46],
  [16, 1, 64],
  [38, 0.96, 84],
  [60, 0.86, 104],
  [82, 0.62, 70],
];

function trunkPoint(t: number, height: number, lean: number): Point {
  // starts upright, leans in the middle, straightens again under the crown
  return [lean * (t * t * (2.2 - 1.2 * t)), -height * t];
}

function growTrunk(height: number, lean: number, rand: () => number): string {
  const rings = Math.round(height / 13);
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const [x, y] = trunkPoint(t, height, lean);
    const half = height * (0.0115 + 0.013 * Math.pow(1 - t, 5) + 0.004 * Math.pow(t, 8));
    const lip = half * (1.12 + rand() * 0.1);
    left.push(at(x - half, y + 3), at(x - lip, y - 2));
    right.push(at(x + half, y + 3), at(x + lip, y - 2));
  }
  return `M${left.join("L")}L${right.reverse().join("L")}Z`;
}

function growFrond(crown: Point, angle: number, length: number, droop: number, side: 1 | -1, count: number, rand: () => number): string {
  const steps = count * 2;
  const spine: Array<{ p: Point; dir: number }> = [];
  let [x, y] = crown;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const dir = ((angle - droop * Math.pow(t, 1.35)) * Math.PI) / 180;
    spine.push({ p: [x, y], dir });
    x += (side * Math.cos(dir) * length) / steps;
    y -= (Math.sin(dir) * length) / steps;
  }

  const thick = length * 0.0125;
  const over = spine.map(({ p, dir }, i) => at(p[0] - side * Math.sin(dir) * thick * (1 - i / steps), p[1] - Math.cos(dir) * thick * (1 - i / steps)));
  const under = spine.map(({ p }) => at(p[0], p[1]));
  let d = `M${over.join("L")}L${under.reverse().join("L")}Z`;

  for (let i = 3; i <= steps; i++) {
    const node = spine[i];
    if (!node) continue;
    const t = i / steps;
    // long in the middle, short at the stalk and at the tip
    const reach = length * 0.31 * (0.22 + 0.78 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.86)), 0.8));
    for (const row of [1, -1] as const) {
      const size = reach * (row === 1 ? 0.72 : 1) * (0.66 + rand() * 0.5);
      const spread = ((row === 1 ? 46 : 58) * (1 - t * 0.5) + rand() * 14 - 4) * (Math.PI / 180);
      const a = node.dir + row * spread;
      const ux = side * Math.cos(a);
      const uy = -Math.sin(a);
      // the tip gives way to gravity more than the middle does
      const sag = size * (row === 1 ? 0.34 : 0.42);
      const tx = ux * size * 0.9;
      const ty = uy * size * 0.9 + sag;
      const mx = ux * size * 0.52;
      const my = uy * size * 0.52 + sag * 0.12;
      const w = length * 0.0145 * (1 - t * 0.4);
      d += `M${at(node.p[0], node.p[1])}q${at(mx - uy * w, my + ux * w)} ${at(tx, ty)}q${at(mx + uy * w - tx, my - ux * w - ty)} ${at(-tx, -ty)}Z`;
    }
  }
  return d;
}

export function growPalm({ seed, height, lean, frond, leaflets = 23 }: PalmOptions): Palm {
  const rand = seeded(seed);
  const top = trunkPoint(1, height, lean);
  let crown = "";
  for (const side of [1, -1] as const) {
    for (const [angle, length, droop] of FRONDS) {
      crown += growFrond(
        [top[0] + side * height * 0.006, top[1]],
        angle + (rand() - 0.5) * 22,
        frond * length * (0.8 + rand() * 0.3),
        droop * (0.75 + rand() * 0.5),
        side,
        leaflets,
        rand,
      );
    }
  }
  // coconuts, tucked under the crown
  for (let i = 0; i < 6; i++) {
    const r = height * (0.013 + rand() * 0.004);
    const cx = top[0] + (i - 2.5) * height * 0.011;
    const cy = top[1] + height * (0.018 + rand() * 0.02);
    crown += `M${at(cx - r, cy)}a${n(r)} ${n(r * 1.15)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r * 1.15)} 0 1 0 ${n(-r * 2)} 0Z`;
  }
  return { trunk: growTrunk(height, lean, rand), crown };
}
