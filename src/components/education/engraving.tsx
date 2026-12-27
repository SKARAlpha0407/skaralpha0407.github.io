"use client";
import { engrave, FOOT, HALF, LAKE, MOON } from "./geometry";
import { palmCrown } from "./palm";
import styles from "./plate.module.css";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Night sky: dark overhead, thinning towards the horizon and around the moon, with two streaks of cloud. */
function sky(x: number, y: number): number {
  const d = Math.hypot(x - MOON.x, y - MOON.y) - MOON.r;
  if (d < 1.5) return 0;
  const height = 0.92 - 0.6 * smooth(-150, LAKE, y);
  const halo = 0.42 * (1 - smooth(0, 58, d));
  const c1 = Math.exp(-(((y + 58 + 9 * Math.sin(x / 26)) / 8) ** 2)) * smooth(-150, -90, x) * 0.5;
  const c2 = Math.exp(-(((y - 104 - 6 * Math.sin(x / 19 + 1)) / 6) ** 2)) * (1 - smooth(-96, -40, x)) * 0.32;
  return Math.max(0.1, height - halo - c1 - c2);
}
/** Lake: the moon's light lies in broken strokes under the pavilion. */
function lake(x: number, y: number): number {
  const depth = (y - LAKE) / (FOOT - LAKE);
  const reach = 20 + depth * 34;
  const glint = Math.sin(x * 0.31 + y * 2.1) * Math.sin(x * 0.11 - y * 0.9);
  if (Math.abs(x) < reach && glint > -0.12) return 0.05;
  return 0.5 + 0.28 * depth + 0.2 * Math.sin(x * 0.09 + y * 2.9) * Math.sin(x * 0.04 - y * 1.3);
}

const skyLines = engrave({ x0: -HALF, x1: 0, y0: -148, y1: LAKE - 1, step: 3.4, samples: 18, tone: sky });
const lakeLines = engrave({ x0: -HALF, x1: 0, y0: LAKE + 2.5, y1: FOOT, step: 3.6, samples: 26, tone: lake });

const RIDGE = "M-150 176L-141 172L-133 173L-126 166H-122V163H-119V166H-114V163H-111V166H-106L-97 171L-88 170L-79 176L-70 178L-58 183V188H-150Z";

const palm = palmCrown(-101, 62, 42);

/**
 * The printed half: sky and lake as swelling lines, the shore and the palm as solid black.
 * A client component so the browser works the lines out again instead of being sent them twice.
 */
export function Engraving() {
  return (
    <>
      <path d={`M0 ${MOON.y - MOON.r}A${MOON.r} ${MOON.r} 0 0 0 0 ${MOON.y + MOON.r}Z`} className={styles.moon} data-solid="" />
      <g className={styles.ink}>
        {skyLines.map((l) => (
          <path key={l.y} d={l.d} data-rule={l.y} />
        ))}
        <path d={RIDGE} data-solid="" />
        <path d="M-111 188C-104 156 -101 112 -103 62L-99 62C-96 112 -97 156 -101 188Z" data-solid="" />
        <path d={palm.ribs} data-solid="" />
        <path d={palm.leaflets} className={styles.leaf} data-solid="" />
        {lakeLines.map((l) => (
          <path key={l.y} d={l.d} data-rule={l.y} />
        ))}
      </g>
    </>
  );
}
