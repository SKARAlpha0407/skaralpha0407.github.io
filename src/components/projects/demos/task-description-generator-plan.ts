/**
 * What the app does with one request, worked out in advance as a list of
 * spans on a clock. All timings are invented round numbers for this example.
 */
export type Behaviour = "answers" | "slow" | "down";

export const TIME_LIMIT = 4;
export const WAITS = [1, 2, 4] as const;
/** Seconds the pretend model takes on each call. Past the limit it is cut off; `null` means the call is refused. */
const MODEL: Record<Behaviour, ReadonlyArray<number | null>> = {
  answers: [2],
  slow: [9, 9, 3],
  down: [null, null, null, null],
};
const REFUSED_AFTER = 0.5;
const LOCAL_TAKES = 0.5;
export const ATTEMPTS = WAITS.length + 1;
/** The clock is the same length for every run, so runs can be compared. */
export const CLOCK = 16;

export type SpanKind = "answered" | "cut-off" | "refused" | "wait" | "local";
export interface Span {
  kind: SpanKind;
  /** 0 to 3 for the attempts, 4 for the local generator. A wait belongs to the attempt before it. */
  lane: number;
  start: number;
  end: number;
}
export interface LogLine {
  at: number;
  text: string;
}
export interface Plan {
  spans: Span[];
  log: LogLine[];
  total: number;
  by: "model" | "local";
}

export const secs = (n: number): string => `${Number.isInteger(n) ? n : n.toFixed(1)} s`;

export function plan(behaviour: Behaviour): Plan {
  const spans: Span[] = [];
  const log: LogLine[] = [];
  let t = 0;
  for (let n = 0; n < ATTEMPTS; n++) {
    log.push({ at: t, text: n === 0 ? `Attempt 1 sent. Time limit ${secs(TIME_LIMIT)}.` : `Attempt ${n + 1} sent.` });
    const takes = MODEL[behaviour][n] ?? null;
    const start = t;
    if (takes !== null && takes <= TIME_LIMIT) {
      t += takes;
      spans.push({ kind: "answered", lane: n, start, end: t });
      log.push({ at: t, text: `The model answered in ${secs(takes)}.` });
      return { spans, log, total: t, by: "model" };
    }
    t += takes === null ? REFUSED_AFTER : TIME_LIMIT;
    spans.push({ kind: takes === null ? "refused" : "cut-off", lane: n, start, end: t });
    log.push({ at: t, text: takes === null ? "The call was refused." : "No answer in time. The call was cut off." });
    const wait = WAITS[n];
    if (wait !== undefined) {
      log.push({ at: t, text: `Waiting ${secs(wait)} before trying again.` });
      spans.push({ kind: "wait", lane: n, start: t, end: t + wait });
      t += wait;
    }
  }
  log.push({ at: t, text: "Out of retries. Handed to the local generator." });
  spans.push({ kind: "local", lane: ATTEMPTS, start: t, end: t + LOCAL_TAKES });
  t += LOCAL_TAKES;
  log.push({ at: t, text: "The local generator answered." });
  return { spans, log, total: t, by: "local" };
}
