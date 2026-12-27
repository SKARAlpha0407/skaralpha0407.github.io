import { n, type Pt } from "./geometry";
import styles from "./compass.module.css";

const along = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
/** A tapered bar between two shares of the line from a to b. */
function bar(a: Pt, b: Pt, stops: ReadonlyArray<readonly [t: number, half: number]>): string {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const nx = -(b.y - a.y) / len;
  const ny = (b.x - a.x) / len;
  const side = (s: 1 | -1) =>
    stops.map(([t, h]) => {
      const p = along(a, b, t);
      return `${n(p.x + nx * h * s)} ${n(p.y + ny * h * s)}`;
    });
  return `M${side(1).join("L")}L${side(-1).reverse().join("L")}Z`;
}

/**
 * A bow compass standing on the paper: needle on one point, pen on the other.
 * Both legs are worked out from the three joints, so it really spans the circle it draws.
 */
export function Compass({ needle, pen, hinge, s = 1 }: { needle: Pt; pen: Pt; hinge: Pt; s?: number }) {
  const mid = along(needle, pen, 0.5);
  const lean = (Math.atan2(hinge.x - mid.x, mid.y - hinge.y) * 180) / Math.PI;
  const w1 = along(hinge, needle, 0.36);
  const w2 = along(hinge, pen, 0.36);
  const wheel = along(w1, w2, 0.5);
  const out = (p: Pt, q: Pt) => along(p, q, -0.55);
  const a = out(w1, w2);
  const b = out(w2, w1);
  return (
    <g className={styles.compass} data-compass={`${n(needle.x)} ${n(needle.y)}`}>
      <path d={`M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`} className={styles.rod} strokeWidth={2.4 * s} />
      <path d={bar(hinge, needle, [[0, 7 * s], [0.6, 5.2 * s], [0.78, 4 * s], [0.8, 1.5 * s], [1, 0.5 * s]])} className={styles.steel} />
      <path d={bar(hinge, needle, [[0.1, 1.1 * s], [0.72, 0.5 * s]])} className={styles.shine} />
      <path d={bar(hinge, pen, [[0, 7 * s], [0.6, 5.2 * s], [0.66, 5.2 * s], [0.665, 7 * s], [0.73, 7 * s], [0.735, 3.8 * s], [0.86, 4.4 * s], [1, 0.6 * s]])} className={styles.steel} />
      <path d={bar(hinge, pen, [[0.1, 1.1 * s], [0.62, 0.5 * s]])} className={styles.shine} />
      <path d={bar(hinge, pen, [[0.87, 0.6 * s], [0.97, 0.3 * s]])} className={styles.shine} />
      <g transform={`translate(${n(wheel.x)} ${n(wheel.y)}) rotate(${n((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI)}) scale(${s})`}>
        <rect x="-5" y="-11" width="10" height="22" className={styles.brass} />
        <path d="M-5 -7H5M-5 -3.5H5M-5 0H5M-5 3.5H5M-5 7H5" className={styles.knurl} />
      </g>
      <g transform={`translate(${n(hinge.x)} ${n(hinge.y)}) rotate(${n(lean)}) scale(${s})`}>
        <path d="M-4.5 -10V-40Q-4.5 -46 0 -46Q4.5 -46 4.5 -40V-10Z" className={styles.steel} />
        <path d="M-4.5 -37H4.5M-4.5 -33H4.5M-4.5 -29H4.5M-4.5 -25H4.5M-4.5 -21H4.5" className={styles.shineLine} />
        <circle r="14" className={styles.steel} />
        <circle r="9" className={styles.brass} />
        <path d="M-5.5 3.2L5.5 -3.2" className={styles.knurl} strokeWidth="2" />
      </g>
    </g>
  );
}
