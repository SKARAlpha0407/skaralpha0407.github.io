import { homeImage, shareImage } from "@/components/projects/case-study/share/share-image";
import { titleLines } from "@/components/projects/case-study/title-lines";
import { projects } from "@/data/projects";
import { site } from "@/data/site";

/** Sharing images, drawn at build time. The .png in the address lets static hosts send the right type. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => ["home", ...projects.map((p) => p.slug)].map((name) => ({ file: `${name}.png` }));

export async function GET(_: Request, { params }: RouteContext<"/share/[file]">): Promise<Response> {
  const name = (await params).file.replace(/\.png$/, "");
  const project = projects.find((p) => p.slug === name);
  if (!project) return homeImage();
  return shareImage({ lines: titleLines(project), note: project.tagline, by: `Case study by ${site.name}`, accent: project.accent });
}
