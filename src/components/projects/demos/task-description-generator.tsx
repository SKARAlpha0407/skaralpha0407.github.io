"use client";
import { useId, useRef, useState, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { motionAllowed } from "@/lib/motion-preference";
import { cx } from "@/lib/utils";
import controls from "./ai-tool-finder-controls.module.css";
import { ATTEMPTS, CLOCK, plan, secs, TIME_LIMIT, WAITS, type Behaviour, type Plan, type SpanKind } from "./task-description-generator-plan";
import styles from "./task-description-generator.module.css";

const SPEED = 2.5;
const TASK = "Add a search box to the help page";
const CHOICES: ReadonlyArray<{ id: Behaviour; label: string; hint: string }> = [
  { id: "answers", label: "Answers", hint: "It replies in 2 seconds, inside the limit." },
  { id: "slow", label: "Is slow", hint: "It would take 9 seconds at first, then recovers by the third call." },
  { id: "down", label: "Is down", hint: "It refuses every call." },
];
const BREAKDOWN: Record<Plan["by"], { title: string; steps: string[] }> = {
  model: {
    title: "Written by the model",
    steps: [
      "List the help pages and choose which parts to search.",
      "Add a labelled search box to the page header.",
      "Show each match with its title and first line.",
      "Write the message for a search that finds nothing.",
      "Test it by keyboard and on a phone.",
    ],
  },
  local: {
    title: "Written by the local generator",
    steps: ["Write down what “done” means for this task.", "List the steps and who does each one.", "Do the work, then check it against step 1."],
  },
};
const OUTCOME: Record<SpanKind, string> = {
  answered: "Answered",
  "cut-off": "Cut off at the limit",
  refused: "Refused",
  wait: "",
  local: "Answered",
};

const pct = (s: number): string => `${(s / CLOCK) * 100}%`;
const vars = (v: Record<`--${string}`, string | number>): CSSProperties => v;

/** Interactive figure for this project. Self-contained, any width from 320px up. */
export default function TaskDescriptionGeneratorDemo() {
  const id = useId();
  const motion = useMotionAllowed();
  const [behaviour, setBehaviour] = useState<Behaviour>("down");
  /** Presses of the button. 0 means nothing has been sent for this choice yet. */
  const [run, setRun] = useState(0);
  /** Clock time of the last thing that happened in this run. */
  const [seen, setSeen] = useState(0);
  const chart = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);

  const { spans, log, total, by } = plan(behaviour);
  const now = run === 0 ? -1 : motion ? seen : total;
  const done = now >= total;
  const running = run > 0 && !done;

  useGSAP(
    () => {
      if (!running || !motion) return;
      const at = { t: 0 };
      const tl = gsap.timeline();
      tl.to(at, {
        t: total,
        duration: total / SPEED,
        ease: "none",
        onUpdate: () => {
          if (!motionAllowed()) return; // being reverted: React has already drawn the final state
          chart.current?.style.setProperty("--t", String((at.t / CLOCK) * 100));
          if (clock.current) clock.current.textContent = at.t.toFixed(1);
        },
      });
      new Set(log.map((l) => l.at)).forEach((t) => {
        if (t > 0) tl.call(() => setSeen(t), undefined, t / SPEED);
      });
      // motion switched off part-way: the run counts as finished, and stays finished
      return () => {
        if (!motionAllowed()) setSeen(total);
      };
    },
    // `running` is left out on purpose: finishing must not tear down and restart the run
    { dependencies: [run, motion], revertOnUpdate: true },
  );

  const send = () => {
    if (running) return;
    setSeen(0);
    setRun(run + 1);
  };
  const choose = (next: Behaviour) => {
    setBehaviour(next);
    setSeen(0);
    setRun(0);
  };

  const laneNote = (lane: number): string => {
    const span = spans.find((s) => s.lane === lane && s.kind !== "wait");
    if (!span) return done ? "Not needed" : "";
    if (now >= span.end) return OUTCOME[span.kind];
    return now >= span.start ? "Running" : "";
  };

  return (
    <figure className={cx(controls.figure, "@container/fig")} style={vars({ "--accent": "var(--color-violet)" })} aria-labelledby={`${id}title`}>
      <div className="grid gap-10 p-5 @lg/fig:p-8 @4xl/fig:gap-12 @4xl/fig:p-12">
        <figcaption className="grid gap-x-10 gap-y-3 @4xl/fig:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @4xl/fig:items-end">
          <h3 id={`${id}title`} className="display text-title">
            Break the model, then ask it for something
          </h3>
          <p className="max-w-[52ch] text-cream-dim">
            An illustration of the failure path, written for this page. The timings are round numbers I made up, not measurements, and nothing is sent anywhere.
          </p>
        </figcaption>

        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <fieldset className="grid gap-2">
            <legend className="hud mb-2 text-xl">Today the outside model</legend>
            <div className="flex flex-wrap gap-1.5">
              {CHOICES.map((c) => (
                <label key={c.id} className={controls.choice}>
                  <input type="radio" name={`${id}model`} checked={behaviour === c.id} onChange={() => choose(c.id)} />
                  {c.label}
                </label>
              ))}
            </div>
            <p className="min-h-[3.3em] max-w-[20rem] text-cream-dim @4xl/fig:min-h-[1.65em] @4xl/fig:max-w-none">{CHOICES.find((c) => c.id === behaviour)!.hint}</p>
          </fieldset>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-5 @4xl/fig:pb-9">
            <button type="button" className={cx(controls.button, "shrink-0")} aria-disabled={running} onClick={send}>
              Send a request
            </button>
            <p className="hud flex items-center gap-3" aria-hidden="true">
              <span ref={clock} className="min-w-[1.9em] text-5xl leading-none font-bold @xl/fig:text-right">
                {now < 0 || running ? "0.0" : total.toFixed(1)}
              </span>
              <span className="w-min text-cream-dim">seconds waited</span>
            </p>
          </div>
        </div>

        <div className="grid gap-x-12 gap-y-10 @xl/fig:grid-cols-[19rem_minmax(0,1fr)] @4xl/fig:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="grid content-start gap-6 @xl/fig:col-span-2 @4xl/fig:col-span-1">
            <div className={styles.stage} aria-hidden="true">
              <ol className={styles.names}>
                {Array.from({ length: ATTEMPTS + 1 }, (_, lane) => (
                  <li key={lane} className={cx(styles.name, "hud")}>
                    <span className="text-lg font-bold">{lane < ATTEMPTS ? `Attempt ${lane + 1}` : "Local generator"}</span>
                    <span className="text-cream-dim">{laneNote(lane)}</span>
                  </li>
                ))}
              </ol>
              <div ref={chart} className={styles.chart} style={vars({ "--t": done ? 100 : 0 })}>
                {[0, 4, 8, 12, 16].map((s) => (
                  <span key={s} className={cx(s === CLOCK ? styles.tickEnd : styles.tick, "hud")} style={vars({ "--s": pct(s) })}>
                    {s === CLOCK ? `${s} s` : s}
                  </span>
                ))}
                {spans.map((s) =>
                  s.kind === "wait" || s.kind === "local" ? null : <span key={s.lane} className={styles.slot} style={vars({ "--s": pct(s.start), "--w": pct(TIME_LIMIT), "--lane": s.lane })} />,
                )}
                <div className={styles.played}>
                  {spans.map((s) => (
                    <span key={`${s.lane}${s.kind}`} className="contents">
                      {s.lane > 0 && s.kind !== "wait" && <span className={styles.drop} style={vars({ "--s": pct(s.start), "--lane": s.lane })} />}
                      <span
                        className={cx(styles.span, s.kind === "wait" && styles.wait, s.kind === "local" && styles.local, (s.kind === "cut-off" || s.kind === "refused") && styles.broken)}
                        style={vars({ "--s": pct(s.start), "--w": pct(s.end - s.start), "--lane": s.lane })}
                      >
                        {(s.kind === "answered" || s.kind === "local") && done && <span className={styles.arrival} style={{ color: s.kind === "local" ? "var(--color-gulabi)" : "var(--color-violet)" }} />}
                      </span>
                    </span>
                  ))}
                </div>
                {running && <span className={styles.head} />}
              </div>
            </div>
            <ul className="hud flex flex-wrap gap-x-6 gap-y-2 text-cream-dim">
              <li className="flex items-center gap-2">
                <span className="h-4 w-6 bg-violet" aria-hidden="true" /> Call to the model
              </li>
              <li className="flex items-center gap-2">
                <span className="h-4 w-6 border-r-[3px] border-cream-dim bg-ink-700" aria-hidden="true" /> Time limit, {secs(TIME_LIMIT)}
              </li>
              <li className="flex items-center gap-2">
                <span className={cx(styles.wait, "h-4 w-8")} aria-hidden="true" /> Waits: {WAITS.map((w) => secs(w)).join(", ")}
              </li>
              <li className="flex items-center gap-2">
                <span className="h-4 w-6 bg-gulabi" aria-hidden="true" /> Local generator
              </li>
            </ul>
          </div>

          <div className={cx(styles.window, "clip-arch grid content-start gap-4", done ? "bg-marigold text-ink-950" : "bg-ink-800 text-cream-dim")}>
            <p className="font-semibold leading-snug">{TASK}</p>
            {done ? (
              <>
                <p className="display text-2xl">{BREAKDOWN[by].title}</p>
                <ol className="grid list-decimal gap-1.5 pl-5 leading-snug">
                  {BREAKDOWN[by].steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </>
            ) : (
              <p>{running ? "Working on it." : "The breakdown will appear here."}</p>
            )}
          </div>

          <div className="grid content-start gap-3 border-t border-[var(--hairline)] pt-6 @4xl/fig:col-span-2">
            <h4 className="hud text-xl">What happened, step by step</h4>
            <div role="log" aria-label="Steps of this request" className={styles.log} style={vars({ "--lines": log.length })}>
              {now < 0 ? (
                <p className="text-cream-dim">Nothing sent yet.</p>
              ) : (
                <ol>
                  {log
                    .filter((l) => l.at <= now)
                    .map((l) => (
                      <li key={`${l.at}${l.text}`} className="grid break-inside-avoid grid-cols-[3.75rem_1fr] leading-[1.65]">
                        <span className="hud self-center text-violet">{l.at.toFixed(1)} s</span>
                        <span>{l.text}</span>
                      </li>
                    ))}
                </ol>
              )}
            </div>
          </div>
        </div>
        <p className="text-cream-dim">
          Playback runs at {SPEED} times real speed. The breakdowns are sample text I wrote.
        </p>
      </div>
    </figure>
  );
}
