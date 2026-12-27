export type SectionId = "top" | "about" | "work" | "experience" | "arsenal" | "education" | "contact";

export interface Section {
  id: SectionId;
  /** Label shown in navigation. */
  label: string;
  /** Hour of the night this section sits at (24 = midnight, 29.7 = 05:42). */
  hour: number;
}

/** `href: null` is an intentional, visible placeholder: render `note` as plain text, never a dead link. */
export interface ProjectLink {
  label: string;
  href: string | null;
  note?: string;
}

export interface ArchitectureNode {
  id: string;
  label: string;
  detail: string;
  /** Column (0-based, left to right) and row in the diagram grid. */
  col: number;
  row: number;
  kind: "interface" | "service" | "model" | "store" | "external";
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface Decision {
  choice: string;
  why: string;
}

export interface Outcome {
  /** Short headline figure or phrase. */
  value: string;
  label: string;
  /** Where the claim can be checked. */
  source: string;
}

export type ProjectSlug =
  | "kavosh"
  | "embeddings-under-noise"
  | "video-to-sow"
  | "ai-tool-finder"
  | "task-description-generator";

export interface Project {
  slug: ProjectSlug;
  title: string;
  /** What it is, in a few words. */
  tagline: string;
  context: string;
  period: string;
  /** One or two sentences for cards. */
  summary: string;
  overview: string;
  problem: string;
  solution: string;
  architecture: { caption: string; nodes: ArchitectureNode[]; edges: ArchitectureEdge[] };
  stack: string[];
  implementation: string[];
  decisions: Decision[];
  /** Empty when nothing has been verified. Say so instead of filling the gap. */
  outcomes: Outcome[];
  /** Honest caveat shown beside the outcomes. */
  caveat?: string;
  links: ProjectLink[];
  /** Accent token used across the card and case study. */
  accent: "gulabi" | "marigold" | "lake" | "coral" | "violet";
}

export interface SkillEvidence {
  label: string;
  href?: string;
}

export interface Skill {
  name: string;
  evidence: SkillEvidence[];
}

export interface SkillGroup {
  id: string;
  label: string;
  skills: Skill[];
}
