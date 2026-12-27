"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import type { NoiseKind } from "@/data/benchmarks";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import styles from "./line-figure.module.css";

/** The order words are hit in, with the made-up word that replaces each one (same number of letters). */
export type WordDamage = ReadonlyArray<{ word: number; token: string }>;

/** Type size as a share of the figure's width, set so the lines fill the wall. */
export interface SentenceSize {
  narrow: string;
  mid: string;
  wide: string;
}

interface Letter {
  original: string;
  /** Position in the seeded order in which letters are changed. Punctuation is never changed. */
  rank: number;
  typo: string;
}

/** Advance widths of the display face, in hundredths of an em. A typo must fit the window of the letter it replaces. */
const widths: Readonly<Record<string, number>> = {
  a: 55, b: 56, c: 50, d: 59, e: 52, f: 43, g: 55, h: 65, i: 32, j: 33, k: 62, l: 32, m: 96,
  n: 65, o: 56, p: 58, q: 58, r: 48, s: 48, t: 36, u: 62, v: 54, w: 83, x: 58, y: 56, z: 50,
};
const fits = (letter: string): string[] => {
  const own = widths[letter] ?? 0;
  const within = (slack: number) => Object.keys(widths).filter((c) => c !== letter && widths[c]! <= own + 1 && widths[c]! >= own - slack);
  const close = within(14);
  return close.length ? close : within(21);
};

function mulberry(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function layOutSentence(sentence: string, seed: number): Letter[][] {
  const random = mulberry(seed);
  const words = sentence.split(" ").map((text) =>
    [...text].map((original): Letter => {
      const isLetter = /[a-z]/i.test(original);
      const pool = isLetter ? fits(original.toLowerCase()) : [];
      const typo = pool[Math.floor(random() * pool.length)] ?? "";
      return { original, rank: isLetter ? 0 : -1, typo };
    }),
  );
  const letters = words.flat().filter((l) => l.rank === 0);
  const order = letters.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  order.forEach((letter, rank) => (letters[letter]!.rank = rank));
  return words;
}

interface DamagedWord {
  letters: Array<{ original: string; hit: boolean; lit: string }>;
  /** Letters in the word, without punctuation. */
  size: number;
  /** Set when the whole word is gone. The token is empty for a missing word. */
  hit: boolean;
  token: string;
}

interface Damaged {
  words: DamagedWord[];
  /** What the sentence now says, for screen readers. */
  text: string;
  tally: string;
}

export function damage(words: Letter[][], order: WordDamage, kind: NoiseKind, level: number): Damaged {
  const total = words.flat().filter((l) => l.rank >= 0).length;
  const letterHits = kind === "char" ? Math.round((level / 100) * total) : 0;
  const wordHits = kind === "char" ? 0 : Math.round((level / 100) * words.length);
  const hitWords = new Map(order.slice(0, wordHits).map((d) => [d.word, d.token]));

  const out = words.map((word, w): DamagedWord => {
    const token = hitWords.get(w);
    return {
      letters: word.map((l) => ({ original: l.original, hit: l.rank >= 0 && l.rank < letterHits, lit: l.typo })),
      size: word.filter((l) => l.rank >= 0).length,
      hit: token !== undefined,
      token: kind === "oov" ? (token ?? "") : "",
    };
  });
  const tally = {
    char: `${letterHits} of ${total} letters changed`,
    dropout: `${wordHits} of ${words.length} words removed`,
    oov: `${wordHits} of ${words.length} words swapped`,
  }[kind];
  return {
    words: out,
    text: out
      .map((w) => (w.hit ? w.token : w.letters.map((l) => (l.hit ? l.lit : l.original)).join("")))
      .filter(Boolean)
      .join(" "),
    tally,
  };
}

/**
 * The sentence, painted on a wall. Every letter that is damaged opens as a dark
 * window: typos light the wrong letter in it, missing words leave it empty,
 * unfamiliar words fill it with a word that does not exist.
 */
export function SentenceWall({ damaged, note, size }: { damaged: Damaged; note: string; size: SentenceSize }) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();

  /* The sentence arrives whole. Once it is well in view, the damage happens. */
  useEffect(() => {
    const el = root.current;
    if (!el || !motion || el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    el.dataset.whole = "";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        delete el.dataset.whole;
        io.disconnect();
      },
      { rootMargin: "0px 0px -38% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.whole;
    };
  }, [motion]);

  return (
    <div ref={root} className={styles.wall} style={{ "--size": size.narrow, "--size-mid": size.mid, "--size-wide": size.wide } as CSSProperties}>
      <p className="sr-only">
        {note} It now reads: {damaged.text}
      </p>
      <p className={styles.sentence} aria-hidden="true">
        {damaged.words.map((word, w) => (
          <span key={w}>
            <span className={styles.word} data-hit={word.hit}>
              {word.letters.map((l, i) => (
                <span key={i} className={styles.letter} data-hit={l.hit} style={{ "--i": (w * 5 + i * 3) % 14 } as CSSProperties}>
                  <span className={styles.original}>{l.original}</span>
                  <span className={styles.window}>
                    <span className={styles.pane} />
                    <span className={styles.lit}>{l.lit}</span>
                  </span>
                </span>
              ))}
              {/* a whole word opens as an arcade, one window per letter, evenly spaced */}
              <span className={styles.arcade}>
                {Array.from({ length: word.size }, (_, i) => (
                  <span key={i} className={styles.window} style={{ "--i": i * 2 } as CSSProperties}>
                    <span className={styles.pane} />
                    <span className={styles.lit}>{word.token[i]}</span>
                  </span>
                ))}
              </span>
            </span>{" "}
          </span>
        ))}
      </p>
      <div className={styles.wallNotes} aria-hidden="true">
        <span>{damaged.tally}</span>
        <span>{note}</span>
      </div>
    </div>
  );
}
