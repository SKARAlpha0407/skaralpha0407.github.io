import { useId, type CSSProperties } from "react";
import { embeddingF1, embeddingLevels, kavoshLevels, kavoshNdcg } from "@/data/benchmarks";
import { cx } from "@/lib/utils";
import { n } from "./geometry";
import styles from "./plot.module.css";

interface Series {
  name: string;
  values: readonly number[];
}
interface PlotSpec {
  /** Size in the same units as the arch it stands in. */
  w: number;
  h: number;
  inset: number;
  levels: readonly number[];
  /** Values at the top and the foot of the drawing. */
  top: number;
  foot: number;
  /** The one that holds up, then the one that falls. */
  holds: Series;
  falls: Series;
  /** Where the names sit, in percent of the box. */
  names: { holds: CSSProperties; falls: CSSProperties };
  metric: string;
}

export const plots: Record<"embeddings-under-noise" | "kavosh", PlotSpec> = {
  "embeddings-under-noise": {
    w: 286,
    h: 176,
    inset: 34,
    levels: embeddingLevels,
    top: 0.94,
    foot: 0.66,
    holds: { name: "FastText", values: embeddingF1.oov.fasttext },
    falls: { name: "BERT", values: embeddingF1.oov.bert },
    names: { holds: { left: "10%", top: "36%" }, falls: { left: "10%", top: "-7%" } },
    metric: "F1 score, by share of unfamiliar words",
  },
  kavosh: {
    w: 390,
    h: 256,
    inset: 34,
    levels: kavoshLevels,
    top: 1.03,
    foot: 0.42,
    holds: { name: "Fused with BM25", values: kavoshNdcg.oov.hybrid },
    falls: { name: "Dense search alone", values: kavoshNdcg.oov.minilm },
    names: { holds: { right: "8.5%", top: "7%" }, falls: { left: "8.5%", top: "54%" } },
    metric: "nDCG@10, by share of unfamiliar query words",
  },
};

const two = (v: number) => v.toFixed(2);
const pct = (v: number, of: number) => `${n((v / of) * 100)}%`;

/** Measured points joined by straight lines. Nothing between them is claimed. */
export function Plot({ spec }: { spec: PlotSpec }) {
  const id = useId();
  const { w, h, inset, levels, top, foot, holds, falls } = spec;
  const last = levels[levels.length - 1]!;
  const x = (level: number) => inset + (level / last) * (w - inset * 2);
  const y = (v: number) => ((top - v) / (top - foot)) * h;
  const pts = (s: Series) => s.values.map((v, i) => [x(levels[i]!), y(v)] as const);
  const line = (s: Series) => `M${pts(s).map(([a, b]) => `${n(a)} ${n(b)}`).join("L")}`;

  // The ruled area is where the stronger one leads: from the start, or from where the lines cross.
  const H = pts(holds);
  const F = pts(falls);
  const lead = holds.values.findIndex((v, i) => v > falls.values[i]!);
  let start = `${n(H[lead]![0])} ${n(H[lead]![1])}`;
  if (lead > 0) {
    const [a, b, c, d] = [H[lead - 1]!, H[lead]!, F[lead - 1]!, F[lead]!];
    const t = (a[1] - c[1]) / (a[1] - c[1] + (d[1] - b[1]));
    start = `${n(a[0] + (b[0] - a[0]) * t)} ${n(a[1] + (b[1] - a[1]) * t)}`;
  }
  const area = `M${start}L${[...H.slice(lead), ...F.slice(lead).reverse()].map(([a, b]) => `${n(a)} ${n(b)}`).join("L")}Z`;
  const rules = Array.from({ length: Math.ceil(h / 5) }, (_, i) => `M0 ${i * 5 + 2}H${w}`).join("");

  const value = (s: Series, i: number, above: boolean) => (
    <span
      className={styles.value}
      data-plot="area"
      data-above={above}
      style={{ left: pct(x(levels[i]!), w), top: pct(y(s.values[i]!), h) }}
    >
      {two(s.values[i]!)}
    </span>
  );
  const end = levels.length - 1;
  const crossing = lead > 0;

  return (
    <figure className={styles.figure} style={{ "--ratio": `${w} / ${h}` } as CSSProperties}>
      <div className={styles.box} aria-hidden="true">
        <svg viewBox={`0 0 ${w} ${h}`} className={styles.svg} focusable="false">
          <clipPath id={id}>
            <path d={area} />
          </clipPath>
          <path d={rules} clipPath={`url(#${id})`} className={styles.rules} data-plot="area" />
          <path d={line(falls)} pathLength={1000} className={styles.falls} data-plot="line" />
          <path d={line(holds)} pathLength={1000} className={styles.holds} data-plot="line" />
          <g data-plot="area">
            {F.map(([a, b]) => (
              <circle key={a} cx={n(a)} cy={n(b)} r="4" className={styles.fallsDot} />
            ))}
            {H.map(([a, b]) => (
              <circle key={a} cx={n(a)} cy={n(b)} r="4.6" className={styles.holdsDot} />
            ))}
          </g>
          <path d={levels.map((l) => `M${n(x(l))} ${h}v-8`).join("")} className={styles.tick} />
        </svg>
        <span className={cx(styles.name, styles.chalk)} data-plot="area" style={spec.names.falls}>{falls.name}{crossing && ` ${two(falls.values[0]!)}`}</span>
        <span className={styles.name} data-plot="area" style={spec.names.holds}>{holds.name}{crossing && ` ${two(holds.values[0]!)}`}</span>
        {crossing ? null : value(holds, 0, true)}
        {crossing ? null : value(falls, 0, false)}
        {value(holds, end, true)}
        {value(falls, end, false)}
        {levels.map((l) => (
          <span key={l} className={styles.level} style={{ left: pct(x(l), w) }}>{l}%</span>
        ))}
      </div>
      <figcaption className={styles.caption}>
        {spec.metric}
        <span className="sr-only">
          . {levels.map((l, i) => `At ${l}%: ${holds.name} ${two(holds.values[i]!)}, ${falls.name} ${two(falls.values[i]!)}`).join(". ")}.
        </span>
      </figcaption>
    </figure>
  );
}

/** The third arch has axes and nothing on them, because nothing has been measured. */
export function EmptyPlot() {
  return (
    <div className={cx(styles.figure, styles.empty)} style={{ "--ratio": "580 / 240" } as CSSProperties}>
      <div className={styles.box}>
        <svg viewBox="0 0 580 240" className={styles.svg} aria-hidden="true" focusable="false">
          <path d="M44 8V240M44 48h-9M44 96h-9M44 144h-9M44 192h-9M44 240H580M142 240v9M240 240v9M338 240v9M436 240v9M534 240v9" className={styles.axes} />
        </svg>
        <p className={cx(styles.name, styles.none)}>No data yet</p>
      </div>
    </div>
  );
}
