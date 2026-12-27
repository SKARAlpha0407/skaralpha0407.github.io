/**
 * The layout of the paper constellation: three clusters of nodes in space,
 * linked to their nearest neighbours, seen through a simple perspective camera.
 * Seeded, so the server and the browser draw the same sky.
 */
export type ClusterTone = "gulabi" | "marigold" | "violet";

export interface Paper {
  id: number;
  tone: ClusterTone;
  x: number;
  y: number;
  z: number;
  /** Size at the focal plane. */
  r: number;
  hub: boolean;
}

export interface Link {
  a: number;
  b: number;
  bridge: boolean;
}

export interface Projected {
  x: number;
  y: number;
  /** Perspective scale: 1 at the focal plane, larger when nearer. */
  k: number;
}

function mulberry(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clusters: ReadonlyArray<{ tone: ClusterTone; at: [number, number, number]; size: [number, number, number]; n: number; hub: number }> = [
  { tone: "violet", at: [-190, -205, 330], size: [330, 190, 230], n: 15, hub: 25 },
  { tone: "marigold", at: [265, -120, 40], size: [250, 200, 240], n: 15, hub: 33 },
  { tone: "gulabi", at: [-130, 28, -170], size: [350, 170, 230], n: 17, hub: 50 },
];

const FOCAL = 900;
export const CENTRE = { x: 500, y: 432 };

const random = mulberry(20);
const spread = () => (random() + random() + random()) / 1.5 - 1;

export const papers: readonly Paper[] = clusters.flatMap((c) => {
  const placed: Array<Omit<Paper, "id">> = [{ tone: c.tone, x: c.at[0], y: c.at[1], z: c.at[2], r: c.hub, hub: true }];
  let tries = 0;
  while (placed.length < c.n && tries++ < 4000) {
    const p = {
      tone: c.tone,
      x: c.at[0] + spread() * c.size[0],
      y: c.at[1] + spread() * c.size[1],
      z: c.at[2] + spread() * c.size[2],
      r: 7 + random() ** 2 * 17,
      hub: false,
    };
    const clear = placed.every((q) => Math.hypot(p.x - q.x, p.y - q.y) > 34 + p.r + q.r);
    if (clear) placed.push(p);
  }
  return placed;
}).map((p, id) => ({ ...p, id }));

const distance = (a: Paper, b: Paper) => Math.hypot(a.x - b.x, a.y - b.y, (a.z - b.z) * 0.7);

export const links: readonly Link[] = (() => {
  const seen = new Set<string>();
  const out: Link[] = [];
  const add = (a: Paper, b: Paper, bridge: boolean) => {
    const key = a.id < b.id ? `${a.id}-${b.id}` : `${b.id}-${a.id}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ a: a.id, b: b.id, bridge });
  };
  for (const p of papers) {
    const family = papers.filter((q) => q.tone === p.tone && q !== p).sort((a, b) => distance(p, a) - distance(p, b));
    family.slice(0, p.hub ? 6 : 2).forEach((q) => add(p, q, false));
  }
  const pairs = papers
    .flatMap((p) => papers.filter((q) => q.id > p.id && q.tone !== p.tone).map((q) => ({ p, q, d: distance(p, q) })))
    .sort((a, b) => a.d - b.d);
  pairs.slice(0, 6).forEach(({ p, q }) => add(p, q, true));
  return out;
})();

/** Turn the whole constellation a little, then project it. */
export function project(p: Paper, yaw: number, pitch: number): Projected {
  const x1 = p.x * Math.cos(yaw) + p.z * Math.sin(yaw);
  const z1 = p.z * Math.cos(yaw) - p.x * Math.sin(yaw);
  const y1 = p.y * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z2 = z1 * Math.cos(pitch) + p.y * Math.sin(pitch);
  const k = FOCAL / (FOCAL + z2);
  return { x: CENTRE.x + x1 * k, y: CENTRE.y + y1 * k, k };
}

/** Star trails: arcs around the pole, as a long exposure would show them. */
export const POLE = { x: 610, y: 300 };
export const trails: readonly string[] = (() => {
  const r = mulberry(77);
  const bands = ["", "", ""];
  for (let i = 0; i < 230; i++) {
    const radius = 22 + (i / 230) * 760 + r() * 6;
    const from = r() * Math.PI * 2;
    const to = from + 0.3 + r() * 0.28;
    const at = (t: number) => `${(POLE.x + Math.cos(t) * radius).toFixed(0)} ${(POLE.y + Math.sin(t) * radius).toFixed(0)}`;
    bands[i % 3] += `M${at(from)}A${radius.toFixed(0)} ${radius.toFixed(0)} 0 0 1 ${at(to)}`;
  }
  return bands;
})();
