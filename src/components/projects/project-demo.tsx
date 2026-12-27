"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ProjectSlug } from "@/types";

/** Interactive figures. Rendered in the HTML, with each one's code in its own file. */
const demos: Record<ProjectSlug, ComponentType> = {
  kavosh: dynamic(() => import("./demos/kavosh")),
  "embeddings-under-noise": dynamic(() => import("./demos/embeddings-under-noise")),
  "video-to-sow": dynamic(() => import("./demos/video-to-sow")),
  "ai-tool-finder": dynamic(() => import("./demos/ai-tool-finder")),
  "task-description-generator": dynamic(() => import("./demos/task-description-generator")),
};

export function ProjectDemo({ slug }: { slug: ProjectSlug }) {
  const Demo = demos[slug];
  return <Demo />;
}
