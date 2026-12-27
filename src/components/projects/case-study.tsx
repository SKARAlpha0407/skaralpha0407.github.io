import Link from "next/link";
import type { CSSProperties } from "react";
import { ProjectDemo } from "@/components/projects/project-demo";
import { projectArt } from "@/components/projects/registry";
import { ProjectLinks } from "@/components/ui/project-links";
import { nextProject } from "@/data/projects";
import { cx } from "@/lib/utils";
import type { Outcome, Project } from "@/types";
import { ArchitectureDiagram } from "./architecture-diagram";
import styles from "./case-study/case-study.module.css";
import { Contents } from "./case-study/contents";
import { Stage } from "./case-study/stage";
import { titleLines } from "./case-study/title-lines";

const PARTS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "solution", label: "Solution" },
  { id: "architecture", label: "Architecture" },
  { id: "figure", label: "Try it" },
  { id: "build", label: "Build" },
  { id: "decisions", label: "Decisions" },
  { id: "stack", label: "Stack" },
  { id: "results", label: "Results" },
  { id: "links", label: "Links" },
] as const;

const longest = (parts: readonly string[]): number => Math.max(...parts.map((p) => p.length));
const vars = (v: Record<`--${string}`, string | number>): CSSProperties => v;

/** Title set as large as its longest line allows. */
function Title({ project, as: Tag, id }: { project: Project; as: "h1" | "h2"; id?: string }) {
  const lines = titleLines(project);
  return (
    <Tag id={id} className={cx("display", styles.title)} style={vars({ "--rows": lines.length, "--line": longest(lines), "--word": longest(project.title.split(" ")) })}>
      {lines.map((line, i) => (
        <span key={line} className={styles.line} style={vars({ "--i": i })}>
          <span>{line}</span>{" "}
        </span>
      ))}
    </Tag>
  );
}

/** Splits off the opening sentence, which is set as a headline. */
function opening(text: string): [first: string, rest: string] {
  const first = /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;
  return [first, text.slice(first.length).trim()];
}

/** Figure first for the eye, label first for a screen reader. */
function Outcomes({ outcomes, className }: { outcomes: readonly Outcome[]; className: string | undefined }) {
  return (
    <dl className={cx(styles.outcomes, className)}>
      {outcomes.map((o) => (
        <div key={o.value} data-reveal data-short={o.value.length < 8 || undefined}>
          <dt>{o.label}</dt>
          <dd className={cx("display", styles.value)} style={vars({ "--chars": o.value.length })}>
            {o.value}
          </dd>
          <dd className={cx("hud", styles.source)}>Source: {o.source}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CaseStudy({ project }: { project: Project }) {
  const Art = projectArt[project.slug];
  const next = nextProject(project.slug);
  const NextArt = projectArt[next.slug];
  const [first, rest] = opening(project.overview);
  const [lead, ...others] = project.outcomes;

  return (
    <Stage className={styles.page} style={vars({ "--accent": `var(--color-${project.accent})` })}>
      <header className={styles.header}>
        <div className={cx(styles.window, "clip-arch")} aria-hidden="true">
          <div className={cx(styles.lip, "clip-arch")} />
          <div className={cx(styles.shade, "clip-arch")} />
          <div className={cx(styles.opening, "clip-arch")}>
            <div className={styles.art} data-deep="7" data-from="top">
              <Art />
            </div>
          </div>
        </div>
        <div className={styles.sill}>
          <Title project={project} as="h1" />
          <div className={styles.facts}>
            <p className={styles.tagline}>{project.tagline}</p>
            <p className={styles.summary}>{project.summary}</p>
            <dl className={cx("hud", styles.meta)}>
              <dt className="sr-only">Context</dt>
              <dd>{project.context}</dd>
              <dt className="sr-only">Period</dt>
              <dd>{project.period}</dd>
            </dl>
          </div>
        </div>
      </header>

      <div className={styles.body}>
        <Contents parts={PARTS} />

        <section id="overview" aria-labelledby="overview-title" className={cx("shell", styles.overview)}>
          <h2 id="overview-title" data-split className={cx("display", styles.statement)}>
            {first}
          </h2>
          {rest && (
            <p data-reveal className={styles.lead}>
              {rest}
            </p>
          )}
        </section>

        <section id="problem" aria-labelledby="problem-title" className={cx("shell", styles.problem)}>
          <h2 id="problem-title" data-split className={cx("display", styles.big)}>
            The problem
          </h2>
          <p data-reveal className={styles.passage}>
            {project.problem}
          </p>
        </section>

        {/* The answer and its plan stand on the project's own colour, under one arch as wide as the page. */}
        <div className={cx(styles.field, "on-wall")}>
          <div className={cx(styles.crown, "clip-arch-wide")} aria-hidden="true" />
          <section id="solution" aria-labelledby="solution-title" className={cx("shell", styles.solution)}>
            <h2 id="solution-title" data-split className={cx("display", styles.big)}>
              The solution
            </h2>
            <p data-reveal className={styles.passage}>
              {project.solution}
            </p>
          </section>
          <section id="architecture" aria-labelledby="architecture-title" className={cx("shell", styles.architecture)}>
            <h2 id="architecture-title" data-split className={cx("display", styles.statement)}>
              How the parts connect
            </h2>
            <ArchitectureDiagram architecture={project.architecture} />
          </section>
        </div>

        <section id="figure" aria-labelledby="figure-title" className={cx("shell", styles.demo)}>
          <h2 id="figure-title" className="sr-only">
            Try it
          </h2>
          <ProjectDemo slug={project.slug} />
        </section>

        <section id="build" aria-labelledby="build-title" className={cx("shell", styles.build)}>
          <h2 id="build-title" data-split className={cx("display", styles.statement)}>
            How it is built
          </h2>
          <ul className={styles.points}>
            {project.implementation.map((point) => (
              <li key={point} data-reveal>
                {point}
              </li>
            ))}
          </ul>
        </section>

        <section id="decisions" aria-labelledby="decisions-title" className={styles.decisions}>
          <div className="shell">
            <h2 id="decisions-title" data-split className={cx("display", styles.big)}>
              Decisions
            </h2>
            <ol className={styles.choices}>
              {project.decisions.map((d) => (
                <li key={d.choice} data-reveal>
                  <h3 className={cx("display", styles.choice)}>{d.choice}</h3>
                  <p className={styles.why}>{d.why}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="stack" aria-labelledby="stack-title" className={cx("shell", styles.stack)}>
          <h2 id="stack-title" className={cx("display", styles.small)}>
            Built with
          </h2>
          <ul data-reveal="fade" className={cx("display", styles.names)}>
            {project.stack.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>

        <section id="results" aria-labelledby="results-title" className={cx("shell", styles.results)}>
          {lead ? (
            <>
              <h2 id="results-title" data-split className={cx("display", styles.statement)}>
                Results
              </h2>
              <Outcomes outcomes={[lead]} className={styles.first} />
              {others.length > 0 && <Outcomes outcomes={others} className={styles.others} />}
              {project.caveat && (
                <p data-reveal className={styles.caveat}>
                  {project.caveat}
                </p>
              )}
            </>
          ) : (
            <>
              <h2 id="results-title" data-split className={cx("display", styles.big)}>
                No verified figures
              </h2>
              {project.caveat && (
                <p data-reveal className={styles.passage}>
                  {project.caveat}
                </p>
              )}
            </>
          )}
        </section>

        <section id="links" aria-labelledby="links-title" className={cx("shell", styles.links)}>
          <h2 id="links-title" className={cx("display", styles.small)}>
            Code and demo
          </h2>
          <ProjectLinks links={project.links} />
        </section>
      </div>

      <section aria-labelledby="next-title" className={styles.next} style={vars({ "--accent": `var(--color-${next.accent})` })}>
        <Link href={`/work/${next.slug}`} className={styles.nextLink}>
          <div className={styles.nextText}>
            <Title project={next} as="h2" id="next-title" />
            <p className={styles.nextNote}>{next.summary}</p>
            <p className={styles.nextAction}>
              Read the next case study
              <svg viewBox="0 0 28 20" aria-hidden="true" focusable="false">
                <path d="M1 10H26M18 2L26 10L18 18" />
              </svg>
            </p>
          </div>
          <div className={cx(styles.nextWindow, "clip-arch-wide")} aria-hidden="true">
            <div className={cx(styles.lip, "clip-arch-wide")} />
            <div className={cx(styles.shade, "clip-arch-wide")} />
            <div className={cx(styles.opening, "clip-arch-wide")}>
              <div className={styles.art} data-deep="5">
                <div className={styles.zoom}>
                  <NextArt />
                </div>
              </div>
            </div>
          </div>
        </Link>
      </section>
    </Stage>
  );
}
