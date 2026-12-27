import { useId, type ComponentType } from "react";
import { n, type Pt } from "./geometry";
import { palmCrown } from "./palm";
import styles from "./vignettes.module.css";

const RAD = Math.PI / 180;
const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const arcAt = (c: Pt, r: number, a: number, b: number) =>
  `M${n(c.x + r * Math.cos(a * RAD))} ${n(c.y + r * Math.sin(a * RAD))}A${n(r)} ${n(r)} 0 ${Math.abs(b - a) > 180 ? 1 : 0} 1 ${n(c.x + r * Math.cos(b * RAD))} ${n(c.y + r * Math.sin(b * RAD))}`;

const palm = palmCrown(183, 162, 50);

/**
 * A wave from a mast, turned by a wall of 40 elements to reach a phone the palm hides.
 * Each square is as large as the delay that element needs, worked out from the drawing itself.
 */
function Surface() {
  const id = useId();
  const mast = { x: 40, y: 96 };
  const phone = { x: 398, y: 214 };
  const wall = { x: 236, y: 24 };
  const u = { x: 11.6, y: 3.1 };
  const v = { x: 0, y: 12.4 };
  const cells = range(40).map((i) => {
    const c = i % 8;
    const r = Math.floor(i / 8);
    const at = { x: wall.x + u.x * (c + 0.5), y: wall.y + u.y * (c + 0.5) + v.y * (r + 0.5) };
    const path = Math.hypot(at.x - mast.x, at.y - mast.y) + Math.hypot(at.x - phone.x, at.y - phone.y);
    const delay = (((path / 21) % 1) + 1) % 1;
    const s = 0.24 + 0.66 * delay;
    const p = (a: number, b: number) => `${n(at.x + u.x * a * s)} ${n(at.y + u.y * a * s + v.y * b * s)}`;
    return `M${p(-0.5, -0.5)}L${p(0.5, -0.5)}L${p(0.5, 0.5)}L${p(-0.5, 0.5)}Z`;
  });
  const c = (a: number, b: number) => ({ x: wall.x + u.x * a, y: wall.y + u.y * a + v.y * b });
  const corners = [c(0, 0), c(8, 0), c(8, 5), c(0, 5)];
  const poly = (ps: Pt[]) => `M${ps.map((p) => `${n(p.x)} ${n(p.y)}`).join("L")}Z`;
  return (
    <svg viewBox="0 12 440 240" className={styles.art} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}in`}><path d={poly([mast, corners[0]!, corners[3]!])} /></clipPath>
        <clipPath id={`${id}out`}><path d={poly([corners[0]!, corners[1]!, phone, corners[3]!])} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}in)`}>
        <path d={range(15).map((i) => arcAt(mast, 14 + i * 14, -80, 60)).join("")} className={styles.chalk} />
      </g>
      <g clipPath={`url(#${id}out)`}>
        <path d={range(16).map((i) => arcAt(phone, 10 + i * 14, 180, 300)).join("")} className={styles.chalk} />
      </g>
      <path d={`M${mast.x} ${mast.y}L${n(corners[0]!.x)} ${n(corners[0]!.y)}M${mast.x} ${mast.y}L${n(corners[3]!.x)} ${n(corners[3]!.y)}M${phone.x} ${phone.y}L${n(corners[1]!.x)} ${n(corners[1]!.y)}M${phone.x} ${phone.y}L${n(corners[3]!.x)} ${n(corners[3]!.y)}`} className={styles.chalk} />
      <path d={`M${mast.x} ${mast.y}L${phone.x} ${phone.y}`} className={styles.dashed} />

      <path d={poly(corners)} className={styles.paper} />
      <path d={cells.join("")} className={styles.solid} />
      <path d={poly(corners)} className={styles.ink} />
      <path d={`M${n(c(4, 5).x)} ${n(c(4, 5).y)}V248`} className={styles.thick} />

      <path d="M40 96V248M40 116L26 248M40 116L54 248M36.5 150H43.5M33 182H47M29.5 214H50.5M36.5 150L47 182M43.5 150L33 182M33 182L50.5 214M47 182L29.5 214M29.5 214L54 248M50.5 214L26 248" className={styles.ink} />
      <path d="M32 82H48V96H32ZM40 82V66" className={styles.solidLine} />

      <path d="M176 248C182 220 184 196 180 166L186 165C191 196 191 222 190 248Z" className={styles.solid} />
      <path d={palm.ribs} className={styles.solid} />
      <path d={palm.leaflets} className={styles.leaf} />
      <path d="M390 200H406V230H390Z" className={styles.solid} />
      <path d="M393 204H403V223H393Z" className={styles.paper} />
      {/* runs in from the edge of the page */}
      <path d="M-1400 248H436" className={styles.thick} />
    </svg>
  );
}

/** A campus from above: three access points, and the ground their signals share. */
function Campus() {
  const id = useId();
  const points = [{ x: 92, y: 88 }, { x: 214, y: 150 }, { x: 262, y: 58 }];
  const ground = "M18 34L150 14L332 30L340 170L236 214L60 200L14 128Z";
  return (
    <svg viewBox="0 0 352 226" className={styles.art} aria-hidden="true" focusable="false">
      <clipPath id={id}><path d={ground} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={points.flatMap((p) => range(10).map((i) => arcAt(p, 12 + i * 10, 0, 180) + arcAt(p, 12 + i * 10, 180, 360))).join("")} className={styles.chalk} />
        <path d="M56 56H132V72H74V118H56ZM184 134H246V120H262V168H184ZM228 40H300V78H282V58H228ZM112 150H150V178H112ZM168 34H200V62H168ZM300 118H322V150H300Z" className={styles.solid} />
      </g>
      <path d={ground} className={styles.ink} />
      {points.map((p) => (
        <g key={p.x}>
          <circle cx={p.x} cy={p.y} r="7" className={styles.sun} />
          <circle cx={p.x} cy={p.y} r="2.2" className={styles.solid} />
        </g>
      ))}
    </svg>
  );
}

/** Keyed by the name in the data. A work without a drawing is set as text alone. */
export const drawings: Partial<Record<string, ComponentType>> = {
  "Reflecting-surface beamforming": Surface,
  SanchaarGrid: Campus,
};
