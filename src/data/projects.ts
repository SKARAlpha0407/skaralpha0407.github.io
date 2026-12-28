import type { Project, ProjectSlug } from "@/types";

/**
 * Every figure here was checked against the project's own repository or
 * the owner's resume. Do not add numbers without a source.
 */
export const projects: readonly Project[] = [
  {
    slug: "kavosh",
    title: "Kavosh",
    tagline: "Paper search that checks itself",
    context: "Full-stack AI search, live online",
    period: "2026",
    accent: "gulabi",
    summary:
      "Type a research topic. Kavosh finds papers on arXiv, ranks them by meaning, summarises each one, checks the summary against the abstract, and maps how the papers relate.",
    overview:
      "Kavosh is Persian for exploration. It helps a student or researcher get into a new topic quickly: one search returns ranked papers, a summary of each, a synthesis across all of them, and a 3D map of how they connect.",
    problem:
      "Getting into a new field means reading dozens of abstracts to find the few that matter. Keyword search misses papers that describe the same idea in other words, and a language model asked to summarise can state things the paper never said.",
    solution:
      "Rank by meaning and by keywords, then fuse the two lists. Summarise with a language model, but check every summary against its abstract and show which terms could not be found there.",
    architecture: {
      caption:
        "A FastAPI service gathers candidate papers, fuses two rankings and checks every summary. Complete answers are stored, so an exact repeat within six hours skips arXiv and the language model.",
      nodes: [
        { id: "ui", label: "Next.js interface", detail: "Ranked list, reader and 3D reading map", col: 0, row: 1, kind: "interface" },
        { id: "api", label: "FastAPI service", detail: "Runs the search pipeline, hosted on Railway", col: 1, row: 1, kind: "service" },
        { id: "arxiv", label: "arXiv API", detail: "Up to 50 candidate papers, paced and cached", col: 2, row: 0, kind: "external" },
        { id: "rank", label: "Hybrid ranking", detail: "MiniLM embeddings and BM25, fused by reciprocal rank", col: 2, row: 1, kind: "model" },
        { id: "llm", label: "Groq LLM", detail: "Summaries eight papers per call, plus a synthesis", col: 2, row: 2, kind: "external" },
        { id: "db", label: "PostgreSQL and pgvector", detail: "Papers, 384-dimension vectors and saved answers, on Supabase", col: 3, row: 1, kind: "store" },
        { id: "ground", label: "Grounding check", detail: "Share of summary terms found in the abstract", col: 3, row: 2, kind: "service" },
      ],
      edges: [
        { from: "ui", to: "api", label: "topic" },
        { from: "api", to: "arxiv" },
        { from: "api", to: "rank" },
        { from: "api", to: "llm" },
        { from: "rank", to: "db", label: "vectors" },
        { from: "llm", to: "ground" },
      ],
    },
    stack: ["FastAPI", "Next.js", "TypeScript", "PostgreSQL", "pgvector", "sentence-transformers", "ONNX Runtime", "Groq", "Docker"],
    implementation: [
      "Stored papers are looked up first by cosine similarity over an HNSW index, so repeat topics need fewer calls to arXiv and the language model.",
      "BM25 is written by hand and fused with the dense ranking by reciprocal rank fusion with k = 60.",
      "Summaries are requested eight papers per call and parsed defensively. Failed summaries are never stored.",
      "The reading map links up to 30 papers by abstract similarity, shared categories and shared authors.",
      "The website runs on Vercel, the API on Railway and the database on Supabase. Two new searches on the live API took 11 and 14 seconds, and an exact repeat under one.",
      "The database was moved in one transaction that commits only if every row matches the original.",
    ],
    decisions: [
      {
        choice: "Fuse rankings by position, not by score",
        why: "BM25 scores have no upper limit while cosine similarity stops at one. Rank positions can be combined without tuning a normalisation.",
      },
      {
        choice: "Make the embedding model a setting",
        why: "Swapping models by config meant the live app and the benchmark could run the same code.",
      },
      {
        choice: "Run the model without PyTorch in production",
        why: "The free server has 512 MB, and with PyTorch the API used 556 MB. The same model on ONNX Runtime gives matching vectors, and the API peaked at 396 MB with three searches at once.",
      },
      {
        choice: "Drop F1 when calibrating the cache",
        why: "Calibrating for F1 accepted every two-word query. I threw it out and measured new thresholds from score data.",
      },
    ],
    outcomes: [
      {
        value: "0.43 to 0.24",
        label: "Loss in nDCG@10 when half the query words are unfamiliar: dense search alone, then fused with BM25",
        source: "816 arXiv papers, 5 noise seeds",
      },
      { value: "10 systems", label: "Benchmarked under character, dropout and unfamiliar-word noise", source: "eval/results in the repository" },
      { value: "80+ tests", label: "Run offline, with external services stubbed", source: "tests in the repository" },
    ],
    caveat:
      "BM25 alone still beat the hybrid that the app uses. The queries were paper titles, which share words with their abstracts, so this test favours exact matching.",
    links: [
      { label: "Code", href: "https://github.com/SKARAlpha0407/kavosh" },
      { label: "Full report", href: "https://github.com/SKARAlpha0407/kavosh/blob/main/REPORT.md" },
      { label: "Live demo", href: "https://kavosh-app.vercel.app" },
    ],
  },
  {
    slug: "embeddings-under-noise",
    title: "Embeddings under noise",
    tagline: "NLP research",
    context: "B.Tech project, semester 6, team of three",
    period: "2026",
    accent: "marigold",
    summary:
      "GloVe, FastText and BERT, compared on 25,000 movie reviews, then again after the text was damaged on purpose.",
    overview:
      "A comparison of three ways to represent words for sentiment classification. Each model is measured on clean reviews, then on the same reviews with typos, missing words and unfamiliar words. I worked on it with two classmates.",
    problem:
      "Models are usually compared on clean text, but real text has typos, gaps and words the model has never seen. A leaderboard score does not say which model will hold up.",
    solution:
      "Run the three models on the same data, cleaning and test set, then add three kinds of noise at rising levels and watch where each one gives way.",
    architecture: {
      caption: "All three models share the same data, cleaning, noise and evaluation. Their training settings differ.",
      nodes: [
        { id: "data", label: "IMDb reviews", detail: "25,000 to train on, 25,000 to test on", col: 0, row: 1, kind: "store" },
        { id: "noise", label: "Noise injection", detail: "Typos, dropped words, unfamiliar words", col: 1, row: 1, kind: "service" },
        { id: "glove", label: "GloVe and Transformer", detail: "100-dimension vectors, frozen", col: 2, row: 0, kind: "model" },
        { id: "fast", label: "FastText and Transformer", detail: "300-dimension vectors, frozen", col: 2, row: 1, kind: "model" },
        { id: "bert", label: "Fine-tuned BERT", detail: "bert-base-uncased with a Transformer head", col: 2, row: 2, kind: "model" },
        { id: "eval", label: "Evaluation", detail: "F1, accuracy, AUC, LIME and t-SNE", col: 3, row: 1, kind: "service" },
      ],
      edges: [
        { from: "data", to: "noise" },
        { from: "noise", to: "glove" },
        { from: "noise", to: "fast" },
        { from: "noise", to: "bert" },
        { from: "glove", to: "eval" },
        { from: "fast", to: "eval" },
        { from: "bert", to: "eval" },
      ],
    },
    stack: ["PyTorch", "BERT", "GloVe", "FastText", "LIME", "NLTK", "scikit-learn"],
    implementation: [
      "The GloVe and FastText models use a Transformer encoder written in PyTorch. BERT is fine-tuned with a Transformer head.",
      "Three kinds of noise are added at rising intensity: random character changes, random word removal, and replacement with unfamiliar tokens.",
      "LIME shows which words drove a prediction, including the wrong ones.",
      "t-SNE plots the embedding space of each model.",
    ],
    decisions: [
      {
        choice: "Keep the data and the tests identical",
        why: "If cleaning or evaluation differed between models, a gap in the scores could come from the setup instead of the embeddings.",
      },
      {
        choice: "Freeze the GloVe and FastText vectors",
        why: "Freezing them tests the embeddings themselves, not how well they adapt during training.",
      },
      {
        choice: "Report the damage, not just the score",
        why: "The most accurate model was also the one hurt most by unfamiliar words. Accuracy alone would have hidden that.",
      },
    ],
    outcomes: [
      { value: "91.1%", label: "Accuracy of BERT on clean reviews, the best of the three", source: "25,000 test reviews" },
      {
        value: "0.83 vs 0.72",
        label: "F1 of FastText and BERT once half the words are unfamiliar",
        source: "Notebook output in the repository",
      },
    ],
    caveat: "One dataset, one task and one random seed. Training length also differed: 1 epoch for GloVe, 10 for FastText and 3 for BERT. The ranking may differ on other text.",
    links: [
      { label: "Code", href: "https://github.com/SKARAlpha0407/BTP" },
      { label: "Live demo", href: null, note: "None. This is a notebook study." },
    ],
  },
  {
    slug: "video-to-sow",
    title: "Video-to-SOW Generator",
    tagline: "Meetings into documents",
    context: "Internship, Saisatwik Technologies",
    period: "May to August 2025",
    accent: "lake",
    summary:
      "A recorded client meeting goes in. A draft scope of work comes out, with the doubtful parts flagged for a person to check.",
    overview:
      "A tool for consultants. It takes the recording of a client meeting, transcribes it, summarises it, and lays the result out as a scope-of-work draft that can be edited and exported.",
    problem:
      "After a client call, someone has to turn a long conversation into a scope of work. Transcripts are long, speech recognition makes mistakes, and an error in a scope document reaches the client.",
    solution:
      "Automate the first draft and keep a person in charge of the last one. Segments the speech model was unsure about are flagged, and the preview is editable before anything is sent.",
    architecture: {
      caption: "Audio is transcribed by a cloud service with a local model as backup. Long transcripts are summarised in pieces, then merged.",
      nodes: [
        { id: "video", label: "Meeting video", detail: "Uploaded in chunks to limit memory use", col: 0, row: 1, kind: "interface" },
        { id: "gstt", label: "Google Speech-to-Text", detail: "Cloud transcription", col: 1, row: 0, kind: "external" },
        { id: "whisper", label: "Whisper", detail: "Local fallback", col: 1, row: 2, kind: "model" },
        { id: "chunk", label: "Overlapping chunks", detail: "Split to fit a token budget", col: 2, row: 1, kind: "service" },
        { id: "gemini", label: "Gemini", detail: "Summarises each chunk, then merges them", col: 3, row: 1, kind: "external" },
        { id: "draft", label: "Editable draft", detail: "Doubtful segments flagged, PDF export", col: 4, row: 1, kind: "interface" },
      ],
      edges: [
        { from: "video", to: "gstt" },
        { from: "video", to: "whisper", label: "fallback" },
        { from: "gstt", to: "chunk" },
        { from: "whisper", to: "chunk" },
        { from: "chunk", to: "gemini" },
        { from: "gemini", to: "draft" },
      ],
    },
    stack: ["Whisper", "DistilBART", "Google Speech-to-Text", "Gemini", "Streamlit"],
    implementation: [
      "Transcripts are split into overlapping chunks that fit a token budget, then merged by a second prompt. The overlap makes it less likely that a sentence is cut in half.",
      "Few-shot templates for the document were A/B tested.",
      "Failed calls are retried with increasing delays, and transcription falls back to a local Whisper model.",
      "Temporary audio files are cleaned up after each run.",
    ],
    decisions: [
      {
        choice: "Flag doubt instead of hiding it",
        why: "A consultant can fix a marked segment in seconds. An unmarked mistake goes to the client.",
      },
      {
        choice: "Choose models on four measures",
        why: "Accuracy, latency, cost and privacy all mattered, because these are recordings of client meetings.",
      },
      {
        choice: "Keep a local fallback for transcription",
        why: "If cloud transcription is down or slow, the recording still gets transcribed.",
      },
    ],
    outcomes: [],
    caveat: "Deployed for business users during the internship. I have no published usage figures, so I don't quote any.",
    links: [
      { label: "Code", href: null, note: "Internship project. No public repository." },
      { label: "Live demo", href: null, note: "Not public." },
    ],
  },
  {
    slug: "ai-tool-finder",
    title: "AI Tool Finder",
    tagline: "Search that explains itself",
    context: "Internship, Saisatwik Technologies",
    period: "May to August 2025",
    accent: "coral",
    summary: "Describe a job and get the AI tools that fit it, ranked, with filters for task and price.",
    overview:
      "A search API and web interface over a catalogue of AI tools. You describe what you need in plain words, and it returns up to 20 ranked matches.",
    problem:
      "The catalogue describes tools in specialist vocabulary. A search has to respect those exact terms, cope with untidy data, and admit when nothing fits.",
    solution:
      "Weigh words by how rare they are across the catalogue, rank by similarity, and cut off anything below a relevance threshold instead of padding the list.",
    architecture: {
      caption: "The catalogue is cleaned and indexed once. Each query becomes a vector in the same space and is compared with every tool.",
      nodes: [
        { id: "ui", label: "Tailwind interface", detail: "Search box, task and price filters", col: 0, row: 1, kind: "interface" },
        { id: "api", label: "FastAPI service", detail: "Validates input, applies filters", col: 1, row: 1, kind: "service" },
        { id: "clean", label: "Text cleaning", detail: "NLTK preprocessing", col: 2, row: 0, kind: "service" },
        { id: "tfidf", label: "TF-IDF index", detail: "Cosine similarity over the catalogue", col: 2, row: 1, kind: "model" },
        { id: "cat", label: "Tool catalogue", detail: "Loaded with pandas, bad rows handled", col: 3, row: 1, kind: "store" },
      ],
      edges: [
        { from: "ui", to: "api", label: "query" },
        { from: "api", to: "clean" },
        { from: "clean", to: "tfidf" },
        { from: "cat", to: "tfidf" },
      ],
    },
    stack: ["FastAPI", "TF-IDF", "scikit-learn", "NLTK", "pandas", "Tailwind CSS"],
    implementation: [
      "A REST endpoint with input validation and handling for malformed rows in the catalogue.",
      "Results are ranked by cosine similarity, limited to 20, and filtered by task and pricing.",
      "Matches below a relevance threshold are dropped.",
    ],
    decisions: [
      {
        choice: "TF-IDF over GloVe and Word2Vec",
        why: "In my experiments TF-IDF handled the catalogue's specialist vocabulary better, and it is easy to explain why a result matched.",
      },
      { choice: "Return fewer results, or none", why: "A weak match shown with confidence is worse than an honest empty list." },
    ],
    outcomes: [],
    caveat: "I compared TF-IDF with GloVe and Word2Vec during the internship, but did not keep the scores.",
    links: [
      { label: "Code", href: null, note: "Internship project. No public repository." },
      { label: "Live demo", href: null, note: "Not public. A small version of the same method runs on this page." },
    ],
  },
  {
    slug: "task-description-generator",
    title: "Task Description Generator",
    tagline: "Built to survive its own API",
    context: "Internship, Saisatwik Technologies",
    period: "May to August 2025",
    accent: "violet",
    summary: "Writes task breakdowns with Gemini. When Gemini is slow or down, it still writes them.",
    overview:
      "A web app that turns a task into a written breakdown using a language model. Most of the engineering went into what happens when the model does not answer.",
    problem: "An app that depends on one external model stops working whenever that model is slow, busy or unavailable.",
    solution:
      "Treat failure as a normal path. Every call has a time limit, failed calls are retried with growing delays, and a local generator answers if the model never does.",
    architecture: {
      caption: "The request tries Gemini first. After a timeout it is retried, and after the last retry a local generator takes over.",
      nodes: [
        { id: "ui", label: "Web form", detail: "Task in, breakdown out", col: 0, row: 1, kind: "interface" },
        { id: "flask", label: "Flask service", detail: "Sets the time limit for each call", col: 1, row: 1, kind: "service" },
        { id: "chain", label: "LangChain prompt", detail: "Builds the request for the model", col: 2, row: 0, kind: "service" },
        { id: "gemini", label: "Gemini", detail: "Writes the breakdown", col: 3, row: 0, kind: "external" },
        { id: "local", label: "Local generator", detail: "Answers when the model cannot", col: 3, row: 2, kind: "model" },
      ],
      edges: [
        { from: "ui", to: "flask" },
        { from: "flask", to: "chain" },
        { from: "chain", to: "gemini", label: "retries" },
        { from: "flask", to: "local", label: "fallback" },
      ],
    },
    stack: ["Gemini", "LangChain", "Flask"],
    implementation: [
      "Calls run in a thread pool so a slow model cannot block the app past its time limit.",
      "Failed calls are retried with exponential backoff.",
      "A local fallback generates the breakdown when every retry fails.",
    ],
    decisions: [
      { choice: "Design the failure path first", why: "The model is outside my control. How the app behaves without it is not." },
      { choice: "Fall back instead of showing an error", why: "A plainer breakdown is more useful to someone at work than an apology." },
    ],
    outcomes: [],
    caveat: "Deployed during the internship. I have no published availability figures, so I don't quote any.",
    links: [
      { label: "Code", href: null, note: "Internship project. No public repository." },
      { label: "Live demo", href: null, note: "Not public." },
    ],
  },
];

export const projectBySlug = (slug: string): Project | undefined => projects.find((p) => p.slug === slug);

export const nextProject = (slug: ProjectSlug): Project => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length]!;
};
