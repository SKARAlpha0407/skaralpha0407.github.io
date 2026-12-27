import Link from "next/link";
import type { CSSProperties } from "react";
import { internship, type ShippedApp } from "@/data/experience";
import { cx } from "@/lib/utils";
import { LedgerArt } from "./ledger-art";
import styles from "./ledger.module.css";

/** Colour of each strip. Apps with a case study use that project's accent. */
const STRIPS = ["lake", "marigold", "gulabi", "coral", "violet"] as const;

/** "Video-to-SOW" must not break at its hyphens. */
const keepHyphens = (name: string) => name.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className={styles.whole}>{part}</span> : part));

export function Ledger() {
  const apps: readonly ShippedApp[] = internship.apps;
  return (
    <div className={styles.ledger}>
      <header className={cx("shell", styles.head)}>
        <h3 className="display text-headline" data-reveal>
          What I shipped
        </h3>
        <p data-reveal>Listed by how much there is to say, not by date.</p>
      </header>
      <ul>
        {apps.map((app, i) => (
          <li key={app.name} className={styles.row} style={{ "--strip": `var(--color-${STRIPS[i]})` } as CSSProperties}>
            <span className={styles.strip} aria-hidden="true" />
            <div className={cx("shell", styles.inner)}>
              <span className={styles.window} aria-hidden="true">
                <LedgerArt index={i} className="clip-arch" />
              </span>
              <h4 className={cx("display", styles.name)}>{keepHyphens(app.name)}</h4>
              <div className={styles.facts}>
                <p>{app.did}</p>
                <p className={cx("hud", styles.stack)}>
                  <span className="sr-only">Built with </span>
                  {app.stack}
                </p>
                {app.slug && (
                  <Link href={`/work/${app.slug}`} className={cx("hud", styles.link)}>
                    Read the case study<span className="sr-only">: {app.name}</span>
                    <svg viewBox="0 0 26 12" aria-hidden="true" focusable="false">
                      <path d="M0 6H23M17.500 1L23 6L17.500 11" fill="none" stroke="currentColor" strokeWidth="2.200" />
                    </svg>
                  </Link>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
