import { useId, type ReactNode } from "react";
import { education } from "@/data/education";
import { internship } from "@/data/experience";
import { sections, site } from "@/data/site";
import { cx } from "@/lib/utils";
import { AboutSection } from "./about-section";
import { Cornice, Dado, PaintedSun, PalmShadow, Parapet, StringCourse } from "./bands";
import { holeImage } from "./geometry";
import { GreatWindow } from "./great-window";
import { SameWindow, SmallWindow } from "./small-window";
import { GREAT, SMALL } from "./window-sizes";
import styles from "./about.module.css";

const holes = {
  great: holeImage(GREAT.hole.w, GREAT.hole.h),
  small: holeImage(SMALL.hole.w, SMALL.hole.h),
};
const hour = sections.find((s) => s.id === "about")?.hour ?? sections[0]!.hour;

const facts: ReadonlyArray<{ term: string; detail: string }> = [
  { term: "Based in", detail: site.city },
  { term: "Degree", detail: `${education.degree}, LNMIIT` },
  { term: "Graduating", detail: education.years.split(" to ")[1] ?? education.years },
  // site.availability is one line for the footer. The niche needs only its first sentence.
  { term: "Available", detail: (site.availability.split(". ")[0] ?? site.availability).replace(/^Available full-time/, "Full-time,") },
];

function Passage({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className} data-reveal="">
      <h3 className="display text-title">{title}</h3>
      <p className="mt-4">{children}</p>
    </div>
  );
}

export function About() {
  const honeycomb = useId();
  const stars = useId();
  return (
    <AboutSection hour={hour} holes={holes}>
      <div className={cx(styles.storey, styles.upper)}>
        <div className={styles.wall}>
          <PalmShadow className={styles.palm} />
        </div>
        <div className={styles.crownBands}>
          <div className={styles.band}><Parapet /></div>
          <div className={styles.band}><Cornice /></div>
        </div>
        <div className={styles.great} data-scene-window="">
          <GreatWindow />
        </div>

        <div className="shell">
          <div className={styles.upperText}>
            <h2 id="about-title" className="display text-headline" data-split="">
              <span className={styles.call}>Call me {site.preferredName}.</span>{" "}
              <span className={styles.rest}>I feed good systems bad input to see what breaks.</span>
            </h2>
            <div className={styles.passages}>
              <Passage title="At university, I broke things on purpose">
                In two university projects, one of them with a team, I took systems that looked good and damaged their input: typos, missing words, words they
                had never seen. BERT led on clean reviews, then FastText passed it once 30% of the words were unfamiliar. A
                score on clean data would have hidden that.
              </Passage>
              <Passage title="At work, I learned to define things first" className={styles.second}>
                From {internship.start.split(" ")[0]} to {internship.end} I built five applications for business users at{" "}
                {internship.company}, an IT consulting firm. The lesson I kept: agree on exact definitions first. I wrote
                down what each number meant, including what counts as a valid enquiry, before building the chart.
              </Passage>
            </div>
          </div>
        </div>
      </div>

      <div className={cx(styles.band, styles.courseBand)}><StringCourse /></div>

      <div className={cx(styles.storey, styles.lower)}>
        <div className={styles.wall} />
        <div className={cx(styles.small, styles.a)} data-scene-window=""><SameWindow as={honeycomb} /></div>
        <div className={cx(styles.small, styles.b)} data-scene-window=""><SmallWindow id={stars} screen="star" /></div>
        <div className={cx(styles.small, styles.c)} data-scene-window=""><SmallWindow id={honeycomb} screen="hex" /></div>

        <div className="shell">
          <div className={styles.lowerText}>
            <Passage title="Next, I want work that needs both" className={styles.next}>
              I am aiming for AI/ML engineering and forward deployed engineering. I care about retrieval and RAG, applied
              LLM systems, backend engineering and architecture, and testing run like research.
            </Passage>
            <div className={styles.niche}>
              <div aria-hidden="true" className={styles.nicheEdge} />
              <div aria-hidden="true" className={styles.nicheShade} />
              <div aria-hidden="true" className={styles.nicheBack}><PaintedSun className={styles.sun} /></div>
              <div aria-hidden="true" className={styles.nicheSill} />
              <dl className={styles.facts}>
                {facts.map((f) => (
                  <div key={f.term}>
                    <dt className="hud">{f.term}</dt>
                    <dd>{f.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div className={cx(styles.band, styles.dadoBand)}><Dado /></div>
    </AboutSection>
  );
}
