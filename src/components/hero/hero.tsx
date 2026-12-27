import { ActionLink } from "@/components/ui/action-link";
import { site } from "@/data/site";
import { HeroMotion } from "./hero-motion";
import styles from "./hero.module.css";

const words = ["Shreyas", "Kumar", "Rai"];

/** The name is a real <h1>. When the scene is live it is redrawn in the sky at the same place and size. */
export function Hero() {
  return (
    <section id="top" data-hour="18.4" data-scene-window className={styles.hero} aria-labelledby="hero-title">
      <HeroMotion>
        <div className={styles.stage} data-hero-stage>
          <h1 id="hero-title" className={styles.title} data-scene-title aria-label={site.name}>
            {words.map((word) => (
              <span key={word} className={styles.word} data-line={word} aria-hidden="true">
                {word}
                <i data-baseline className={styles.baseline} />
              </span>
            ))}
          </h1>
          <div className={styles.foot} data-hero-foot>
            <p className={styles.statement}>I build AI search and language-model tools, then find out where they break.</p>
            <div className={styles.side}>
              <p className={styles.role}>
                AI/ML and forward deployed engineer in {site.city}. {site.availability}
              </p>
              <div className={styles.actions}>
                <ActionLink href="#work" magnetic>
                  See the work
                </ActionLink>
                <ActionLink href="#contact" tone="line">
                  Contact me
                </ActionLink>
              </div>
            </div>
          </div>
        </div>
      </HeroMotion>
    </section>
  );
}
