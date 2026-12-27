"use client";
import { useDeferredValue, useEffect, useId, useMemo, useState, type CSSProperties } from "react";
import { cx } from "@/lib/utils";
import { CATALOGUE, EXAMPLES, PRICES, TASKS, type Price, type Task } from "./ai-tool-finder-catalogue";
import controls from "./ai-tool-finder-controls.module.css";
import { buildIndex, search, stem, tokenise, type Match, type Scored } from "./ai-tool-finder-search";
import styles from "./ai-tool-finder.module.css";

const INDEX = buildIndex(CATALOGUE.map((t) => `${t.name}. ${t.text}`));
const FIRST = 4;
const START_LINE = 0.12;
/** Each query word keeps one colour in every row. */
const INKS = ["coral", "marigold", "lake", "violet", "gulabi", "wall-light"] as const;
const vars = (v: Record<`--${string}`, string | number>): CSSProperties => v;
const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** The description, with every word that matched marked in that word's colour. */
function Marked({ text, colours }: { text: string; colours: ReadonlyMap<string, string> }) {
  return text.split(/([A-Za-z0-9]+)/).map((part, i) => {
    const colour = tokenise(part).length ? colours.get(stem(part.toLowerCase())) : undefined;
    return colour ? (
      <mark key={i} className="bg-transparent font-bold" style={{ color: colour }}>
        {part}
      </mark>
    ) : (
      part
    );
  });
}

function Result({ result, line, colours }: { result: Scored; line: number; colours: ReadonlyMap<string, string> }) {
  const tool = CATALOGUE[result.doc]!;
  const own = new Map(result.matches.map((m) => [m.term, colours.get(m.term)!]));
  return (
    <li className={cx(styles.row, "grid content-start gap-x-10 gap-y-3 overflow-clip border-t border-[var(--hairline)] py-5 @4xl/fig:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
      <div className="grid content-start gap-1">
        <h4 className="display text-2xl">
          <Marked text={tool.name} colours={own} />
        </h4>
        <p className="leading-snug text-cream-dim">
          <Marked text={tool.text} colours={own} />
        </p>
        <p className="hud text-mute">
          {tool.task}, {tool.price.toLowerCase()}
        </p>
      </div>
      <div className={cx(styles.scale, "w-[calc(100%-28px)] self-start")}>
        <div className="relative h-9" aria-hidden="true">
          <div className="absolute inset-x-0 top-1/2 h-px bg-ink-700" />
          <div className="absolute inset-0 flex gap-[2px]">
            {result.matches.map((m, i) => (
              <span
                key={m.term}
                className={cx(styles.segment, "block h-full shrink-0")}
                style={{ width: `calc(${m.weight * 100}% - 2px)`, background: colours.get(m.term), animationDelay: `${i * 70}ms` }}
              />
            ))}
            <span className="hud self-center pl-2 text-xl font-bold">{result.score.toFixed(3)}</span>
          </div>
        </div>
        <span className={cx(styles.at, styles.line, "-top-5 -bottom-24 hidden @4xl/fig:block")} style={vars({ "--v": line })} aria-hidden="true" />
        <p className="hud relative mt-2 flex flex-wrap gap-x-2.5">
          <span className="sr-only">Score {result.score.toFixed(3)}, made of </span>
          {result.matches.map((m: Match) => (
            <span key={m.term} className="bg-ink-900 pr-1.5" style={{ color: colours.get(m.term) }}>
              {m.word} {m.weight.toFixed(3)}
            </span>
          ))}
        </p>
      </div>
    </li>
  );
}

/** Interactive figure for this project. Self-contained, any width from 320px up. */
export default function AiToolFinderDemo() {
  const id = useId();
  const [query, setQuery] = useState<string>(EXAMPLES[0]);
  const [task, setTask] = useState<Task | "Any">("Any");
  const [price, setPrice] = useState<Price | "Any">("Any");
  const [line, setLine] = useState(START_LINE);
  const [all, setAll] = useState(false);
  const [spoken, setSpoken] = useState("");
  const asked = useDeferredValue(query);

  const { ranked, unknown } = useMemo(() => search(INDEX, asked), [asked]);
  const colours = useMemo(() => {
    const known = [...new Set(tokenise(asked).map((t) => t.term))].filter((t) => INDEX.idf.has(t));
    return new Map(known.map((t, i) => [t, `var(--color-${INKS[i % INKS.length]})`]));
  }, [asked]);

  const fitsFilters = ({ doc }: Scored) =>
    (task === "Any" || CATALOGUE[doc]!.task === task) && (price === "Any" || CATALOGUE[doc]!.price === price);
  const related = ranked.filter((r) => r.score > 0);
  const inScope = related.filter(fitsFilters);
  const results = inScope.filter((r) => r.score >= line);
  const below = inScope.length - results.length;
  const filteredOut = related.length - inScope.length;
  const shown = all ? results : results.slice(0, FIRST);
  const typed = tokenise(asked).length > 0;
  const best = inScope[0];

  const summary = !typed
    ? "Waiting for a search."
    : results.length === 0
      ? "0 tools fit."
      : `${plural(results.length, "tool fits", "tools fit")}. ${below > 0 ? `${below} scored below the line and ${below === 1 ? "was" : "were"} left out.` : ""}`;
  const announcement = results.length ? `${summary} Best match: ${CATALOGUE[results[0]!.doc]!.name}, ${results[0]!.score.toFixed(2)}.` : summary;
  // Spoken once the visitor pauses, not on every key.
  const [opening] = useState(announcement);
  useEffect(() => {
    // Nothing is announced until something changes.
    if (announcement === opening && spoken === "") return;
    const wait = setTimeout(() => setSpoken(announcement), 700);
    return () => clearTimeout(wait);
  }, [announcement, opening, spoken]);

  const clearFilters = () => {
    setTask("Any");
    setPrice("Any");
  };

  return (
    <figure className={cx(controls.figure, "@container/fig")} style={vars({ "--accent": "var(--color-coral)" })} aria-labelledby={`${id}title`}>
      <div className="grid gap-10 p-5 @lg/fig:p-8 @4xl/fig:gap-12 @4xl/fig:p-12">
        <figcaption className="grid gap-x-10 gap-y-3 @4xl/fig:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @4xl/fig:items-end">
          <h3 id={`${id}title`} className="display text-title">
            Describe a job and see why each tool matched
          </h3>
          <p className="max-w-[52ch] text-cream-dim">
            A small working illustration of the method, running in your browser. The 24 tools are made up. This is not the internship product or its catalogue.
          </p>
        </figcaption>

        <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-4">
          <label htmlFor={`${id}q`} className="hud text-xl">
            What do you need done?
          </label>
          <textarea
            id={`${id}q`}
            className={styles.field}
            rows={1}
            maxLength={120}
            value={query}
            placeholder="Describe the job"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            aria-describedby={`${id}unknown`}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            onChange={(e) => {
              setQuery(e.target.value.replace(/\n/g, " "));
              setAll(false);
            }}
          />
          <p id={`${id}unknown`} className="hud min-h-[2.5em] text-cream-dim @2xl/fig:min-h-[1.25em]">
            {unknown.length > 0 ? `Not in any description, so ignored: ${unknown.join(", ")}` : typed ? "Every word that counts appears in the catalogue." : "Common words such as “the” are ignored."}
          </p>
          <ul className="flex flex-wrap gap-2" aria-label="Example searches">
            {EXAMPLES.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  className={controls.quiet}
                  onClick={() => {
                    setQuery(example);
                    setAll(false);
                    clearFilters();
                  }}
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        </form>

        <div>
          <div className="grid gap-x-10 gap-y-8 pb-6 @4xl/fig:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl/fig:items-end">
            <div className="grid gap-5">
              <div className="grid gap-2">
                <label htmlFor={`${id}task`} className="hud">
                  Task
                </label>
                <div className="relative max-w-xs">
                  <select id={`${id}task`} className={controls.select} value={task} onChange={(e) => setTask(e.target.value as Task | "Any")}>
                    <option value="Any">Any task</option>
                    {TASKS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <svg viewBox="0 0 12 8" className="pointer-events-none absolute top-1/2 right-4 w-3 -translate-y-1/2" aria-hidden="true">
                    <path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.5" />
                  </svg>
                </div>
              </div>
              <fieldset className="grid gap-2">
                <legend className="hud mb-2">Price</legend>
                <div className="flex flex-wrap gap-1.5">
                  {(["Any", ...PRICES] as const).map((p) => (
                    <label key={p} className={controls.choice}>
                      <input type="radio" name={`${id}price`} checked={price === p} onChange={() => setPrice(p)} />
                      {p}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div>
              <label htmlFor={`${id}line`} className="hud flex items-baseline justify-between gap-4">
                <span>Relevance line. Drag it to be stricter</span>
                <span className="text-2xl font-bold">{line.toFixed(2)}</span>
              </label>
              {/* every tool that shares a word with the search, at its own score */}
              <div className={cx(styles.scale, "h-16")} aria-hidden="true">
                {inScope.map((r, i) => {
                  const crowd = inScope.slice(0, i).filter((o) => Math.abs(o.score - r.score) < 0.022).length;
                  return (
                    <span
                      key={r.doc}
                      className={cx(styles.at, styles.dot, "-ml-[6px] size-3 rounded-full")}
                      style={{ ...vars({ "--v": r.score }), bottom: 4 + crowd * 14, background: r.score >= line ? "var(--accent)" : "var(--color-mute)" }}
                    />
                  );
                })}
                <span className={cx(styles.at, styles.line, "top-3 -bottom-3")} style={vars({ "--v": line })} />
              </div>
              <input
                id={`${id}line`}
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={line}
                onChange={(e) => setLine(e.target.valueAsNumber)}
                className={controls.range}
                style={vars({ "--fill": "0%" })}
                aria-valuetext={`${line.toFixed(2)} of 1`}
              />
              <div className="hud mx-[14px] mt-1.5 flex justify-between text-mute" aria-hidden="true">
                <span>0, no shared words</span>
                <span>1, identical</span>
              </div>
            </div>
          </div>

          <p className="hud pb-4 text-xl">{summary}</p>
          <p className="sr-only" role="status">
            {spoken}
          </p>

          <div className={styles.list}>
            {shown.length > 0 ? (
              <ol className="border-b border-[var(--hairline)]">
                {shown.map((r) => (
                  <Result key={r.doc} result={r} line={line} colours={colours} />
                ))}
              </ol>
            ) : (
              <div className="grid justify-items-start gap-4 border-t border-[var(--hairline)] pt-10">
                <p className="display text-headline text-coral">{typed ? "Nothing here fits." : "Ask for something."}</p>
                <p className="max-w-[48ch] text-lead">
                  {!typed
                    ? "Describe a job in plain words, or pick one of the examples."
                    : best
                      ? `The closest is ${CATALOGUE[best.doc]!.name} at ${best.score.toFixed(2)}, below your line at ${line.toFixed(2)}. A weak match shown with confidence is worse than an empty list.`
                      : filteredOut > 0
                        ? `${plural(filteredOut, "tool shares", "tools share")} a word with your search, but not with these filters.`
                        : "None of those words appear in this catalogue, so every tool scores zero. An empty list is more honest than a weak guess."}
                </p>
                {typed && !best && filteredOut > 0 && (
                  <button type="button" className={controls.button} onClick={() => {
                      clearFilters();
                      // This button leaves with the filters, so focus moves to the first of them.
                      document.getElementById(`${id}task`)?.focus();
                    }}>
                    Clear the filters
                  </button>
                )}
              </div>
            )}
            {results.length > FIRST && (
              <button type="button" className={cx(controls.quiet, "mt-5")} aria-expanded={all} onClick={() => setAll(!all)}>
                {all ? `Show the first ${FIRST}` : `Show all ${results.length}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </figure>
  );
}
