/**
 * A page set in an invented geometric alphabet, wearing away from left to right.
 * On the left every mark is solid. Past a ragged edge it turns into a halftone of
 * grains, then the grains loosen and follow the wind. Seeded and precomputed.
 */
function mulberry(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LINES = 8;
const TOP = 64;
const PITCH = 134;
const H = 76;
const R = H / 2;
const GRAIN = 7.6;

export type Tone = "marigold" | "coral" | "gulabi";
export interface GrainLayer {
  d: string;
  tone: Tone;
  size: number;
  /** 0 stays put, 2 travels furthest. */
  drift: 0 | 1 | 2;
}

interface Glyph {
  w: number;
  top: number;
  foot: number;
  /** Outline from the left end of the baseline. */
  path: string;
  has: (u: number, v: number) => boolean;
}

const inDisc = (u: number, v: number, cu: number, cv: number, r: number) => (u - cu) ** 2 + (v - cv) ** 2 <= r * r;

/** Solids only: bars, discs, arches and halves. None of them is a letter. */
const glyphs: readonly Glyph[] = [
  { w: 24, top: -H, foot: 0, path: `v${-H}h24v${H}z`, has: () => true },
  { w: 24, top: -H * 1.5, foot: 0, path: `v${-H * 1.5}h24v${H * 1.5}z`, has: () => true },
  { w: H, top: -H, foot: 0, path: `m0 ${-R}a${R} ${R} 0 0 1 ${H} 0a${R} ${R} 0 0 1 ${-H} 0z`, has: (u, v) => inDisc(u, v, R, -R, R) },
  { w: R, top: -H, foot: 0, path: `v${-H}a${R} ${R} 0 0 1 0 ${H}z`, has: (u, v) => inDisc(u, v, 0, -R, R) },
  { w: R, top: -H, foot: 0, path: `m${R} 0v${-H}a${R} ${R} 0 0 0 0 ${H}z`, has: (u, v) => inDisc(u, v, R, -R, R) },
  { w: 60, top: -H, foot: 0, path: `v${-H + 30}a30 30 0 0 1 60 0v${H - 30}z`, has: (u, v) => v > -H + 30 || inDisc(u, v, 30, -H + 30, 30) },
  { w: 60, top: -H, foot: 0, path: `m0 ${-H}v${H - 30}a30 30 0 0 0 60 0v${-H + 30}z`, has: (u, v) => v < -30 || inDisc(u, v, 30, -30, 30) },
  { w: H, top: -H, foot: 0, path: `v${-H}a${H} ${H} 0 0 1 ${H} ${H}z`, has: (u, v) => inDisc(u, v, 0, 0, H) },
  { w: 24, top: -H, foot: H * 0.42, path: `m0 ${H * 0.42}v${-H * 1.42}h24v${H * 1.42}z`, has: () => true },
];
/** How often each solid turns up. */
const deck = [0, 0, 1, 1, 2, 2, 3, 4, 5, 5, 6, 7, 8, 0, 3];

const random = mulberry(12);
const solid: Record<Tone, string> = { marigold: "", coral: "", gulabi: "" };
const grains = new Map<string, GrainLayer & { x: number; y: number }>();

const toneAt = (x: number, wobble: number): Tone => {
  const t = x + wobble * 150;
  return t < 500 ? "marigold" : t < 820 ? "coral" : "gulabi";
};

/** A grain is a round-capped line of no length. Relative moves keep the path short. */
function grain(px: number, py: number, size: number, tone: Tone, drift: 0 | 1 | 2) {
  const x = Math.round(px);
  const y = Math.round(py);
  if (x > 1010 || y < -8 || y > 1008) return;
  const key = `${tone}${size}${drift}`;
  const layer = grains.get(key) ?? { d: "", tone, size, drift, x: 0, y: 0 };
  layer.d += `m${x - layer.x} ${y - layer.y}h0`;
  layer.x = x;
  layer.y = y;
  grains.set(key, layer);
}

for (let line = 0; line < LINES; line++) {
  const base = TOP + line * PITCH;
  const edge = 392 + Math.sin(line * 2.1 + 0.6) * 74;
  let x = 6 - random() * 60;
  let left = 3 + Math.floor(random() * 4);
  while (x < 1000) {
    if (left === 0) {
      x += 40;
      left = 2 + Math.floor(random() * 5);
      continue;
    }
    left--;
    const g = glyphs[deck[Math.floor(random() * deck.length)]!]!;
    const wear = (x - edge) / 520;
    if (wear <= 0) {
      solid[toneAt(x, 0)] += `M${Math.round(x)} ${base}${g.path}`;
    } else {
      for (let u = GRAIN / 2; u < g.w; u += GRAIN) {
        for (let v = g.foot - GRAIN / 2; v > g.top; v -= GRAIN) {
          if (!g.has(u, v)) continue;
          const t = Math.max(0, (x + u - edge) / 520);
          if (random() < t * 0.1) continue;
          const pull = Math.max(0, t - 0.1) ** 1.45;
          const gust = random() ** 2.2;
          const gx = x + u + pull * (24 + gust * 190);
          /* the same waves bend every grain, so loose sand gathers into streams */
          const wave = Math.sin(gx / 104 + line * 0.55) * 46 + Math.sin(gx / 47 + line) * 12;
          const loose = (random() - 0.5) * (20 + gust * 130);
          const gy = base + v * (1 - Math.min(0.62, pull * 0.8)) + pull * (wave - gust * 120 + loose);
          const size = Math.max(2, Math.round(GRAIN + 0.4 - t * 3.6 - random() * 2.6 * Math.min(1, t * 3)));
          grain(gx, gy, size, toneAt(gx, random() - 0.5), t < 0.14 ? 0 : t < 0.55 ? 1 : 2);
        }
      }
    }
    x += g.w + 9;
  }
}

export const marks = solid;
export const grainLayers: readonly GrainLayer[] = [...grains.values()].sort((a, b) => a.drift - b.drift || a.size - b.size);

/** Sand lifting off the far crest, in the coordinates of the dune drawing. */
export const spindrift: readonly string[] = (() => {
  const r = mulberry(31);
  const sizes = ["", "", ""];
  for (let i = 0; i < 110; i++) {
    const far = r();
    const x = 1196 + far * 430;
    const y = 84 + far * 46 - r() * (3 + far * 96);
    sizes[Math.min(2, Math.floor(far * 2 + r()))] += `M${Math.round(x)} ${Math.round(y)}h0`;
  }
  return sizes;
})();
