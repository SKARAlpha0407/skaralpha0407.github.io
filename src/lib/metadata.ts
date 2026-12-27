import type { Metadata } from "next";
import { site } from "@/data/site";
import type { Project } from "@/types";

export const SHARE_IMAGE = { width: 1200, height: 630 } as const;

/** Path of a page's sharing picture, drawn at build time by app/share. */
export const shareImagePath = (slug?: Project["slug"]): string => `/share/${slug ?? "home"}.png`;

interface Page {
  /** Full title for link previews, which have no room for a template. */
  share: string;
  description: string;
  path: string;
  image: { url: string; alt: string };
}

const page = ({ share, description, path, image }: Page): Metadata => ({
  metadataBase: new URL(site.url),
  description,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    title: share,
    description,
    url: path,
    images: [{ ...image, ...SHARE_IMAGE, type: "image/png" }],
  },
  twitter: { card: "summary_large_image", title: share, description, images: [image] },
});

export const homeMetadata: Metadata = {
  ...page({
    share: site.title,
    description: site.description,
    path: "/",
    image: { url: shareImagePath(), alt: `${site.name}. ${site.role}, ${site.city}. A lake palace at sunset.` },
  }),
  title: { absolute: site.title },
};

export const projectMetadata = (project: Project): Metadata => {
  const title = `${project.title}: ${project.tagline}`;
  return {
    ...page({
      share: title,
      description: project.summary,
      path: `/work/${project.slug}/`,
      image: { url: shareImagePath(project.slug), alt: `${title}. Case study by ${site.name}.` },
    }),
    title,
  };
};
