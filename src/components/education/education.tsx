import { Fragment } from "react";
import { ActionLink } from "@/components/ui/action-link";
import { alsoBuilt, education, researchInterests } from "@/data/education";
import { sections } from "@/data/site";
import { cx } from "@/lib/utils";
import { EducationSection } from "./education-section";
import { Plate } from "./plate";
import { Thread } from "./thread";
import { drawings } from "./vignettes";
import styles from "./education.module.css";

const hour = sections.find((s) => s.id === "education")?.hour ?? sections[0]!.hour;

const entry: ReadonlyArray<{ term: string; items: readonly string[] }> = [
  { term: "Years", items: [education.years] },
  { term: "Coursework", items: education.coursework },
  { term: "Activities", items: education.activities },
  { term: "Languages", items: education.languages },
];

export function Education() {
  return (
    <EducationSection hour={hour}>
      <div className={styles.lamp} aria-hidden="true"><div /></div>

      <div className="shell">
        <div className={styles.spread}>
          <h2 id="education-title" className={cx("display", styles.headline)} data-split="">
            My degree, and <span className={styles.open}>the question I{"\u00a0"}keep asking</span>
          </h2>
          <figure className={styles.plate}>
            <Plate />
            <figcaption>How the window arch on this site is drawn: two guide circles, then five arcs a side.</figcaption>
          </figure>
          <div className={styles.entry}>
            <h3 className={cx("display", styles.degree)} data-reveal="">{education.degree}</h3>
            <p className={styles.school} data-reveal="">{education.school}, {education.place}</p>
            <dl className={styles.facts} data-reveal="">
              {entry.map((e) => (
                <div key={e.term}>
                  <dt className="hud">{e.term}</dt>
                  <dd>
                    {e.items.map((item, i) => (
                      <Fragment key={item}>
                        <span className={styles.item}>{item}{i < e.items.length - 1 && ","}</span>{" "}
                      </Fragment>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <svg className={styles.down} aria-hidden="true" focusable="false">
            <line x1="0" x2="0" y1="0" y2="100%" pathLength={1000} data-down="" />
          </svg>
        </div>

        <Thread />

        <div className={styles.back}>
          <div className={styles.interests}>
            <h3 className={cx("display", styles.heading)} data-split="">Research interests</h3>
            <ul data-reveal="">
              {researchInterests.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div className={styles.also}>
            <h3 className={cx("display", styles.heading)} data-split="">Also built</h3>
            {alsoBuilt.map((work) => {
              const Drawing = drawings[work.name];
              return (
                <article key={work.name} className={styles.work}>
                  {Drawing && <div className={styles.drawing} data-reveal="fade"><Drawing /></div>}
                  <div className={styles.words} data-reveal="">
                    <h4 className={cx("display", styles.name)}>{work.name}</h4>
                    <p>{work.did}</p>
                    <ActionLink href={work.href} tone="ink" className={styles.cta}>
                      {work.cta}<span className="sr-only">: {work.name}</span>
                    </ActionLink>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
      <div className={styles.leaves} aria-hidden="true" />
    </EducationSection>
  );
}
