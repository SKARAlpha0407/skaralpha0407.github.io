/** Measured results, copied from the repositories. Never interpolate or extend these. */

export type NoiseKind = "char" | "dropout" | "oov";

export const noiseLabels: Record<NoiseKind, { label: string; example: string }> = {
  char: { label: "Typos", example: "Random characters are changed" },
  dropout: { label: "Missing words", example: "Random words are removed" },
  oov: { label: "Unfamiliar words", example: "Words are swapped for ones the model has never seen" },
};

/** Kavosh, eval/results/summary.md: nDCG@10, 816 papers, mean of 5 seeds. */
export const kavoshLevels = [0, 10, 30, 50] as const;
export const kavoshNdcg: Record<NoiseKind, { bm25: number[]; hybrid: number[]; minilm: number[] }> = {
  char: {
    bm25: [0.9832, 0.9752, 0.9534, 0.8999],
    hybrid: [0.9785, 0.9722, 0.9445, 0.891],
    minilm: [0.9503, 0.9305, 0.8749, 0.7771],
  },
  dropout: {
    bm25: [0.9832, 0.9714, 0.9322, 0.8426],
    hybrid: [0.9785, 0.9647, 0.9179, 0.8145],
    minilm: [0.9503, 0.9256, 0.8443, 0.6981],
  },
  oov: {
    bm25: [0.9832, 0.9737, 0.9245, 0.8432],
    hybrid: [0.9785, 0.961, 0.8788, 0.7419],
    minilm: [0.9503, 0.9023, 0.7396, 0.5238],
  },
};

/**
 * Notebooks of the sentiment study, 25,000 IMDb test reviews. BERT and FastText are F1.
 * The GloVe notebook saved only accuracy under noise, so GloVe is accuracy throughout
 * (its clean F1 is 0.8569). The figure says so.
 */
export const embeddingLevels = [0, 10, 30, 50] as const;
export const embeddingF1: Record<NoiseKind, { bert: number[]; glove: number[]; fasttext: number[] }> = {
  char: { bert: [0.9115, 0.897, 0.86, 0.8133], glove: [0.8536, 0.8443, 0.8225, 0.7677], fasttext: [0.8819, 0.877, 0.8581, 0.834] },
  dropout: { bert: [0.9115, 0.9034, 0.8806, 0.8465], glove: [0.8536, 0.8477, 0.8251, 0.7936], fasttext: [0.8819, 0.8773, 0.8616, 0.8372] },
  oov: { bert: [0.9115, 0.8977, 0.8293, 0.7241], glove: [0.8536, 0.8461, 0.8192, 0.7599], fasttext: [0.8819, 0.8781, 0.862, 0.8349] },
};
