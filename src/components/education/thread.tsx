import Link from "next/link";
import { projects } from "@/data/projects";
import { researchThread } from "@/data/education";
import { cx } from "@/lib/utils";
import { Compass } from "./compass";
import { leftPath, n, rightPath } from "./geometry";
import { EmptyPlot, Plot, plots } from "./plot";
import { GROUND, headGuides, innerLines, needle, openArch, penStop, shares, SHEET, threadLine } from "./thread-geometry";
import styles from "./thread.module.css";

const titleOf = (slug: string) => projects.find((p) => p.slug === slug)?.title ?? "";

/** Wide screens: one drawing for the whole argument. The ink is a single stroke that stops in the third arch. */
function Arcade() {
  const o = openArch;
  return (
    <svg viewBox={`0 0 ${SHEET} ${GROUND}`} className={styles.arcade} aria-hidden="true" focusable="false" data-arcade="">
      <g className={styles.chalk} transform={`translate(${n(o.x)} ${n(o.y)}) scale(${n(o.k)})`} data-guides="">
        <path d={openArch.outline} className={styles.guideLine} />
        {headGuides.circles.map((d) => <path key={d} d={d} />)}
        {headGuides.foils.map((d) => <path key={d} d={d} />)}
        <path d={headGuides.rays} />
        <path d="M0 -196V-104M-176 0H-60M60 0H190" />
      </g>
      {innerLines.map((d, i) => (
        <path key={d} d={d} pathLength={1000} className={styles.inner} data-inner={shares[i]?.join(" ")} />
      ))}
      <path d={threadLine} pathLength={1000} className={styles.ink} data-thread="" />
      <Compass needle={needle} pen={penStop} hinge={{ x: penStop.x - 46, y: penStop.y - 196 }} />
    </svg>
  );
}

/** Narrow screens: each arch is its own frame. The ink runs from the tip down both sides, then on to the next tip. */
function Frame({ open }: { open: boolean }) {
  return (
    <div className={styles.frame} aria-hidden="true">
      <svg viewBox="-152 -152 304 304" className={cx(styles.frameArt, styles.chalk)} focusable="false">
        {open && (
          <>
            <path d={`${leftPath(3000)}${rightPath(3000)}`} className={styles.guideLine} />
            {headGuides.circles.map((d) => <path key={d} d={d} />)}
            <path d={headGuides.rays} />
          </>
        )}
        {headGuides.foils.map((d) => <path key={d} d={d} className={open ? undefined : styles.faint} />)}
      </svg>
      {open ? null : (
        <div className={styles.inked} data-inked="">
          <svg viewBox="-152 -152 304 304" className={styles.frameArt} focusable="false">
            <path d={`${leftPath(3000, -6)}${rightPath(3000, -6)}`} className={styles.inner} />
            <path d={`${leftPath(3000)}${rightPath(3000)}`} className={styles.ink} />
          </svg>
        </div>
      )}
    </div>
  );
}

export function Thread() {
  return (
    <div className={styles.thread} data-thread-root="">
      <div className={styles.head}>
        <h3 className={cx("display", styles.title)} data-split="">One question, followed across two semesters</h3>
        <p className={styles.intro} data-reveal="">What I found in one semester became the question for the next.</p>
      </div>
      <Arcade />
      <ol className={styles.steps}>
        {researchThread.map((step) => {
          const open = step.slug === null;
          return (
            <li key={step.stage} className={cx(styles.step, open && styles.openStep)} data-step="">
              <div className={styles.bay}>
                <Frame open={open} />
                <div className={styles.question}>
                  <p className={cx("hud", styles.stage)}>{step.stage}</p>
                  <h4 className={cx("display", styles.ask)}>{step.question}</h4>
                </div>
                <div className={styles.view}>{step.slug ? <Plot spec={plots[step.slug]} /> : <EmptyPlot />}</div>
              </div>
              <div className={styles.finding} data-reveal="">
                <p>{step.finding}</p>
                {step.slug && (
                  <Link href={`/work/${step.slug}`} className={styles.more}>
                    Read the case study<span className="sr-only">: {titleOf(step.slug)}</span>
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
