import { useId, type Ref } from "react";
import { JHAROKHA } from "@/components/ui/arch-defs";
import { sections } from "@/data/site";
import { cx } from "@/lib/utils";
import type { SectionId } from "@/types";
import { BLOCKS, COURTS, GARDEN, LAKE, LAKE_PALACE, LAKE_PALACE_DOORS, MAP_H, MAP_W, PALACE, RIPPLES, ROUTE, STOPS, TOWERS, TREES, WALL } from "./city-map-data";
import styles from "./city-map.module.css";

interface Props {
  /** The stop to mark. Stops before it count as passed. */
  active: SectionId | null;
  arrowRef: Ref<SVGGElement>;
  doneRef: Ref<SVGPathElement>;
  /** Courtyards and doors, for when the map is large. */
  detail?: boolean;
  className?: string;
}

/** The plan of the city, seen through a jharokha. Decorative: the links that sit on it carry the names. */
export function CityMap({ active, arrowRef, doneRef, detail = false, className }: Props) {
  const clip = useId();
  const reached = sections.findIndex((s) => s.id === active);
  const arch = `scale(${MAP_W} ${MAP_H})`;
  return (
    <svg className={cx(styles.map, className)} viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <path d={JHAROKHA} transform={arch} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect className={styles.ground} width={MAP_W} height={MAP_H} />
        <path className={styles.lake} d={LAKE} />
        <path className={styles.ripples} d={RIPPLES} />
        <path className={styles.lakePalace} d={LAKE_PALACE} />
        <path className={styles.trees} d={TREES} />
        <path className={styles.blocks} d={BLOCKS} />
        <path className={styles.garden} d={GARDEN} />
        <path className={styles.palace} d={PALACE} />
        {detail && (
          <>
            <path className={styles.ground} d={COURTS} />
            <path className={styles.doors} d={LAKE_PALACE_DOORS} />
          </>
        )}
        <path className={styles.wall} d={WALL} />
        <path className={styles.towers} d={TOWERS} />
        <path className={styles.street} d={ROUTE} />
        <path className={styles.ahead} d={ROUTE} />
        <path ref={doneRef} className={styles.done} d={ROUTE} strokeDasharray="0 999" />
      </g>
      <path className={styles.frame} d={JHAROKHA} transform={arch} />
      {sections.map(({ id }, i) => (
        <circle key={id} className={styles.stop} data-state={i === reached ? "here" : i < reached ? "passed" : "ahead"} cx={STOPS[id][0]} cy={STOPS[id][1]} r={i === reached ? 7.5 : 4.4} />
      ))}
      <g ref={arrowRef} transform={`translate(${STOPS.top.join(" ")}) rotate(200)`}>
        <path className={styles.arrow} d="M0 -8.5L6 6.2L0 3.2L-6 6.2Z" />
      </g>
    </svg>
  );
}
