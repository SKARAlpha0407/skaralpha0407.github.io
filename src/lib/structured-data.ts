import { createElement, type ReactElement } from "react";
import { education } from "@/data/education";
import { site } from "@/data/site";
import type { Project } from "@/types";
import { shareImagePath } from "./metadata";

type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
type Thing = { [key: string]: Json | undefined };

const absolute = (path: string): string => new URL(path, site.url).toString();
const PERSON_ID = absolute("/#person");
const [locality = "", country = ""] = site.city.split(", ");

/** The site's owner. The email address is left out on purpose: this block is what scrapers read first. */
export const personSchema = (): Thing => ({
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": PERSON_ID,
  name: site.name,
  alternateName: site.preferredName,
  description: site.description,
  url: absolute("/"),
  image: absolute(shareImagePath()),
  homeLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: locality, addressCountry: country } },
  affiliation: { "@type": "CollegeOrUniversity", name: education.school },
  knowsLanguage: [...education.languages],
  sameAs: [site.github, site.linkedin],
});

/** Source code when there is a public repository to point at, otherwise a plain creative work. */
export const projectSchema = (project: Project): Thing => {
  const repository = project.links.find((l) => l.label === "Code")?.href;
  return {
    "@context": "https://schema.org",
    "@type": repository ? "SoftwareSourceCode" : "CreativeWork",
    name: project.title,
    headline: `${project.title}: ${project.tagline}`,
    description: project.summary,
    url: absolute(`/work/${project.slug}/`),
    image: absolute(shareImagePath(project.slug)),
    inLanguage: "en-IN",
    keywords: project.stack.join(", "),
    author: { "@type": "Person", "@id": PERSON_ID, name: site.name, url: absolute("/") },
    codeRepository: repository ?? undefined,
  };
};

/** Server component. "<" is escaped so no text in the data can close the script element. */
export function JsonLd({ data }: { data: Thing }): ReactElement {
  return createElement("script", {
    type: "application/ld+json",
    dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") },
  });
}
