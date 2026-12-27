"use client";
import { embeddingF1, embeddingLevels } from "@/data/benchmarks";
import { NoiseFigure, type FigureSeries, type Finding } from "./line-figure";

type Model = "bert" | "fasttext" | "glove";

const series: ReadonlyArray<FigureSeries<Model>> = [
  { id: "bert", name: "BERT", what: "fine-tuned", tone: "iris" },
  { id: "fasttext", name: "FastText", what: "frozen vectors", tone: "gold" },
  { id: "glove", name: "GloVe", what: "frozen vectors", tone: "rose" },
];

/** Ten words, so 10 and 30 percent are whole words. Written for this figure. */
const sentence = {
  text: "A slow start, but the ending made me love it.",
  note: "An example review, written for this figure.",
  seed: 7,
  size: { narrow: "11.6cqi", mid: "8.2cqi", wide: "8.2cqi" },
  words: [
    { word: 1, token: "grel" },
    { word: 8, token: "vask" },
    { word: 5, token: "zeblin" },
  ],
};

function finding(s: Record<Model, number[]>, i: number): Finding<Model> {
  const [bert, fast] = [s.bert[i]!, s.fasttext[i]!];
  const lost = (m: Model) => (s[m][0]! - s[m][i]!).toFixed(4);
  if (fast > bert) {
    return {
      headline: "FastText passes BERT",
      detail: `It is ${(fast - bert).toFixed(4)} ahead. BERT has lost ${lost("bert")} since clean text, FastText only ${lost("fasttext")}.`,
      crossed: { winner: "fasttext", loser: "bert", label: "FastText passes BERT" },
    };
  }
  return {
    headline: `BERT leads by ${(bert - fast).toFixed(4)}`,
    detail:
      i === 0
        ? "On clean text the order is BERT, FastText, GloVe."
        : `BERT has lost ${lost("bert")} since clean text, FastText ${lost("fasttext")}.`,
  };
}

/** Embeddings under noise: what damaged reviews do to three sentiment classifiers. */
export default function Demo() {
  return (
    <NoiseFigure
      title="Damage the review"
      ground="marigold"
      sentence={sentence}
      metric="F1, where 1 is perfect"
      series={series}
      levels={embeddingLevels}
      scores={embeddingF1}
      axis={{ from: 0.7, to: 0.95, ticks: [0.7, 0.75, 0.8, 0.85, 0.9, 0.95] }}
      start={{ kind: "oov", index: 1 }}
      finding={finding}
      caption="Measured on 25,000 IMDb test reviews. BERT and FastText are F1. GloVe is accuracy, because its F1 under noise was not saved."
    />
  );
}
