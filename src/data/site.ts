import type { Section } from "@/types";

export const site = {
  name: "Shreyas Kumar Rai",
  preferredName: "Roy",
  role: "AI/ML and forward deployed engineer",
  city: "Jaipur, India",
  email: "shreyasrai.0407@gmail.com",
  github: "https://github.com/SKARAlpha0407",
  linkedin: "https://www.linkedin.com/in/shreyas-rai-lnmiit/",
  /** Set to a file in /public (for example "/shreyas-rai-resume.pdf") to show the download button. */
  resume: null as string | null,
  availability: "Available full-time January to June 2027. Graduating 2027.",
  title: "Shreyas Kumar Rai, AI/ML and forward deployed engineer",
  description:
    "Final-year engineer in Jaipur building retrieval and language-model systems, and measuring where they break. Case studies on semantic search, embeddings under noise and applied LLM tools.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

/** One night in Jaipur: scrolling moves the clock from sunset to sunrise. */
export const sections: readonly Section[] = [
  { id: "top", label: "Start", hour: 18.4 },
  { id: "about", label: "About", hour: 19.1 },
  { id: "work", label: "Work", hour: 20.75 },
  { id: "experience", label: "Experience", hour: 23 },
  { id: "arsenal", label: "Skills", hour: 24.6 },
  { id: "education", label: "Education", hour: 27.25 },
  { id: "contact", label: "Contact", hour: 29.8 },
];
