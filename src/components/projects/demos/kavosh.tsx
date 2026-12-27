"use client";
import { kavoshLevels, kavoshNdcg } from "@/data/benchmarks";
import { NoiseFigure, type FigureSeries, type Finding } from "./line-figure";

type System = "bm25" | "hybrid" | "minilm";

const series: ReadonlyArray<FigureSeries<System>> = [
  { id: "bm25", name: "BM25", what: "matches words", tone: "gold" },
  { id: "hybrid", name: "Hybrid", what: "both, fused", tone: "rose" },
  { id: "minilm", name: "MiniLM", what: "matches meaning", tone: "iris" },
];

/** Ten words, so 10, 30 and 50 percent are whole words. Written for this figure. */
const sentence = {
  text: "Finding papers that say the same thing in different words",
  note: "An example query, written for this figure.",
  seed: 41,
  size: { narrow: "11.6cqi", mid: "8.9cqi", wide: "6.35cqi" },
  words: [
    { word: 8, token: "quilbarth" },
    { word: 1, token: "zorvex" },
    { word: 5, token: "vrip" },
    { word: 0, token: "Drovnik" },
    { word: 9, token: "blixo" },
  ],
};

function finding(s: Record<System, number[]>, i: number): Finding<System> {
  const [bm25, hybrid, minilm] = [s.bm25[i]!, s.hybrid[i]!, s.minilm[i]!];
  const behind = (bm25 - hybrid).toFixed(4);
  const ahead = (hybrid - minilm).toFixed(4);
  return {
    headline: i === 0 ? "BM25 starts in front" : "BM25 holds up best",
    detail: `Hybrid is ${behind} behind it, and ${ahead} ahead of MiniLM on its own.`,
  };
}

/** Kavosh: what noise in the query does to three ways of ranking papers. */
export default function Demo() {
  return (
    <NoiseFigure
      title="Damage the query"
      ground="gulabi"
      sentence={sentence}
      metric="nDCG@10, where 1 is a perfect ranking"
      series={series}
      levels={kavoshLevels}
      scores={kavoshNdcg}
      axis={{ from: 0.5, to: 1, ticks: [0.5, 0.6, 0.7, 0.8, 0.9, 1] }}
      start={{ kind: "oov", index: 2 }}
      finding={finding}
      caption="Measured on 816 arXiv papers, mean of 5 seeds. Paper titles were the queries, which favours BM25."
    />
  );
}
