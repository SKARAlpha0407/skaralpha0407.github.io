import type { SkillEvidence, SkillGroup } from "@/types";

const kavosh: SkillEvidence = { label: "Kavosh", href: "/work/kavosh" };
const noise: SkillEvidence = { label: "Embeddings under noise", href: "/work/embeddings-under-noise" };
const sow: SkillEvidence = { label: "Video-to-SOW Generator", href: "/work/video-to-sow" };
const finder: SkillEvidence = { label: "AI Tool Finder", href: "/work/ai-tool-finder" };
const tasks: SkillEvidence = { label: "Task Description Generator", href: "/work/task-description-generator" };
const finance: SkillEvidence = { label: "Financial Information Generator" };
const sales: SkillEvidence = { label: "Sales Operations Dashboard" };
const grid: SkillEvidence = { label: "SanchaarGrid", href: "https://github.com/SKARAlpha0407/scwms-sim" };
const caption: SkillEvidence = { label: "ImageCaption AI", href: "https://github.com/SKARAlpha0407/imagecaption-ai" };
const beam: SkillEvidence = { label: "Beamforming simulation", href: "https://github.com/SKARAlpha0407/wcom-irs-beamforming" };
const oop: SkillEvidence = { label: "Coursework" };

/** A skill is listed only when a project shows it in use. */
export const skillGroups: readonly SkillGroup[] = [
  {
    id: "languages",
    label: "Languages",
    skills: [
      { name: "Python", evidence: [kavosh, noise, sow, finder, tasks, finance, sales, beam] },
      { name: "TypeScript", evidence: [kavosh, grid, caption] },
      { name: "SQL", evidence: [kavosh] },
      { name: "Java", evidence: [oop] },
    ],
  },
  {
    id: "ai",
    label: "AI and ML",
    skills: [
      { name: "PyTorch", evidence: [noise] },
      { name: "TensorFlow", evidence: [caption] },
      { name: "scikit-learn", evidence: [noise, finder] },
      { name: "sentence-transformers", evidence: [kavosh] },
      { name: "LangChain", evidence: [tasks] },
      { name: "Agno agents", evidence: [finance] },
      { name: "Gemini", evidence: [sow, tasks] },
      { name: "Groq", evidence: [kavosh, finance] },
      { name: "Whisper", evidence: [sow] },
      { name: "NLTK", evidence: [noise, finder] },
      { name: "LIME", evidence: [noise] },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    skills: [
      { name: "FastAPI", evidence: [kavosh, finder, caption] },
      { name: "Flask", evidence: [tasks, finance] },
      { name: "Express", evidence: [caption] },
      { name: "REST API design", evidence: [kavosh, finder, caption] },
    ],
  },
  {
    id: "data",
    label: "Data",
    skills: [
      { name: "PostgreSQL", evidence: [kavosh] },
      { name: "pgvector", evidence: [kavosh] },
      { name: "MongoDB", evidence: [caption] },
      { name: "pandas", evidence: [sales, finder] },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    skills: [
      { name: "React", evidence: [kavosh, grid, caption] },
      { name: "Next.js", evidence: [kavosh, grid] },
      { name: "Tailwind CSS", evidence: [kavosh, finder, grid] },
      { name: "Streamlit", evidence: [sow, sales] },
      { name: "Plotly", evidence: [sales] },
    ],
  },
  {
    id: "tools",
    label: "Developer tools",
    skills: [
      { name: "Git", evidence: [kavosh, noise, grid] },
      { name: "pytest", evidence: [kavosh] },
      { name: "Jest", evidence: [grid] },
      { name: "Claude Code", evidence: [kavosh] },
    ],
  },
  {
    id: "infra",
    label: "Deployment",
    skills: [
      { name: "Docker Compose", evidence: [kavosh] },
      { name: "Vercel", evidence: [kavosh, grid] },
    ],
  },
];
