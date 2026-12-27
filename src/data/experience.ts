import type { ProjectSlug } from "@/types";

export interface ShippedApp {
  name: string;
  did: string;
  stack: string;
  slug?: ProjectSlug;
}

export const internship = {
  role: "Machine Learning Intern",
  company: "Saisatwik Technologies",
  companyNote: "IT consulting",
  start: "May 2025",
  end: "August 2025",
  months: ["May", "June", "July", "August"],
  summary:
    "I designed, built and deployed five applications for business users, starting from conversations about what they needed.",
  /** Order is by how much there is to say, not by date: build dates are not recorded. */
  apps: [
    {
      name: "Video-to-SOW Generator",
      did: "Turns a recorded client meeting into a draft scope of work that a consultant can correct before sending.",
      stack: "Google Speech-to-Text, Whisper, DistilBART, Gemini, Streamlit",
      slug: "video-to-sow",
    },
    {
      name: "Financial Information Generator",
      did: "Agents write stock reports from live market data. Fetching is kept separate from writing, so a missing figure is reported as missing instead of guessed.",
      stack: "Agno, Llama 3 on Groq, Yahoo Finance, Flask",
    },
    {
      name: "Sales Operations Dashboard",
      did: "Turned vague requests into exact metric definitions with acceptance tests, then reconciled the totals against finance ledgers.",
      stack: "pandas, Streamlit, Plotly",
    },
    {
      name: "AI Tool Finder",
      did: "Search over a catalogue of AI tools, with task and pricing filters.",
      stack: "FastAPI, TF-IDF, scikit-learn, Tailwind CSS",
      slug: "ai-tool-finder",
    },
    {
      name: "Task Description Generator",
      did: "Writes task breakdowns with a language model, and falls back to a local generator when the API fails.",
      stack: "Gemini, LangChain, Flask",
      slug: "task-description-generator",
    },
  ] satisfies ShippedApp[],
  practices: [
    "Wrote down what each number means before building the chart, including what counts as a valid enquiry.",
    "Chose models on accuracy, latency, cost and privacy, not on accuracy alone.",
    "Planned for external APIs to fail, with timeouts, retries and fallbacks.",
  ],
} as const;
