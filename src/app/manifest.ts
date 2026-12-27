import type { MetadataRoute } from "next";
import { site } from "@/data/site";

/** --color-ink-950. A manifest cannot read CSS variables. */
const INK = "#12081c";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: site.preferredName,
    description: site.description,
    start_url: "/",
    display: "browser",
    background_color: INK,
    theme_color: INK,
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
