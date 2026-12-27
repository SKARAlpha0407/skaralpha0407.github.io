import { ActionLink } from "@/components/ui/action-link";
import { projects } from "@/data/projects";
import { sections, site } from "@/data/site";
import { Scene } from "./showcase/scene";
import { Tools } from "./showcase/tools";
import { WorkStage } from "./showcase/work-stage";
import styles from "./work.module.css";

/**
 * Five windows on one wall, seen from the street. The first two are walked past
 * sideways; the three internship tools share a ledge further along.
 */
export function Work() {
  const [lead, second, ...tools] = projects;
  if (!lead || !second) return null;
  const hour = sections.find((s) => s.id === "work")?.hour;

  return (
    <WorkStage
      hour={hour}
      labelledBy="work-title"
      after={<Tools projects={tools} />}
    >
      <header className={styles.intro} data-panel>
        <h2 id="work-title" data-split className={`display ${styles.headline}`}>
          Two projects I benchmarked. Three tools I built at work.
        </h2>
        <div data-reveal className={styles.introNote}>
          <p className="text-lead">Each case study covers the problem, the design decisions, and the results I can back up.</p>
          <ActionLink href={site.github} tone="line">
            My code on GitHub
          </ActionLink>
        </div>
      </header>
      <Scene project={lead} layout="lead" />
      <Scene project={second} layout="through" />
    </WorkStage>
  );
}
