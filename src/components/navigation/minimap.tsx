"use client";
import { useEffect, useId, useRef, useState } from "react";
import { sections } from "@/data/site";
import { useMediaQuery } from "@/hooks/use-media-query";
import { CityMap } from "./city-map";
import { MAP_H, MAP_W, STOPS } from "./city-map-data";
import { MotionSwitch } from "./motion-switch";
import { placeOnRoute, subscribeStop, useCurrentSection } from "./route";
import styles from "./minimap.module.css";

/**
 * The section navigation on desktop: seven links standing on a map of one night's route.
 * It opens by itself over the first view. After that it waits as a small tab in the page
 * margin, so it never covers what someone is reading.
 */
export function Minimap() {
  const current = useCurrentSection();
  const arrow = useRef<SVGGElement>(null);
  const done = useRef<SVGPathElement>(null);
  /** null follows the page; true or false is the visitor's own choice. */
  const [choice, setChoice] = useState<boolean | null>(null);
  /** Keyboard focus inside keeps the map open, so focus is never lost when the page moves on. */
  const [inside, setInside] = useState(false);
  const shown = choice ?? (current === "top" || inside);
  const tab = useRef<HTMLButtonElement>(null);
  const fold = useRef<HTMLButtonElement>(null);
  const handOver = useRef(false);
  const plan = useId();

  /** The same condition as .corner in hud.module.css. */
  const wide = useMediaQuery("(min-width: 1024px) and (pointer: fine) and (min-height: 560px)");
  useEffect(() => (wide ? subscribeStop((stop) => placeOnRoute(stop, arrow.current, done.current)) : undefined), [wide]);

  // The two buttons replace each other, so focus moves with them.
  useEffect(() => {
    if (!handOver.current) return;
    handOver.current = false;
    (shown ? fold : tab).current?.focus({ preventScroll: true });
  }, [shown]);
  const toggle = () => {
    handOver.current = true;
    setChoice(!shown);
  };

  return (
    <>
      <button ref={tab} type="button" className={styles.tab} data-hidden={shown} aria-label="Show the map" aria-expanded={shown} aria-controls={plan} title="Show the map" onClick={toggle}>
        <svg viewBox="0 0 24 28" aria-hidden="true" focusable="false">
          <path d="M6 23C6 17 18 19 18 13S8 11 9 5" />
          <circle cx="6" cy="23" r="2.6" />
          <circle cx="18" cy="14" r="2.6" />
          <circle cx="9" cy="5" r="2.6" />
        </svg>
      </button>
      <div
        className={styles.unit}
        data-hidden={!shown}
        onFocus={(e) => e.target.matches(":focus-visible") && setInside(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setInside(false)}
      >
      <nav aria-label="Sections" className={styles.minimap}>
        <div className={styles.opening}>
          <div id={plan} className={styles.plan}>
            <CityMap active={current} arrowRef={arrow} doneRef={done} />
            <ol>
              {sections.map(({ id, label }) => (
                <li key={id} className={styles.stop} style={{ left: `${(STOPS[id][0] / MAP_W) * 100}%`, top: `${(STOPS[id][1] / MAP_H) * 100}%` }}>
                  <a href={`#${id}`} aria-current={id === current ? "location" : undefined} className={styles.link} onClick={() => setChoice(null)}>
                    <span className={styles.label}>{label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className={styles.sign} aria-hidden="true">
          {sections.find((s) => s.id === current)?.label}
        </p>
      </nav>
      <div className={styles.tools}>
        <MotionSwitch />
        <button
          ref={fold}
          type="button"
          className={styles.fold}
          aria-label="Hide the map"
          aria-expanded={shown}
          aria-controls={plan}
          title="Hide the map"
          onClick={toggle}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 6L8 11L13 6" />
          </svg>
        </button>
      </div>
      </div>
    </>
  );
}
