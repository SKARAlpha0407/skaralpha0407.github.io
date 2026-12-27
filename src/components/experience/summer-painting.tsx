"use client";
import { useId } from "react";
import { cx } from "@/lib/utils";
import { box, dot } from "./draw";
import { painting, gate, type HouseArt, type LeafTree } from "./painting-paths";
import { GATES, SHEET, VIEW_BOX } from "./route";
import styles from "./painting.module.css";

const { width: W, height: H, border: B } = SHEET;
const gates = GATES.map((g) => gate(g.x, g.base));

const Houses = ({ art, tone }: { art: HouseArt; tone: string | undefined }) => (
  <g className={tone}>
    <path d={art.body} className={styles.body} />
    <path d={art.shade} className={styles.shade} />
    <path d={art.trim} className={styles.trim} />
    <path d={art.holes} className={styles.holes} />
  </g>
);
const Tree = ({ art }: { art: LeafTree }) => (
  <>
    <path d={art.trunk} fill="var(--color-ink-900)" />
    <path d={art.dark} fill="var(--leaf-0)" />
    <path d={art.light} fill="var(--leaf-1)" />
    <path d={art.leaves} className={styles.dots} stroke="var(--leaf-2)" strokeWidth="3.4" />
  </>
);

/** Everything behind the route. Static: nothing in here moves. */
export function PaintingBackdrop({ className }: { className?: string }) {
  const id = useId();
  const ref = (k: string) => `${id}${k}`;
  const url = (k: string) => `url(#${id}${k})`;
  const { may, june, july, august, frame } = painting;
  const border = Array.from({ length: 26 }, (_, i) => dot(-B / 2, 20 + i * 84) + dot(W + B / 2, 20 + i * 84)).join("") + Array.from({ length: 10 }, (_, i) => dot(4 + i * 88, -B / 2) + dot(4 + i * 88, H + B / 2)).join("");

  return (
    <svg viewBox={VIEW_BOX} className={cx(styles.art, className)} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={ref("may")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--color-coral)" />
          <stop offset=".45" stopColor="var(--color-marigold)" />
          <stop offset="1" stopColor="var(--hot)" />
        </linearGradient>
        <linearGradient id={ref("plain")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--dry-0)" />
          <stop offset="1" stopColor="var(--color-wall)" />
        </linearGradient>
        <linearGradient id={ref("haze")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--color-wall)" />
          <stop offset=".22" stopColor="var(--color-coral)" />
          <stop offset="1" stopColor="var(--dust-1)" />
        </linearGradient>
        <linearGradient id={ref("floor")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--dust-1)" />
          <stop offset="1" stopColor="var(--dust-2)" />
        </linearGradient>
        <linearGradient id={ref("storm")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--cloud-3)" />
          <stop offset=".55" stopColor="var(--storm-1)" />
          <stop offset="1" stopColor="var(--storm-2)" />
        </linearGradient>
        <linearGradient id={ref("lake")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--lake-0)" />
          <stop offset="1" stopColor="var(--lake-1)" />
        </linearGradient>
        <pattern id={ref("waves")} width="46" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 11q11.5 -9 23 0t23 0M-23 22q11.5 -9 23 0t23 0t23 0M-23 0q11.5 -9 23 0t23 0t23 0" fill="none" stroke="var(--lake-2)" strokeWidth="1.8" />
        </pattern>
        <clipPath id={ref("sheet")}>
          <path d={box(0, 0, W, H)} />
        </clipPath>
        <clipPath id={ref("lakeclip")}>
          <path d={august.lake} />
        </clipPath>
      </defs>

      {/* red border, as on the painted pages of the old albums */}
      <path d={box(-B, -B, W + B * 2, H + B * 2)} fill="var(--color-wall-deep)" />
      <path d={box(-B + 7, -B + 7, W + B * 2 - 14, H + B * 2 - 14)} fill="none" stroke="var(--color-marigold)" strokeWidth="1.5" />
      <path d={border} className={styles.dots} stroke="var(--color-marigold)" strokeWidth="6" />

      <g clipPath={url("sheet")}>
        {/* May: nothing but sun */}
        <path d={box(0, 0, W, 460)} fill={url("may")} />
        <path d={may.rays.straight} fill="var(--color-wall-deep)" />
        <path d={may.rays.wavy} fill="var(--color-cream)" />
        <circle cx={may.sun.x} cy={may.sun.y} r={may.sun.r + 7} fill="var(--color-wall-deep)" />
        <circle cx={may.sun.x} cy={may.sun.y} r={may.sun.r} fill="var(--color-cream)" />
        <circle cx={may.sun.x} cy={may.sun.y} r={may.sun.r - 9} fill="none" stroke="var(--color-coral)" strokeWidth="2.5" />
        <path d={may.rosette} fill="var(--color-marigold)" />
        <circle cx={may.sun.x} cy={may.sun.y} r="15" fill="var(--color-wall-deep)" />
        <path d={may.farHill} fill="var(--hill-0)" />
        <path d={may.rampart} fill="var(--hill-1)" />
        <path d={may.nearHill} fill="var(--color-wall)" />
        <path d={may.plain} fill={url("plain")} />
        <path d={may.cracks} className={styles.line} stroke="var(--dry-1)" strokeWidth="1.8" />
        {may.trees.map((t, i) => (
          <g key={i} className={styles.line} stroke="var(--color-ink-800)">
            <path d={t[0]} strokeWidth="5" />
            <path d={t[1]} strokeWidth="3" />
            <path d={t[2]} strokeWidth="1.4" />
          </g>
        ))}
        <path d={gates[0]?.shadow} className={styles.cast} />

        {/* June: the dust wind */}
        <path d={june.haze} fill={url("haze")} />
        <path d={june.dust.slice(0, 2).join("")} className={styles.gustWide} />
        <path d={june.dust.slice(0, 2).join("")} className={styles.gustThin} />
        <path d={june.floor} fill={url("floor")} />
        <Houses art={june.left} tone={styles.dry} />
        <Houses art={june.right} tone={styles.dry} />
        {june.palms.map((p, i) => (
          <g key={i}>
            <path d={p.trunk} fill="var(--color-ink-800)" />
            <path d={p.crown} fill="var(--color-ink-800)" />
          </g>
        ))}
        <path d={gates[1]?.shadow} className={styles.cast} />
        <path d={june.dust.slice(2).join("")} className={styles.gustWide} />
        <path d={june.dust.slice(2).join("")} className={styles.gustThin} />

        {/* July: the monsoon breaks */}
        {july.flock.map(([x, y, s, r]) => (
          <path key={x} d={july.egret} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="var(--color-cream)" />
        ))}
        {july.clouds.map((c, i) => (
          <g key={i}>
            <path d={c.puffs} fill={`var(--cloud-${c.tone})`} />
            <path d={c.rims} className={styles.rim} stroke={`var(--rim-${c.tone})`} />
            <path d={c.edges} className={styles.edge} stroke={`var(--rim-${c.tone})`} />
          </g>
        ))}
        <path d={box(0, 1338, W, 330)} fill={url("storm")} />
        <path d={july.bolt} fill="var(--color-marigold)" />
        <Houses art={july.town} tone={styles.wet} />
        <g transform="translate(136 1569) scale(1.12)">
          <path d={july.peacock.train} className={styles.line} stroke="var(--leaf-1)" strokeWidth="4.5" />
          <path d={july.peacock.eyes} className={styles.dots} stroke="var(--color-marigold)" strokeWidth="9" />
          <path d={july.peacock.eyes} className={styles.dots} stroke="var(--color-ink-800)" strokeWidth="4" />
          <path d={july.peacock.legs + july.peacock.crest} className={styles.line} stroke="var(--color-lake)" strokeWidth="2" />
          <path d={july.peacock.plumes} className={styles.dots} stroke="var(--color-marigold)" strokeWidth="5" />
          <path d={july.peacock.body} fill="var(--color-lake)" />
        </g>
        <path d={gates[2]?.shadow} className={styles.cast} />
        <path d={july.rain} className={styles.rain} />

        {/* August: everything grows, the lake is full */}
        <path d={august.hill} fill="var(--grass-0)" />
        {august.far.map((t, i) => <Tree key={i} art={t} />)}
        <path d={august.lawn} fill="var(--grass-1)" />
        <path d={august.cypresses} fill="var(--leaf-0)" />
        <path d={gates[3]?.shadow} className={styles.cast} />
        {august.near.map((t, i) => <Tree key={i} art={t} />)}
        <path d={august.lake} fill={url("lake")} />
        <g clipPath={url("lakeclip")}>
          <rect y="1860" width={W} height={H - 1860} fill={url("waves")} />
        </g>
        <path d={august.bank} className={styles.line} stroke="var(--color-cream)" strokeWidth="3" />
        {august.lotuses.map((l, i) => (
          <g key={i}>
            <path d={l.leaf} fill="var(--leaf-1)" />
            <path d={l.petals} fill="var(--color-gulabi)" stroke="var(--color-cream)" strokeWidth="1.2" />
          </g>
        ))}
        <path d={august.ghat} fill="var(--color-wall)" stroke="var(--color-wall-deep)" strokeWidth="2" />
        <path d={august.lakeHouse.inside} fill="var(--color-ink-800)" />
        <path d={august.rain} className={styles.rain} />

        {gates.map((g, i) => <path key={i} d={g.inside} fill="var(--color-ink-900)" />)}
        <path d={frame.spandrel} fill="var(--color-ink-800)" fillRule="evenodd" />
        <path d={frame.archLine} className={styles.line} stroke="var(--color-marigold)" strokeWidth="4" />
        <path d={frame.flowers} fill="var(--color-gulabi)" />
        <path d={frame.hearts} className={styles.dots} stroke="var(--color-marigold)" strokeWidth="11" />
        <path d={frame.seeds} className={styles.dots} stroke="var(--color-marigold)" strokeWidth="5" />
      </g>
      <path d={box(-1.5, -1.5, W + 3, H + 3)} fill="none" stroke="var(--color-ink-900)" strokeWidth="3" />
      <path d={box(-5, -5, W + 10, H + 10)} fill="none" stroke="var(--color-cream)" strokeWidth="4" />
    </svg>
  );
}

/** The gates and the lake house, in front of the route, so the light passes through their doors. */
export function PaintingGates({ className }: { className?: string }) {
  const { lakeHouse } = painting.august;
  return (
    <svg viewBox={VIEW_BOX} className={className} aria-hidden="true" focusable="false">
      {gates.map((g, i) => (
        <g key={i}>
          <path d={g.block} fill="var(--color-wall-deep)" fillRule="evenodd" />
          <path d={g.towers} fill="var(--color-wall-deep)" />
          <path d={g.shade} fill="var(--color-ink-900)" fillOpacity="0.28" />
          <path d={g.roofs} fill="var(--color-gulabi)" />
          <path d={g.inside} fill="none" stroke="var(--color-cream)" strokeWidth="3" />
          <path d={g.trim} fill="var(--color-cream)" />
          <path d={g.lit} fill="var(--color-ink-900)" />
          <path d={g.lit} fill="var(--color-marigold)" data-lit />
        </g>
      ))}
      <path d={lakeHouse.frame} fill="var(--color-wall-deep)" />
      <path d={lakeHouse.roof} fill="var(--color-gulabi)" />
    </svg>
  );
}
