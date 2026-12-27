"use client";
import { useId, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type PointerEvent } from "react";
import { noiseLabels, type NoiseKind } from "@/data/benchmarks";
import { cx } from "@/lib/utils";
import { damage, layOutSentence, SentenceWall, type SentenceSize, type WordDamage } from "./line-figure-wall";
import styles from "./line-figure.module.css";

export interface FigureSeries<K extends string> {
  id: K;
  name: string;
  /** A few words on what it is. */
  what: string;
  /** Fixed per entity, never by rank. */
  tone: "gold" | "rose" | "iris";
}

export interface Finding<K extends string> {
  headline: string;
  detail: string;
  /** Set when `winner` has overtaken `loser` at this level. */
  crossed?: { winner: K; loser: K; label: string };
}

interface Props<K extends string> {
  title: string;
  ground: "gulabi" | "marigold";
  sentence: {
    text: string;
    note: string;
    seed: number;
    words: WordDamage;
    size: SentenceSize;
  };
  metric: string;
  series: ReadonlyArray<FigureSeries<K>>;
  levels: readonly number[];
  scores: Record<NoiseKind, Record<K, number[]>>;
  axis: { from: number; to: number; ticks: number[] };
  start: { kind: NoiseKind; index: number };
  finding: (scores: Record<K, number[]>, index: number) => Finding<K>;
  caption: string;
}

const kinds: readonly NoiseKind[] = ["char", "dropout", "oov"];
const score = (v: number) => v.toFixed(4);
const pct = (v: number) => `${(v * 100).toFixed(3)}%`;

/** Push labels apart until none are closer than `gap`, moving each as little as possible. */
function spread(positions: number[], gap: number): number[] {
  const order = positions.map((_, i) => i).sort((a, b) => positions[a]! - positions[b]!);
  const out = [...positions];
  for (let pass = 0; pass < 12; pass++) {
    for (let k = 1; k < order.length; k++) {
      const a = order[k - 1]!;
      const b = order[k]!;
      const short = gap - (out[b]! - out[a]!);
      if (short > 0) {
        out[a]! -= short / 2;
        out[b]! += short / 2;
      }
    }
  }
  return out;
}

/** Damage a sentence, and read what the same damage did to three models. Only measured levels can be chosen. */
export function NoiseFigure<K extends string>({
  title, ground, sentence, metric, series, levels, scores, axis, start, finding, caption,
}: Props<K>) {
  const uid = useId();
  const [kind, setKind] = useState<NoiseKind>(start.kind);
  const [index, setIndex] = useState(start.index);
  const [hover, setHover] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const byPointer = useRef(false);

  const current = scores[kind];
  const level = levels[index]!;
  const max = levels[levels.length - 1]!;
  const x = (i: number) => levels[i]! / max;
  const y = (v: number) => (axis.to - v) / (axis.to - axis.from);

  const letters = useMemo(() => layOutSentence(sentence.text, sentence.seed), [sentence.text, sentence.seed]);
  const damaged = useMemo(() => damage(letters, sentence.words, kind, level), [letters, sentence.words, kind, level]);
  const found = finding(current, index);
  const describe = (k: NoiseKind) =>
    `${series.map((s) => `${s.name} ${score(scores[k][s.id][index]!)}`).join(", ")}. ${finding(scores[k], index).headline}.`;

  const digits = axis.to === 1 ? 1 : 2;
  const last = levels.length - 1;
  const ends = series.map((s) => y(current[s.id][last]!));
  const labels = spread(ends, 0.1);

  const nearest = (value: number) =>
    levels.reduce((best, l, i) => (Math.abs(l - value) < Math.abs(levels[best]! - value) ? i : best), 0);

  /* The native range moves in single steps. A drag snaps to the nearest measured
     level. A key press or a screen-reader swipe moves to the next one. */
  const onRange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (byPointer.current) setIndex(nearest(value));
    else if (value === 0) setIndex(0);
    else if (value === max) setIndex(last);
    else if (value !== level) setIndex((i) => Math.min(last, Math.max(0, i + (value > level ? 1 : -1))));
  };
  const plotIndex = (e: { clientX: number; currentTarget: HTMLElement }) => {
    const r = e.currentTarget.getBoundingClientRect();
    return nearest(((e.clientX - r.left) / r.width) * max);
  };
  const onPlotMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const i = plotIndex(e);
    if (e.buttons === 1) setIndex(i);
    setHover(i);
  };
  const line = (id: K) => current[id].map((v, i) => `${(x(i) * 100).toFixed(2)},${(y(v) * 100).toFixed(2)}`).join(" ");
  const crossed = found.crossed;
  const span = crossed && {
    top: y(current[crossed.winner][index]!),
    bottom: y(current[crossed.loser][index]!),
  };

  return (
    <figure className={cx(styles.figure, styles[ground])} aria-labelledby={`${uid}-title`}>
      <div className={styles.head}>
        <div className={styles.titleBlock}>
          <h3 id={`${uid}-title`} className={cx("display", styles.title)}>{title}</h3>
          <p className={styles.kindNote}>{noiseLabels[kind].example}.</p>
        </div>
        <fieldset className={styles.kinds}>
          <legend className="sr-only">Kind of damage</legend>
          {kinds.map((k) => (
            <label key={k} className={styles.kind}>
              <input
                type="radio"
                name={`${uid}-kind`}
                value={k}
                checked={k === kind}
                onChange={() => {
                  setKind(k);
                  setStatus(`${noiseLabels[k].label} at ${level} percent. ${describe(k)}`);
                }}
              />
              <span className={styles.kindRoof} aria-hidden="true" />
              <span className={styles.kindLabel}>{noiseLabels[k].label}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <SentenceWall damaged={damaged} note={sentence.note} size={sentence.size} />

      <div className={styles.board}>
        <div className={styles.chart}>
          <p className={styles.axisNote}>
            {metric}. The axis runs from {axis.from.toFixed(digits)} to {axis.to.toFixed(digits)}, not from zero.
          </p>
          <div className={styles.frame}>
            <div
              className={styles.plot}
              aria-hidden="true"
              onPointerMove={onPlotMove}
              onPointerLeave={() => setHover(null)}
              onClick={(e) => setIndex(plotIndex(e))}
            >
              {axis.ticks.map((t) => (
                <span key={t} className={styles.grid} style={{ top: pct(y(t)) }}>
                  <span className={styles.tick}>{t.toFixed(digits)}</span>
                </span>
              ))}
              {hover !== null && hover !== index && (
                <span className={cx(styles.carriage, styles.hovered)} style={{ "--x": x(hover) } as CSSProperties}>
                  <span className={styles.ghost} />
                  <span className={cx(styles.tip, x(hover) > 0.5 && styles.tipLeft)}>
                    <span className={styles.tipHead}>{levels[hover]}% noise</span>
                    {series.map((s) => (
                      <span key={s.id} className={cx(styles.tipRow, styles[s.tone])}>
                        <i className={styles.key} />
                        <b>{score(current[s.id][hover]!)}</b>
                        {s.name}
                      </span>
                    ))}
                  </span>
                </span>
              )}
              <span className={cx(styles.carriage, styles.moving)} style={{ "--x": x(index) } as CSSProperties}>
                <span className={styles.crosshair} />
              </span>
              {crossed && span && (
                <span
                  className={styles.crossing}
                  style={{ left: pct(x(index)), top: pct(span.top), height: pct(span.bottom - span.top) }}
                >
                  <span className={styles.crossingLabel}>{crossed.label}</span>
                </span>
              )}
              <div key={kind} className={styles.lines}>
                {[styles.linesAll, styles.linesReached].map((layer, n) => (
                  <svg
                    key={n}
                    className={layer}
                    style={{ "--x": x(index) } as CSSProperties}
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    focusable="false"
                  >
                    {series.map((s) => (
                      <polyline key={s.id} className={styles[s.tone]} points={line(s.id)} vectorEffect="non-scaling-stroke" />
                    ))}
                  </svg>
                ))}
                {series.map((s) =>
                  current[s.id].map((v, i) => (
                    <span
                      key={`${s.id}${i}`}
                      className={cx(styles.marker, styles[s.tone])}
                      data-on={i === index}
                      style={{ left: pct(x(i)), top: pct(y(v)) }}
                    />
                  )),
                )}
              </div>
              <svg className={styles.leaders} viewBox="0 0 10 100" preserveAspectRatio="none" focusable="false">
                {series.map((s, i) => (
                  <polyline
                    key={s.id}
                    points={`0,${ends[i]! * 100} 10,${labels[i]! * 100}`}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
              {series.map((s, i) => (
                <span key={s.id} className={styles.endLabel} style={{ top: pct(labels[i]!) }}>
                  {s.name}
                </span>
              ))}
            </div>

            <div className={styles.slider}>
              <input
                id={`${uid}-level`}
                type="range"
                min={0}
                max={max}
                step={1}
                value={level}
                aria-valuetext={`${level} percent. ${describe(kind)}`}
                onChange={onRange}
                onPointerDown={() => (byPointer.current = true)}
                onPointerUp={() => (byPointer.current = false)}
                onPointerCancel={() => (byPointer.current = false)}
                onKeyDown={() => (byPointer.current = false)}
              />
              {levels.map((l, i) => (
                <span key={l} className={styles.levelTick} data-on={i === index} style={{ left: pct(x(i)) }} aria-hidden="true">
                  {l}%
                </span>
              ))}
              <span className={cx(styles.carriage, styles.moving)} style={{ "--x": x(index) } as CSSProperties} aria-hidden="true">
                <span className={styles.thumb}>
                  <span className={styles.thumbShape} />
                  <span className={styles.thumbText}>{level}%</span>
                </span>
              </span>
            </div>
          </div>
          <label htmlFor={`${uid}-level`} className={styles.levelLabel}>
            Noise level. {levels.length} of the 7 measured levels are shown.
          </label>
        </div>

        <div className={styles.readout}>
          <dl className={styles.scores}>
            {series.map((s) => {
              const value = current[s.id][index]!;
              const clean = current[s.id][0]!;
              return (
                <div key={s.id} className={cx(styles.row, styles[s.tone])} data-ahead={crossed?.winner === s.id}>
                  <dt>
                    <i className={styles.key} aria-hidden="true" />
                    <span className={styles.name}>{s.name}</span>
                    <span className={styles.what}>{s.what}</span>
                  </dt>
                  <dd>
                    <span className={styles.value}>{score(value)}</span>
                    <span className={styles.lost}>{index === 0 ? "clean text" : `${score(clean - value)} lost`}</span>
                  </dd>
                  <dd className={styles.bar} aria-hidden="true">
                    <span className={styles.fill} style={{ transform: `translateX(${((value - 1) * 100).toFixed(2)}%)` }} />
                    <span className={styles.clean} style={{ left: pct(clean) }} />
                  </dd>
                </div>
              );
            })}
          </dl>
          <p className={styles.barNote}>Bars start at zero. The pale mark is the clean score.</p>
          <div className={styles.finding}>
            <p className={cx("display", styles.findingHead)}>{found.headline}</p>
            <p className={styles.findingDetail}>{found.detail}</p>
          </div>
        </div>
      </div>

      <figcaption className={styles.caption}>
        <p>{caption}</p>
        <details className={styles.table}>
          <summary>All the measured numbers</summary>
          <table>
            <caption className="sr-only">{metric} by kind of damage and noise level</caption>
            <thead>
              <tr>
                <th scope="col">Noise</th>
                {series.map((s) => (
                  <th key={s.id} scope="col">{s.name}</th>
                ))}
              </tr>
            </thead>
            {kinds.map((k) => (
              <tbody key={k}>
                <tr>
                  <th scope="rowgroup" colSpan={series.length + 1}>{noiseLabels[k].label}</th>
                </tr>
                {levels.map((l, i) => (
                  <tr key={l} data-on={k === kind && i === index}>
                    <th scope="row">{l}%</th>
                    {series.map((s) => (
                      <td key={s.id}>{score(scores[k][s.id][i]!)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </details>
      </figcaption>
      <p className="sr-only" role="status">{status}</p>
    </figure>
  );
}
