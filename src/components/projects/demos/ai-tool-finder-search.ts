/**
 * TF-IDF and cosine similarity, small enough to read. Same weighting as
 * scikit-learn's default: idf = ln((1 + n) / (1 + df)) + 1, vectors scaled to length 1.
 */
const STOP_WORDS = new Set(
  (
    "a about all also am an and any app apps are as at be been but by can could did do does each for from get give has have help helps how i if in into is it its " +
    "just let lets like make makes me my need needs of on once one or our out over own please set so some something than that the their them then there these they thing this " +
    "to tool tools up us use uses using want was we what when where which who will with without would you your ai"
  ).split(" "),
);

/** Light stemming: enough for "invoices" to meet "invoice" and "recording" to meet "record". */
export function stem(word: string): string {
  let w = word;
  if (w.length > 4 && w.endsWith("ies")) w = `${w.slice(0, -3)}y`;
  else if (w.length > 4 && /(?:ss|x|z|ch|sh)es$/.test(w)) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !/(?:ss|us|is)$/.test(w)) w = w.slice(0, -1);
  const cut = /^(.*[aeiouy].*)(?:ing|ed)$/.exec(w)?.[1];
  if (cut && cut.length > 2) w = /([^aeiouylsz])\1$/.test(cut) ? cut.slice(0, -1) : cut;
  return w.length > 4 && w.endsWith("e") ? w.slice(0, -1) : w;
}

export interface Token {
  /** The word as written, lower case. */
  word: string;
  term: string;
}

export function tokenise(text: string): Token[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word))
    .map((word) => ({ word, term: stem(word) }));
}

type Vector = ReadonlyMap<string, number>;

export interface Index {
  idf: Vector;
  vectors: readonly Vector[];
}

function weigh(tokens: readonly Token[], idf: Vector): Vector {
  const v = new Map<string, number>();
  for (const { term } of tokens) {
    const rarity = idf.get(term);
    if (rarity !== undefined) v.set(term, (v.get(term) ?? 0) + rarity); // count x idf
  }
  const length = Math.hypot(...v.values());
  if (length > 0) v.forEach((w, term) => v.set(term, w / length));
  return v;
}

export function buildIndex(texts: readonly string[]): Index {
  const docs = texts.map(tokenise);
  const df = new Map<string, number>();
  for (const doc of docs) for (const term of new Set(doc.map((t) => t.term))) df.set(term, (df.get(term) ?? 0) + 1);
  const idf = new Map([...df].map(([term, n]) => [term, Math.log((1 + docs.length) / (1 + n)) + 1] as const));
  return { idf, vectors: docs.map((doc) => weigh(doc, idf)) };
}

export interface Match {
  term: string;
  /** The visitor's own spelling. */
  word: string;
  /** This word's share of the score. All shares add up to it. */
  weight: number;
}

export interface Scored {
  doc: number;
  /** Cosine similarity, 0 to 1. */
  score: number;
  matches: Match[];
}

export interface SearchResult {
  /** Every document, best first. */
  ranked: Scored[];
  /** Query words that appear nowhere in the catalogue. */
  unknown: string[];
}

export function search(index: Index, query: string): SearchResult {
  const tokens = tokenise(query);
  const written = new Map(tokens.map((t) => [t.term, t.word]));
  const q = weigh(tokens, index.idf);
  const ranked = index.vectors.map((vector, doc): Scored => {
    const matches: Match[] = [];
    q.forEach((w, term) => {
      const other = vector.get(term);
      if (other !== undefined) matches.push({ term, word: written.get(term) ?? term, weight: w * other });
    });
    matches.sort((a, b) => b.weight - a.weight);
    return { doc, score: matches.reduce((sum, m) => sum + m.weight, 0), matches };
  });
  ranked.sort((a, b) => b.score - a.score || a.doc - b.doc);
  return { ranked, unknown: [...written].filter(([term]) => !index.idf.has(term)).map(([, word]) => word) };
}
