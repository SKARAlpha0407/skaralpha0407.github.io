import type { Project } from "@/types";
import { ActionLink } from "@/components/ui/action-link";
import { cx, firstSentence } from "./text";
import styles from "../work.module.css";
import { Depth } from "./depth";
import { Stack } from "./stack";
import { Window } from "./window";

/** The first word on its own line, the rest below it. One-word titles stay on one line. */
function Title({ text }: { text: string }) {
  const cut = text.indexOf(" ");
  if (cut < 0) return <span className={styles.line}>{text}</span>;
  return (
    <>
      <span className={styles.line}>{text.slice(0, cut)}</span> <span className={styles.line}>{text.slice(cut + 1)}</span>
    </>
  );
}

/**
 * One project, one screen. The title runs straight through the window. It is set
 * three times in the same place: behind everything in cream, on the stone in ink,
 * and in the opening in cream again. The arches cut between the three, so a letter
 * changes colour exactly where it crosses the stone.
 */
export function Scene({ project, layout }: { project: Project; layout: "lead" | "through" }) {
  const outcome = project.outcomes[0];
  const titleId = `work-${project.slug}`;
  const copy = (place: string | undefined) => (
    <div className={cx(styles.copy, place)} aria-hidden="true">
      <div className={cx("display", styles.title)} data-title>
        <Title text={project.title} />
      </div>
    </div>
  );
  return (
    <Depth as="article" labelledBy={titleId} className={cx(styles.scene, styles[layout])} forwardClicks>
      <div className={styles.view}>
        <h3 id={titleId} className={cx("display", styles.title)} data-title>
          <Title text={project.title} />
        </h3>
        <Window slug={project.slug} className={styles.sceneWindow} onStone={copy(styles.copyOnStone)} inOpening={copy(styles.copyInOpening)} />
      </div>

      {outcome && (
        <div className={styles.sill} data-sill>
          <p className={styles.figure}>{outcome.value}</p>
          <div className={styles.figureText}>
            <p className={styles.figureLabel}>{outcome.label}</p>
            <p className={styles.figureSource}>
              {outcome.source}. {project.caveat && firstSentence(project.caveat)}
            </p>
          </div>
        </div>
      )}

      <p className={styles.problem}>{firstSentence(project.problem)}</p>
      <div className={styles.facts}>
        <p className={cx("hud", styles.context)}>
          <span>{project.tagline}.</span>{" "}
          <span>
            {project.context}, {project.period}
          </span>
        </p>
        <Stack items={project.stack} />
        <ActionLink href={`/work/${project.slug}`} tone={layout === "lead" ? "solid" : "line"} magnetic={layout === "lead"} data-project-link="">
          Read the case study<span className="sr-only">: {project.title}</span>
        </ActionLink>
      </div>
    </Depth>
  );
}
