import Link from "next/link";
import type { Project } from "@/types";
import { internship } from "@/data/experience";
import { cx } from "@/lib/utils";
import styles from "../work.module.css";
import { Depth } from "./depth";
import { Stack } from "./stack";
import { Window } from "./window";

/** Unequal on purpose: the order in the data is the order of importance. */
const SHAPES = [
  { className: styles.toolWide, wide: true },
  { className: styles.toolTall, wide: false },
  { className: styles.toolLow, wide: true },
] as const;

/** Three windows standing on one ledge. */
export function Tools({ projects }: { projects: readonly Project[] }) {
  return (
    <div className={styles.tools}>
      <div className={styles.toolsIntro}>
        <h3 data-split className={cx("display", styles.toolsTitle)}>
          Three tools from my internship
        </h3>
        <p data-reveal>
          {internship.company}, {internship.start} to {internship.end}. There is no public code and I have no published figures, so these case studies explain the
          engineering instead.
        </p>
      </div>
      <ul className={styles.ledge}>
        {projects.map((project, i) => {
          const shape = SHAPES[i % SHAPES.length]!;
          return (
            <Depth as="li" key={project.slug} className={cx(styles.tool, shape.className)}>
              <Window slug={project.slug} wide={shape.wide} className={styles.toolWindow} />
              <div className={styles.toolText}>
                <h4 className={cx("display", styles.toolTitle)}>{project.title}</h4>
                <p>{project.summary}</p>
                <Stack items={project.stack} />
                <Link href={`/work/${project.slug}`} className={cx("hud", styles.toolLink)}>
                  Read the case study<span className="sr-only">: {project.title}</span>
                </Link>
              </div>
            </Depth>
          );
        })}
      </ul>
    </div>
  );
}
