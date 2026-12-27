import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hud } from "@/components/navigation/hud";
import { CaseStudy } from "@/components/projects/case-study";
import { projectBySlug, projects } from "@/data/projects";
import { projectMetadata } from "@/lib/metadata";
import { JsonLd, projectSchema } from "@/lib/structured-data";

/** Only the projects in the data exist. Anything else is a 404 without rendering. */
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = projectBySlug((await params).slug);
  return project ? projectMetadata(project) : {};
}

export default async function Page({ params }: PageProps<"/work/[slug]">) {
  const project = projectBySlug((await params).slug);
  if (!project) notFound();
  return (
    <>
      <JsonLd data={projectSchema(project)} />
      <Hud />
      <CaseStudy project={project} />
    </>
  );
}
