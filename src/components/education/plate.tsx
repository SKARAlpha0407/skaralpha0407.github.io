import { useId } from "react";
import { cx } from "@/lib/utils";
import { Engraving } from "./engraving";
import {
  circle,
  CUSP_R,
  CUSPS,
  FOIL,
  FOIL_R,
  foilCentres,
  FOOT,
  HALF,
  LAKE,
  leftPath,
  MOON,
  n,
  polar,
  rightPath,
  SHOULDER,
  shoulderCentre,
} from "./geometry";
import styles from "./plate.module.css";

/** The pavilion, drawn once as outlines. Solid on the finished half, line only on the other. */
const DOME = "M-39 104C-46 90 -42 70 -27 61C-15 54 -5 51 0 40C5 51 15 54 27 61C42 70 46 90 39 104Z";
const FINIAL = "M-1.1 42V30.5A3.4 3.4 0 0 1 -1.1 24.2V21.6A2 2 0 0 1 -.7 18L0 10L.7 18A2 2 0 0 1 1.1 21.6V24.2A3.4 3.4 0 0 1 1.1 30.5V42Z";
const EAVE = "M-43 104H43V109H46L68 121.5V124H-68V121.5L-46 109H-43Z";
const HALL =
  "M-52 124H52V180H45V152C45 145 41 141 38 140C35.5 138 34.5 136 34 133C33.5 136 32.5 138 30 140C27 141 23 145 23 152V180H17V152C17 143 11 139 6.5 137.5C3 136 1 133 0 129.5C-1 133 -3 136 -6.5 137.5C-11 139 -17 143 -17 152V180H-23V152C-23 145 -27 141 -30 140C-32.5 138 -33.5 136 -34 133C-34.5 136 -35.5 138 -38 140C-41 141 -45 145 -45 152V180H-52Z";
const STEPS = "M-60 180H60V184.5H70V189H80V194H-80V189H-70V184.5H-60Z";
const PAVILION = FINIAL + DOME + EAVE + HALL + STEPS;
/** Highlights cut out of the solid half. */
const CUTS =
  "M-1.5 101C-10 84 -9 68 -1.5 57M-13 101C-22 86 -21 72 -12 61.5M-25 101C-35 89 -33 76 -24 66.5M-39 106.5H0M-62 122.3H0M-49 128H-3M-58 182.3H0M-76 191.5H0";

/** Cusp rays, drawn only where they are needed: across the two guide circles. */
const rays = CUSPS.map((deg) => {
  const a = polar(FOIL_R - 16, deg);
  const b = polar(HALF + 22, deg);
  return `M${n(-a.x)} ${n(a.y)}L${n(-b.x)} ${n(b.y)}`;
}).join("");
const guide = (r: number) => `M${-r} 0A${r} ${r} 0 0 1 ${r} 0`;
const right = (p: { x: number; y: number }) => ({ x: -p.x, y: p.y });
const foils = foilCentres.map((c) => circle(right(c), FOIL, 90));
const mark = ({ x, y }: { x: number; y: number }, s = 2.6) => `M${n(x - s)} ${n(y)}h${2 * s}M${n(x)} ${n(y - s)}v${2 * s}`;

/**
 * An architect's plate of the site's window arch: the left half finished as an engraving,
 * the right half left as construction. Every circle in it is one the outline really uses.
 */
export function Plate({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="-170 -166 340 418" className={cx(styles.plate, className)} aria-hidden="true" focusable="false" data-plate="">
      <defs>
        <clipPath id={`${id}l`}>
          <path d={`${leftPath(FOOT, -6)}V${FOOT}Z`} />
        </clipPath>
        <clipPath id={`${id}h`}>
          <rect x="-200" y="-200" width="200" height="500" />
        </clipPath>
        <clipPath id={`${id}r`}>
          <path d={`${rightPath(FOOT, -6)}V${FOOT}Z`} />
        </clipPath>
      </defs>

      {/* construction */}
      <g className={styles.chalk}>
        <path data-draw="axis" pathLength={1000} d="M0 -190V252" className={styles.fine} />
        <path data-draw="axis" pathLength={1000} d="M0 -190V-400" className={cx(styles.fine, styles.far)} />
        <path data-draw="spring" pathLength={1000} d="M-170 0H1400" className={styles.fine} />
        <path data-draw="guide" pathLength={1000} d={guide(CUSP_R)} />
        <path data-draw="guide" pathLength={1000} d={guide(FOIL_R)} className={styles.fine} />
        <path data-draw="guide" pathLength={1000} d={guide(HALF)} className={styles.fine} />
        <path data-draw="ray" pathLength={1000} d={rays} className={styles.fine} />
        {foils.map((d) => (
          <path key={d} data-draw="foil" pathLength={1000} d={d} />
        ))}
        <path data-draw="foil" pathLength={1000} d={circle(right(shoulderCentre), SHOULDER, 0)} />
        <path data-fade="" d={[...foilCentres, shoulderCentre].map((c) => mark(right(c))).join("") + mark({ x: 0, y: 0 }, 5)} />
        {CUSPS.map((deg) => {
          const p = right(polar(CUSP_R, deg));
          return <circle key={deg} data-fade="" cx={n(p.x)} cy={n(p.y)} r="1.7" className={styles.dot} />;
        })}
        <path data-draw="foil" pathLength={1000} d={circle(MOON, MOON.r, 270)} />
        <path data-draw="foil" pathLength={1000} d={circle({ x: 0, y: 97 }, 42.5, 0)} className={styles.fine} />
      </g>
      <g className={styles.degrees} data-fade="">
        <text x="172" y="-40">15°</text>
        <text x="133" y="-108">22.5°</text>
      </g>

      {/* the other half of the picture, in outline */}
      <g clipPath={`url(#${id}r)`} className={styles.hair}>
        <path data-draw="scene" pathLength={1000} d={PAVILION} />
        <path data-draw="scene" pathLength={1000} d={`M80 ${LAKE}H150M80 ${LAKE + 9}H128M20 ${LAKE + 17}H96M112 ${LAKE + 17}H150M34 ${LAKE + 27}H140M8 ${LAKE + 37}H72M90 ${LAKE + 37}H150`} />
      </g>

      {/* the finished half */}
      <g data-print="">
        <g clipPath={`url(#${id}l)`}>
          <Engraving />
          <g clipPath={`url(#${id}h)`} data-solid="">
            <path d={PAVILION} className={styles.ink} />
            <path d={CUTS} className={styles.cut} />
          </g>
        </g>
        {/* carved frame */}
        <g data-solid="">
          <path d={`${leftPath(FOOT, 9)}V${FOOT}Z${leftPath(FOOT, -6)}V${FOOT}Z`} fillRule="evenodd" className={styles.ink} />
          <path d={leftPath(FOOT, 5.5)} className={styles.cut} />
          <path d={leftPath(FOOT, -2.5)} className={styles.cut} />
          <path d={`M-168 ${FOOT}H0V${FOOT + 13}H-162V${FOOT + 8}H-168Z`} className={styles.ink} />
          <path d={`M-164 ${FOOT + 4}H0`} className={styles.cut} />
        </g>
      </g>

      {/* the outline, over everything */}
      <g className={styles.line}>
        <path data-draw="outline" pathLength={1000} d={leftPath(FOOT)} className={styles.thick} />
        <path data-draw="outline" pathLength={1000} d={rightPath(FOOT)} className={styles.thick} />
        <path data-draw="outline" pathLength={1000} d={rightPath(FOOT, -6)} />
        <path data-draw="outline" pathLength={1000} d={rightPath(FOOT, 9)} />
        <path data-draw="sill" pathLength={1000} d={`M0 ${FOOT}H168V${FOOT + 8}H162V${FOOT + 13}H0`} />
      </g>
    </svg>
  );
}
