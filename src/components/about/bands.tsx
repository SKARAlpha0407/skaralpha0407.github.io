"use client";
import { useId } from "react";
import { petal, petals } from "./geometry";
import styles from "./about.module.css";

/** Full-width courses of the facade. Each is one repeating unit, so it fits any screen. */

const MERLON = "M5 88V50C5 40 10 35 17 34C15 24 21 18 26 14C29 11 31 7 32 1C33 7 35 11 38 14C43 18 49 24 47 34C54 35 59 40 59 50V88Z";
const MERLON_LINE = "M12 88V53C12 45 17 41 24 40C22 31 26 25 32 19C38 25 42 31 40 40C47 41 52 45 52 53V88";

/** The battlement: pointed merlons with sky between them. */
export function Parapet() {
  const id = useId();
  return (
    <svg className={styles.parapet} width="100%" height="88" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-f`} x1="0" x2="1" y1="0" y2="0.7">
          <stop offset="0" stopColor="var(--t7)" />
          <stop offset="0.6" stopColor="var(--t6)" />
          <stop offset="1" stopColor="var(--t5)" />
        </linearGradient>
        <pattern id={id} width="64" height="88" patternUnits="userSpaceOnUse">
          <path d={MERLON} fill="var(--t2)" transform="translate(4 2)" />
          <path d={MERLON} fill="var(--t8)" transform="translate(-1.4 -0.4)" />
          <path d={MERLON} fill={`url(#${id}-f)`} />
          <path d={MERLON_LINE} fill="none" stroke="var(--color-cream)" strokeWidth="1.8" strokeLinejoin="round" />
          <path d={[-2.5, -2.03, -1.57, -1.11, -0.64].map((a) => petal(32, 68, 3, 17, 4.2, a)).join("")} fill="var(--color-cream)" />
          <path d="M22 72H42" stroke="var(--color-cream)" strokeWidth="1.8" strokeLinecap="round" />
          <rect y="80" width="64" height="8" fill="var(--t6)" />
        </pattern>
      </defs>
      <rect width="100%" height="88" fill={`url(#${id})`} />
    </svg>
  );
}

const frieze = petals(0, 36, 57, 32, 1, false);
const small = petals(0, 24, 0, 12, 2);

/** Coping, painted lotus frieze and dentils. */
export function Cornice() {
  const id = useId();
  return (
    <svg className={styles.cornice} width="100%" height="98" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`${id}-l`} width="36" height="98" patternUnits="userSpaceOnUse">
          <path d={frieze.whole} fill="none" stroke="var(--color-cream)" strokeWidth="1.7" transform="translate(18 0) scale(0.92 1) translate(-18 0)" />
          <path d={petal(18, 58, 1, 19, 5, -Math.PI / 2) + petal(18, 58, 1, 14, 3.4, -2.35) + petal(18, 58, 1, 14, 3.4, -0.79)} fill="var(--color-cream)" />
          <circle cx="0" cy="31" r="2" fill="var(--color-cream)" />
          <circle cx="36" cy="31" r="2" fill="var(--color-cream)" />
        </pattern>
        <pattern id={`${id}-d`} width="22" height="98" patternUnits="userSpaceOnUse">
          <rect x="3" y="70" width="13" height="15" fill="var(--t1)" transform="translate(4 3)" />
          <rect x="3" y="70" width="13" height="15" fill="var(--t6)" />
          <rect x="3" y="70" width="2.4" height="15" fill="var(--t8)" />
          <rect x="13.4" y="70" width="2.6" height="15" fill="var(--t4)" />
        </pattern>
      </defs>
      <rect width="100%" height="12" fill="var(--t7)" />
      <rect width="100%" height="2.5" fill="var(--color-cream)" />
      <rect y="12" width="100%" height="3" fill="var(--t4)" />
      <rect y="15" width="100%" height="5" fill="var(--t1)" />
      <rect y="20" width="100%" height="40" fill="var(--t3)" />
      <rect y="20" width="100%" height="9" fill="var(--t2)" fillOpacity="0.6" />
      <rect y="20" width="100%" height="40" fill={`url(#${id}-l)`} />
      <rect y="60" width="100%" height="8" fill="var(--t7)" />
      <rect y="60" width="100%" height="1.6" fill="var(--color-cream)" />
      <rect y="68" width="100%" height="20" fill="var(--t2)" />
      <rect y="68" width="100%" height="20" fill={`url(#${id}-d)`} />
      <rect y="88" width="100%" height="8" fill="var(--t6)" />
      <rect y="88" width="100%" height="1.6" fill="var(--t8)" />
      <rect y="95" width="100%" height="3" fill="var(--t2)" />
    </svg>
  );
}

/** A thin moulded course that ties the two storeys together. */
export function StringCourse() {
  const id = useId();
  return (
    <svg className={styles.course} width="100%" height="40" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="24" height="40" patternUnits="userSpaceOnUse">
          <g transform="translate(0 21)">
            <path d={small.whole} fill="var(--t6)" />
            <path d={small.shade} fill="var(--t3)" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="14" fill="var(--t7)" />
      <rect width="100%" height="2" fill="var(--color-cream)" />
      <rect y="13" width="100%" height="2" fill="var(--t4)" />
      <rect y="15" width="100%" height="4" fill="var(--t1)" />
      <rect y="19" width="100%" height="18" fill="var(--t2)" />
      <rect y="19" width="100%" height="18" fill={`url(#${id})`} />
      <rect y="36" width="100%" height="4" fill="var(--t2)" />
    </svg>
  );
}

const CUSP = "M6 118V48C6 40 10 36 15 35C14 27 20 22 26 22C28 16 33 13 38 10C43 13 48 16 50 22C56 22 62 27 61 35C66 36 70 40 70 48V118";

/** The painted dado at street level: blind arches with cypress and lotus, white on deep pink. */
export function Dado() {
  const id = useId();
  const cypress = petal(38, 100, 2, 60, 9, -Math.PI / 2);
  const lotus = [-2.6, -2.09, -1.57, -1.05, -0.54].map((a) => petal(114, 78, 4, 25, 6, a)).join("");
  return (
    <svg className={styles.dado} width="100%" height="148" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="152" height="148" patternUnits="userSpaceOnUse">
          <g transform="translate(0 14)">
            <g fill="none" stroke="var(--color-cream)" strokeWidth="2" strokeLinejoin="round">
              <path d={CUSP} />
              <path d={CUSP} transform="translate(76 0)" />
            </g>
            <path d={cypress} fill="var(--color-cream)" />
            <path d="M38 102V112M30 112H46" stroke="var(--color-cream)" strokeWidth="2" strokeLinecap="round" />
            <path d={petal(38, 104, 2, 17, 4, -2.75) + petal(38, 104, 2, 17, 4, -0.39)} fill="var(--color-cream)" />
            <path d={lotus} fill="var(--color-cream)" />
            <path d="M114 78V112M104 112H124M114 98C106 96 102 90 101 84M114 98C122 96 126 90 127 84" fill="none" stroke="var(--color-cream)" strokeWidth="2" strokeLinecap="round" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="148" fill="var(--t3)" />
      <rect width="100%" height="10" fill="var(--t7)" />
      <rect width="100%" height="2" fill="var(--color-cream)" />
      <rect y="10" width="100%" height="4" fill="var(--t1)" />
      <rect y="14" width="100%" height="10" fill="var(--t2)" fillOpacity="0.55" />
      <rect y="14" width="100%" height="122" fill={`url(#${id})`} />
      <rect y="136" width="100%" height="12" fill="var(--t2)" />
      <rect y="136" width="100%" height="1.6" fill="var(--t6)" />
    </svg>
  );
}

const SUN_RAYS = Array.from({ length: 24 }, (_, i) => petal(60, 60, 25, i % 2 ? 42 : 52, i % 2 ? 2.6 : 4.4, (Math.PI * i) / 12 - Math.PI / 2)).join("");

/** The painted sun that Jaipur puts over its doors. */
export function PaintedSun({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      <path d={SUN_RAYS} fill="var(--color-cream)" />
      <circle cx="60" cy="60" r="21" fill="none" stroke="var(--color-cream)" strokeWidth="2.4" />
      <path d={Array.from({ length: 8 }, (_, i) => petal(60, 60, 4, 17, 5, (Math.PI * i) / 4)).join("")} fill="var(--color-cream)" />
    </svg>
  );
}

/** Each frond: angle, length and how far its tip sags. The palm itself stands out of view, below left. */
const FRONDS: ReadonlyArray<readonly [number, number, number]> = [
  [-1.1, 520, 90],
  [-0.74, 700, 190],
  [-0.42, 830, 250],
  [-0.14, 820, 190],
];
const FROND_PATH = FRONDS.map(([a, len, sag]) => {
  const at = (t: number): [number, number] => [-70 + Math.cos(a) * len * t, 700 + Math.sin(a) * len * t + sag * t * t];
  const n = 32;
  let d = "";
  for (let i = 4; i <= n; i++) {
    const t = i / n;
    const [x, y] = at(t);
    const [px, py] = at(t - 0.02);
    const dir = Math.atan2(y - py, x - px);
    const long = len * 0.24 * (1 - 0.84 * t ** 2.2) * Math.min(1, t * 3.2);
    const spread = 0.98 - 0.52 * t;
    // Leaflets on the lower side hang, so they lean further from the rib.
    d += petal(x, y, 0, long, 7, dir - spread) + petal(x, y, 0, long * 0.94, 7, dir + spread * 1.14);
  }
  const [ex, ey] = at(1);
  const [cx, cy] = at(0.5);
  const [qx, qy] = [2 * cx - (-70 + ex) / 2, 2 * cy - (700 + ey) / 2];
  return `${d}M-74 694Q${[qx, qy - 4, ex, ey].map(Math.round).join(" ")}Q${[qx, qy + 5].map(Math.round).join(" ")} -66 708Z`;
})
  .join("")
  // Whole units are plenty for something this soft, and halve the markup.
  .replace(/-?\d+\.\d+/g, (v) => String(Math.round(Number(v))));

/** Shadow of palm fronds, thrown flat across the plaster by the low sun. */
export function PalmShadow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 760" className={className} aria-hidden="true" focusable="false">
      <path d={FROND_PATH} />
    </svg>
  );
}
