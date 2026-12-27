"use client";
import { useEffect, useId, useState, type CSSProperties } from "react";
import { cx } from "@/lib/utils";
import controls from "./ai-tool-finder-controls.module.css";
import { chunk, cutSentences, DRAFT, textOf, UNSURE, WORDS, type DraftLine } from "./video-to-sow-transcript";
import styles from "./video-to-sow.module.css";

const TOTAL = WORDS.length;
const CONTEXT = 9;
const vars = (v: Record<`--${string}`, string | number>): CSSProperties => v;
const share = (words: number): string => `${((words / TOTAL) * 100).toFixed(3)}%`;
const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** The transcript drawn as its own sound: one bar per word, as tall as the word is long. */
const bars = (want: (i: number) => boolean): string =>
  WORDS.map((word, i) => {
    if (!want(i)) return "";
    const h = Math.min(50, 7 + word.length * 5);
    return `M${i + 0.16} ${50 - h}h.68v${2 * h}h-.68Z`;
  }).join("");
const SURE_BARS = bars((i) => !UNSURE.has(i));
const UNSURE_BARS = bars((i) => UNSURE.has(i));

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="hud flex items-baseline justify-between gap-4 text-xl">
        <span>{label}</span>
        <span className="font-bold">{value} words</span>
      </label>
      <input
        id={id}
        type="range"
        className={controls.range}
        style={vars({ "--fill": `${((value - min) / (max - min)) * 100}%` })}
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={`${value} words`}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
    </div>
  );
}

function Figure({ value, children }: { value: number; children: string }) {
  return (
    <div className="flex items-center gap-3">
      <dt className="hud order-2 max-w-[11rem] text-cream-dim">{children}</dt>
      <dd className="hud order-1 text-6xl leading-none font-bold">{value}</dd>
    </div>
  );
}

type Status = "open" | "accepted" | "corrected";

function Entry({ line, onSettled }: { line: DraftLine; onSettled: (id: string, open: boolean) => void }) {
  const id = useId();
  const [text, setText] = useState(line.text);
  const [status, setStatus] = useState<Status>(line.doubt ? "open" : "accepted");
  const open = status === "open";
  const changed = text.trim() !== line.text;

  const settle = () => {
    const next: Status = open ? (changed ? "corrected" : "accepted") : "open";
    setStatus(next);
    onSettled(line.id, next === "open");
  };

  return (
    <li className={cx("grid gap-x-6 gap-y-2 px-3 py-3 @3xl/fig:grid-cols-[6.5rem_minmax(0,1fr)_15rem] @3xl/fig:items-start", open && styles.doubtful)}>
      <label htmlFor={id} className="hud text-lg font-bold @3xl/fig:pt-3">
        {line.label}
      </label>
      <div>
        <textarea id={id} className={styles.entry} rows={2} maxLength={240} value={text} onChange={(e) => setText(e.target.value)} aria-describedby={line.doubt ? `${id}d` : undefined} />
        {line.doubt && (
          <p id={`${id}d`} className="px-3 pt-2 font-semibold">
            {open ? `Low confidence. ${line.doubt}` : status === "corrected" ? "Corrected by you." : "Accepted by you."}
          </p>
        )}
      </div>
      {line.doubt && (
        <button type="button" className={cx(controls.quiet, styles.check, "justify-self-start @3xl/fig:mt-1")} onClick={settle} disabled={open && !text.trim()}>
          {open ? (changed ? "Save the correction" : "Accept as heard") : "Check it again"}
          <span className="sr-only">: {line.label}</span>
        </button>
      )}
    </li>
  );
}

/** Interactive figure for this project. Self-contained, any width from 320px up. */
export default function VideoToSowDemo() {
  const id = useId();
  const [size, setSize] = useState(60);
  const [overlap, setOverlap] = useState(5);
  const [picked, setPicked] = useState(0);
  const [unchecked, setUnchecked] = useState<ReadonlySet<string>>(() => new Set(DRAFT.filter((d) => d.doubt).map((d) => d.id)));
  const [spoken, setSpoken] = useState("");

  const chunks = chunk(TOTAL, size, overlap);
  const seams = chunks.slice(1).map((next, i) => ({ start: next.start, end: chunks[i]!.end }));
  const cut = cutSentences(chunks);
  const calls = chunks.length + 1;
  const readTwice = seams.reduce((sum, s) => sum + s.end - s.start, 0);

  const at = Math.min(picked, seams.length - 1);
  const seam = seams[at]!;
  const cutHere = cut.find((s) => s.start < seam.end && s.end > seam.start);

  const summary = `${calls} model calls. ${plural(cut.length, "sentence", "sentences")} cut in half. ${readTwice} words read twice.`;
  const [opening] = useState(summary);
  useEffect(() => {
    // Nothing is announced until something changes.
    if (summary === opening && spoken === "") return;
    const wait = setTimeout(() => setSpoken(summary), 700);
    return () => clearTimeout(wait);
  }, [summary, opening, spoken]);

  const [moved, setMoved] = useState(false);
  const verdict = cutHere
    ? `Cut: no chunk holds all of “${textOf(cutHere)}”`
    : seam.end > seam.start
      ? "Both chunks read the marked words, so no sentence is lost here."
      : "The cut happens to fall between two sentences here.";
  const goTo = (n: number) => {
    setPicked(n % seams.length);
    setMoved(true);
  };

  const settled = (line: string, open: boolean) =>
    setUnchecked((before) => {
      const next = new Set(before);
      if (open) next.add(line);
      else next.delete(line);
      return next;
    });

  return (
    <figure className={cx(controls.figure, "@container/fig")} style={vars({ "--accent": "var(--color-lake)" })} aria-labelledby={`${id}title`}>
      <div className="grid gap-10 p-5 pb-0 @lg/fig:p-8 @lg/fig:pb-0 @4xl/fig:gap-12 @4xl/fig:p-12 @4xl/fig:pb-0">
        <figcaption className="grid gap-x-10 gap-y-3 @4xl/fig:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @4xl/fig:items-end">
          <h3 id={`${id}title`} className="display text-title">
            Cut a long meeting up without losing a sentence
          </h3>
          <p className="max-w-[52ch] text-cream-dim">
            An illustration written for this page. The meeting is made up, about an imaginary shop. It is not the internship product and holds no client data.
          </p>
        </figcaption>

        <div className="grid gap-x-16 gap-y-8 @4xl/fig:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl/fig:items-center">
          <div className="grid gap-4">
            <Slider label="Chunk size" value={size} min={40} max={120} step={10} onChange={setSize} />
            <Slider label="Overlap" value={overlap} min={0} max={20} step={5} onChange={setOverlap} />
          </div>
          <dl className="grid gap-5 @lg/fig:grid-cols-3">
            <Figure value={calls}>{`model calls: ${chunks.length} chunks, then 1 to merge them`}</Figure>
            <Figure value={cut.length}>{`${cut.length === 1 ? "sentence" : "sentences"} that no chunk holds whole`}</Figure>
            <Figure value={readTwice}>words read twice because of the overlap</Figure>
          </dl>
          <p className="sr-only" role="status">
            {spoken}
          </p>
        </div>

        <div className="grid gap-8">
          <ul className="hud -mb-2 flex flex-wrap gap-x-6 gap-y-2 text-cream-dim">
            <li className="flex items-center gap-2">
              <span className="h-4 w-1 bg-cream" aria-hidden="true" /> One bar for each of {TOTAL} words
            </li>
            <li className="flex items-center gap-2">
              <span className="h-4 w-1 bg-gulabi" aria-hidden="true" /> The speech model was unsure
            </li>
            <li className="flex items-center gap-2">
              <span className="h-4 w-5 bg-lake" aria-hidden="true" /> Chunk
            </li>
            <li className="flex items-center gap-2">
              <span className={cx("h-4", overlap > 0 ? "w-5 bg-marigold" : "w-1 bg-violet")} aria-hidden="true" /> {overlap > 0 ? "Overlap" : "Cut"}
            </li>
          </ul>
          <div className={styles.strip} aria-hidden="true">
            <svg className={styles.wave} viewBox={`0 0 ${TOTAL} 100`} preserveAspectRatio="none" focusable="false">
              <path d={SURE_BARS} fill="var(--color-cream)" />
              <path d={UNSURE_BARS} fill="var(--color-gulabi)" />
            </svg>
            {seams.map((s, i) =>
              overlap > 0 ? (
                <span key={i} className={cx(styles.piece, i === at ? styles.sharedOn : styles.shared)} style={vars({ "--s": share(s.start), "--w": share(s.end - s.start) })} />
              ) : (
                <span key={i} className={cx(styles.piece, styles.cut)} style={vars({ "--s": share(s.start) })} />
              ),
            )}
            {chunks.map((c, i) => (
              <span key={i} className={cx(styles.piece, styles.chunk, "hud flex items-center justify-center text-xl font-bold")} style={vars({ "--s": share(c.start), "--w": share(c.end - c.start), "--lane": i % 2 })}>
                {i > 0 && <span className={styles.both} style={{ left: 0, width: `${(overlap / (c.end - c.start)) * 100}%` }} />}
                {i < chunks.length - 1 && <span className={styles.both} style={{ right: 0, width: `${(overlap / (c.end - c.start)) * 100}%` }} />}
                <span className="relative">{i + 1}</span>
              </span>
            ))}
            <span className={cx(styles.piece, styles.pointer)} style={vars({ "--s": share((seam.start + seam.end) / 2) })} />
          </div>

          <div className="grid gap-x-16 gap-y-4 @4xl/fig:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div className="grid content-start justify-items-start gap-3">
              <h4 className="hud text-xl">
                Where chunk {at + 1} meets chunk {at + 2}
              </h4>
              <div className="flex gap-1.5">
                <button type="button" className={controls.quiet} onClick={() => goTo(at + seams.length - 1)}>
                  Previous seam
                </button>
                <button type="button" className={controls.quiet} onClick={() => goTo(at + 1)}>
                  Next seam
                </button>
              </div>
            </div>
            <div className={cx(styles.seam, "grid content-start gap-3")}>
              <p className="text-lead leading-relaxed text-cream-dim">
                {seam.start - CONTEXT > 0 && "… "}
                {textOf({ start: seam.start - CONTEXT, end: seam.start })}{" "}
                {seam.end > seam.start ? (
                  <mark className="bg-marigold box-decoration-clone px-1.5 py-0.5 text-ink-950">{textOf(seam)}</mark>
                ) : (
                  <span className="mx-1 inline-block h-[1.2em] w-[4px] bg-violet align-text-bottom" role="img" aria-label="(cut here)" />
                )}{" "}
                {textOf({ start: seam.end, end: seam.end + CONTEXT })}
                {seam.end + CONTEXT < TOTAL && " …"}
              </p>
              <p className="hud">{verdict}</p>
              <p className="sr-only" role="status">
                {moved && `Chunk ${at + 1} meets chunk ${at + 2}. ${verdict}`}
              </p>
            </div>
          </div>
        </div>

        <div className={cx(styles.under, "-mr-5 mt-4 @lg/fig:-mr-8 @4xl/fig:-mr-12 @4xl/fig:ml-[16%]")}>
          <section className={cx(styles.sheet, "on-wall px-2 pt-8 pb-10 @lg/fig:px-6 @4xl/fig:px-10 @4xl/fig:pt-12 @4xl/fig:pb-14")} aria-labelledby={`${id}draft`}>
            <div className="mb-6 grid gap-2 px-3">
              <h4 id={`${id}draft`} className="display text-title">
                Scope of work, first draft
              </h4>
              <p className="hud text-xl" role="status">
                {unchecked.size > 0 ? `${plural(unchecked.size, "part needs", "parts need")} a person to check.` : "Everything has been checked."}
              </p>
            </div>
            <ul className="grid gap-1">
              {DRAFT.map((line) => (
                <Entry key={line.id} line={line} onSettled={settled} />
              ))}
            </ul>
            <p className="px-3 pt-6">Every line can be edited. Nothing you type leaves this page.</p>
          </section>
        </div>
      </div>
    </figure>
  );
}
