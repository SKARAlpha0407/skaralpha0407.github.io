"use client";
import { useId, useRef } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { JHAROKHA } from "@/components/ui/arch-defs";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";

/**
 * A wall of block-print motifs in evening light. A search asks for one motif:
 * the ones that match light up, swell off the wall and shoulder their
 * neighbours aside. Then the next search asks for another.
 */
type Motif = { d: string; evenOdd?: boolean; at?: string; cut?: string };

const petals = (n: number, r: number, w: number): string =>
  Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    const p = (rad: number, off: number) => `${(Math.sin(a + off) * rad).toFixed(1)} ${(-Math.cos(a + off) * rad).toFixed(1)}`;
    return `M0 0Q${p(r * 0.62, -w)} ${p(r, 0)}Q${p(r * 0.62, w)} 0 0Z`;
  }).join("");
const star = (n: number, r: number, inner: number): string =>
  `M${Array.from({ length: n * 2 }, (_, k) => {
    const a = (k / (n * 2)) * Math.PI * 2;
    const rad = k % 2 ? inner : r;
    return `${(Math.sin(a) * rad).toFixed(1)} ${(-Math.cos(a) * rad).toFixed(1)}`;
  }).join("L")}Z`;

/** Drawn in a box from -40 to 40. The first three are the ones being searched for; `cut` is their carving, seen once lit. */
const MOTIFS: readonly Motif[] = [
  // buta, the paisley of Sanganer prints
  {
    d: "M30 -31C30 -42 14 -46 1 -39C-15 -30 -31 -8 -32 11C-33 31 -18 42 0 42C19 42 33 29 33 11C33 -5 22 -13 13 -19C6 -24 9 -31 16 -31C21 -31 23 -27 30 -31Z",
    cut: "M-4 -21C-15 -11 -22 1 -22 12C-22 25 -12 32 0 32C13 32 23 23 23 11C23 1 16 -5 8 -10C2 -14 -1 -17 -4 -21ZM0 -4Q5 2 4 8Q9 5 15 9Q10 13 6 13Q11 17 9 24Q3 21 0 17Q-3 21 -9 24Q-11 17 -6 13Q-10 13 -15 9Q-9 5 -4 8Q-5 2 0 -4Z",
  },
  // lotus
  {
    d: "M0 -40C15 -24 17 -4 0 20C-17 -4 -15 -24 0 -40ZM-25 -28C-9 -20 -4 0 -7 20C-26 12 -33 -10 -25 -28ZM25 -28C9 -20 4 0 7 20C26 12 33 -10 25 -28ZM-46 -6C-30 -7 -15 6 -11 22C-29 23 -42 13 -46 -6ZM46 -6C30 -7 15 6 11 22C29 23 42 13 46 -6ZM-28 27H28L17 38H-17Z",
    cut: "M0 -26C7 -16 8 -6 0 7C-8 -6 -7 -16 0 -26ZM-21 -17C-14 -10 -11 -2 -12 9C-20 3 -23 -7 -21 -17ZM21 -17C14 -10 11 -2 12 9C20 3 23 -7 21 -17Z",
  },
  // jharokha, a window
  { d: JHAROKHA, at: "translate(-32 -42) scale(64 84)", cut: "M-22 34V-2C-22 -14 -12 -22 0 -30C12 -22 22 -14 22 -2V34H3V-8H-3V34Z" },
  { d: petals(8, 40, 0.36) },
  { d: petals(4, 42, 0.62) },
  { d: star(8, 40, 20) },
  { d: star(4, 42, 13) },
  { d: "M0 -34A34 34 0 1 1 0 34A34 34 0 1 1 0 -34ZM0 -17A17 17 0 1 0 0 17A17 17 0 1 0 0 -17Z", evenOdd: true },
  { d: "M-36 16A36 36 0 0 1 36 16Z" },
  { d: "M-34 -34H34A68 68 0 0 1 -34 34Z" },
  { d: "M0 -40L30 0L0 40L-30 0ZM0 -16L-12 0L0 16L12 0Z", evenOdd: true },
  { d: "M0 -40C30 -14 30 14 0 40C-30 14 -30 -14 0 -40Z" },
  { d: "M0 -40C10 -18 28 -8 28 12A28 28 0 0 1 -28 12C-28 -8 -10 -18 0 -40Z" },
  { d: "M-12 -36H12V-12H36V12H12V36H-12V12H-36V-12H-12Z" },
  { d: "M-32 -34H32L6 0L32 34H-32L-6 0Z" },
  { d: "M-36 10L0 -30L36 10V32L0 -8L-36 32Z" },
  { d: "M16 -36A38 38 0 1 0 16 36A30 30 0 1 1 16 -36Z" },
  { d: "M0 -38L36 32H-36Z" },
  { d: "M-36 -36H-12V-12H12V12H36V36H-36Z" },
  { d: "M-34 -34H-8V-8H-34ZM8 -34H34V-8H8ZM-34 8H-8V34H-34ZM8 8H34V34H8Z" },
  { d: "M-36 -32H36V-14H-36ZM-36 -6H18V12H-36ZM-36 20H2V34H-36Z" },
];
const SEARCHED = 3;

const N = 14;
const CELL = 1600 / N;
/** For each search, the cells [column, row] that hold a match, and how big each one grows. */
const FOUND: ReadonlyArray<ReadonlyArray<readonly [number, number, number]>> = [
  [[4, 7, 5.6], [9, 5, 3.1], [10, 9, 2.2], [6, 3, 1.5]],
  [[8, 8, 5.2], [4, 5, 2.9], [10, 4, 1.7], [4, 10, 2]],
  [[6, 7, 5], [10, 6, 2.6], [3, 4, 1.7], [9, 10, 2]],
];

/** Small seeded generator, so server and browser draw the same wall. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

interface Tile { motif: number; col: number; row: number; turn: number; tone: number }
const WALL: readonly Tile[] = (() => {
  const rand = seeded(407);
  const tiles: Tile[] = [];
  for (let row = 0; row < N; row++)
    for (let col = 0; col < N; col++) {
      const found = FOUND.findIndex((set) => set.some(([c, r]) => c === col && r === row));
      const near = [tiles[tiles.length - 1]?.motif, tiles[tiles.length - N]?.motif];
      let motif = found;
      while (motif < 0 || near.includes(motif)) {
        if (found >= 0) break;
        motif = SEARCHED + Math.floor(rand() * (MOTIFS.length - SEARCHED));
      }
      tiles.push({ motif, col, row, turn: found >= 0 ? 0 : Math.floor(rand() * 4) * 90, tone: rand() });
    }
  return tiles;
})();

interface Pose { x: number; y: number; scale: number; lit: number }
/** Where every tile stands while search `q` is on the wall. */
function poses(q: number): Pose[] {
  const set = FOUND[q]!;
  return WALL.map(({ col, row }) => {
    const x = (col + 0.5) * CELL;
    const y = (row + 0.5) * CELL;
    const hit = set.find(([c, r]) => c === col && r === row);
    if (hit) return { x, y, scale: hit[2], lit: 1 };
    let dx = 0;
    let dy = 0;
    let scale = 1;
    for (const [c, r, size] of set) {
      const vx = x - (c + 0.5) * CELL;
      const vy = y - (r + 0.5) * CELL;
      const dist = Math.hypot(vx, vy);
      const reach = size * 84 + 40;
      if (dist > reach) continue;
      const push = 1 - dist / reach;
      dx += (vx / dist) * push * size * 21;
      dy += (vy / dist) * push * size * 21;
      scale = Math.min(scale, 1 - push * 0.62);
    }
    return { x: x + dx, y: y + dy, scale: Math.max(scale, 0.3), lit: 0 };
  });
}
const POSES = FOUND.map((_, q) => poses(q));
const place = (p: Pose): string => `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.scale.toFixed(3)})`;

/** Matches paint last so they sit on top of the wall. */
const ORDER = WALL.map((_, i) => i).sort((a, b) => Number(WALL[a]!.motif < SEARCHED) - Number(WALL[b]!.motif < SEARCHED));
const LIT = ["var(--color-cream)", "var(--color-marigold)", "var(--color-cream)", "var(--color-marigold)"];

/** Decorative artwork that fills its parent. No text, no interaction. */
export default function AiToolFinderArt() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();

  useGSAP(
    () => {
      const el = root.current;
      if (!motion || !el) return;
      const tiles = ORDER.map((i) => ({ i, g: el.querySelector<SVGGElement>(`[data-tile="${i}"]`)! }));
      const state = WALL.map((_, i) => ({ ...POSES[0]![i]! }));
      const lights = new Map(tiles.map(({ i, g }) => [i, g.querySelector<SVGGElement>("[data-light]")]));
      const tl = gsap.timeline({ repeat: -1, paused: true });

      FOUND.forEach((_, q) => {
        const next = (q + 1) % FOUND.length;
        const target = POSES[next]!;
        const begin = q * 5 + 3.4;
        const lead = FOUND[next]![0]!;
        tiles.forEach(({ i, g }) => {
          const tile = WALL[i]!;
          const from = POSES[q]![i]!;
          const to = target[i]!;
          if (Math.abs(from.x - to.x) + Math.abs(from.y - to.y) + Math.abs(from.scale - to.scale) < 0.02) return;
          const s = state[i]!;
          const away = Math.hypot(tile.col - lead[0], tile.row - lead[1]);
          tl.fromTo(
            s,
            { x: from.x, y: from.y, scale: from.scale },
            { x: to.x, y: to.y, scale: to.scale, duration: 1.3, ease: to.lit ? "back.out(1.3)" : "expo.out", immediateRender: false, onUpdate: () => g.setAttribute("transform", place(s)) },
            begin + (to.lit ? 0.25 : 0) + away * 0.03,
          );
          const light = lights.get(i);
          if (light && from.lit !== to.lit) tl.fromTo(light, { opacity: from.lit }, { opacity: to.lit, duration: 0.4, ease: "none", immediateRender: false }, begin + (to.lit ? 0.3 : 0.05));
        });
      });
      tl.to({}, { duration: 0.01 }, FOUND.length * 5);

      const io = new IntersectionObserver((entries) => void tl.paused(!entries.at(-1)?.isIntersecting));
      io.observe(el);
      return () => {
        io.disconnect();
        tiles.forEach(({ i, g }) => g.setAttribute("transform", place(POSES[0]![i]!)));
      };
    },
    { scope: root, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <div ref={root} aria-hidden="true" className="relative size-full overflow-clip bg-coral">
      <svg viewBox="0 0 1600 1600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" focusable="false">
        <defs>
          {MOTIFS.map((m, k) => (
            <path key={k} id={`${id}m${k}`} d={m.d} transform={m.at} fillRule={m.evenOdd ? "evenodd" : undefined} />
          ))}
        </defs>
        {/* the shadow of the house opposite, climbing the wall at dusk */}
        <path d="M0 0H620L1600 1240V1600H0Z" fill="var(--color-wall-deep)" opacity="0.32" />
        {ORDER.map((i) => {
          const t = WALL[i]!;
          const pose = POSES[0]![i]!;
          const href = `#${id}m${t.motif}`;
          const rank = t.motif < SEARCHED ? FOUND[t.motif]!.findIndex(([c, r]) => c === t.col && r === t.row) : -1;
          return (
            <g key={i} data-tile={i} transform={place(pose)}>
              <use href={href} transform={t.turn ? `rotate(${t.turn})` : undefined} fill="var(--color-wall-deep)" opacity={t.tone > 0.5 ? 1 : 0.72} />
              {rank >= 0 && (
                <g data-light opacity={pose.lit}>
                  <use href={href} x="5" y="6" fill="var(--color-ink-950)" />
                  <use href={href} fill={LIT[rank]} />
                  <path d={MOTIFS[t.motif]!.cut} fill={rank % 2 ? "var(--color-ink-950)" : "var(--color-gulabi)"} fillRule="evenodd" />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
