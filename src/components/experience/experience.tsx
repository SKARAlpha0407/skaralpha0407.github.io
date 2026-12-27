import { internship } from "@/data/experience";
import { sections } from "@/data/site";
import { cx } from "@/lib/utils";
import { ExperienceSection } from "./experience-section";
import styles from "./experience.module.css";
import { Ledger } from "./ledger";
import sheet from "./painting.module.css";
import { Rooftops } from "./rooftops";
import { RouteLine } from "./route-line";
import { PaintingBackdrop, PaintingGates } from "./summer-painting";

const { role, company, companyNote, start, end, months, summary, practices } = internship;
const hour = sections.find((s) => s.id === "experience")?.hour ?? 23;

/**
 * Seen from a roof at night, one daylit page hangs over the city: the summer of
 * the internship, painted month by month. The five applications are listed
 * separately, because nobody recorded which month each one was built in.
 */
export function Experience() {
  return (
    <ExperienceSection hour={hour} className={styles.experience}>
      <div className={styles.window} data-scene-window>
        <div className={cx("shell", styles.words)}>
          <h2 id="experience-title" data-split className={cx("display", styles.headline)}>
            <span className={cx("text-sunset", styles.first)}>One summer,</span> <span>five applications</span>
          </h2>
          <p className="text-lead font-semibold" data-reveal>
            {company}, {start} to {end}
          </p>
        </div>
        <Rooftops />
      </div>

      <div className={styles.ground}>
        <div className={cx("shell", styles.summer)}>
          <figure className={cx(sheet.sheet, styles.painting)} data-sheet>
            <PaintingBackdrop />
            <RouteLine />
            <PaintingGates />
            <ol className={cx("display", sheet.months)} aria-label="Months of the internship">
              {months.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ol>
          </figure>

          <div className={styles.side}>
            <div className={styles.track}>
              <div className={styles.role}>
                <h3 className={cx("display", styles.roleName)} data-reveal>
                  {role}
                </h3>
                <p className="hud" data-reveal>
                  {company}, {companyNote}
                </p>
                <p className="text-lead" data-reveal>
                  {summary}
                </p>
              </div>
            </div>

            <div className={styles.practices}>
              <h3 className="display text-title" data-reveal>
                How I worked
              </h3>
              <ul>
                {practices.map((p) => (
                  <li key={p} data-reveal>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <Ledger />
      </div>
    </ExperienceSection>
  );
}
