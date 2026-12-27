export const education = {
  degree: "B.Tech in Communication and Computer Engineering",
  school: "The LNM Institute of Information Technology",
  place: "Jaipur",
  years: "2023 to 2027",
  coursework: [
    "Neural Networks",
    "Information Theory",
    "Database Systems",
    "Computer Networks",
    "Object-Oriented Programming in Java",
    "Computer Architecture",
  ],
  activities: ["ACM Eminent Speaker Program", "ACM LNMIIT"],
  languages: ["English", "Hindi", "German"],
} as const;

/** One question followed across two semesters. */
export const researchThread = [
  {
    stage: "Semester 6",
    question: "Which word embeddings survive noisy text?",
    finding:
      "BERT was best on clean reviews, but FastText overtook it once 30% of the words were unfamiliar.",
    slug: "embeddings-under-noise",
  },
  {
    stage: "Semester 7",
    question: "Does the same weakness show up in search?",
    finding:
      "It does. Dense search lost 0.43 nDCG@10 when half the query words were unfamiliar. Fusing it with BM25 cut the loss to 0.24.",
    slug: "kavosh",
  },
  {
    stage: "Still open",
    question: "Does it help when a query shares no words with the paper?",
    finding:
      "Not tested yet. On 816 two-word queries, hybrid search put the right paper in the top five 75% of the time, against 55% for dense search alone, but those words came from the papers' own titles.",
    slug: null,
  },
] as const;

export const researchInterests = [
  "Retrieval and hybrid search",
  "Robustness of language models",
  "Grounding and hallucination checks",
  "Evaluation that can be reproduced",
] as const;

/** Other public work, each checked against its repository. */
export const alsoBuilt = [
  {
    name: "Reflecting-surface beamforming",
    did: "Re-implements Wu and Zhang's 2019 paper. In my simulation a 40-element surface cut the transmit power needed at 50 m by 18.4 dB.",
    href: "https://github.com/SKARAlpha0407/wcom-irs-beamforming",
    cta: "Read the code",
  },
  {
    name: "SanchaarGrid",
    did: "A campus Wi-Fi simulator with live traffic charts, bandwidth policies and separate admin, faculty and student access.",
    href: "https://github.com/SKARAlpha0407/scwms-sim",
    cta: "Read the code",
  },
] as const;
