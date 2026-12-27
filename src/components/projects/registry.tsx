import type { ComponentType } from "react";
import type { ProjectSlug } from "@/types";
import AiToolFinderArt from "./art/ai-tool-finder";
import EmbeddingsArt from "./art/embeddings-under-noise";
import KavoshArt from "./art/kavosh";
import TaskArt from "./art/task-description-generator";
import VideoArt from "./art/video-to-sow";

/** Artwork: decorative, fills its parent. */
export const projectArt: Record<ProjectSlug, ComponentType> = {
  kavosh: KavoshArt,
  "embeddings-under-noise": EmbeddingsArt,
  "video-to-sow": VideoArt,
  "ai-tool-finder": AiToolFinderArt,
  "task-description-generator": TaskArt,
};
