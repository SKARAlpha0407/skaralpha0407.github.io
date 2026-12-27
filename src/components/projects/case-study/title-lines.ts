import type { Project, ProjectSlug } from "@/types";

/** Where a long title breaks. Anything not listed stays on one line until it runs out of room. */
const LINES: Partial<Record<ProjectSlug, readonly string[]>> = {
  "embeddings-under-noise": ["Embeddings", "under noise"],
  "video-to-sow": ["Video-to-SOW", "Generator"],
  "ai-tool-finder": ["AI Tool", "Finder"],
  "task-description-generator": ["Task Description", "Generator"],
};

export const titleLines = (project: Project): readonly string[] => LINES[project.slug] ?? [project.title];
