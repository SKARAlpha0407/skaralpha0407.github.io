"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";
import { Monogram } from "@/components/ui/monogram";
import { sections, site } from "@/data/site";
import { getLenis } from "@/lib/scroll";
import { startStory } from "@/lib/story-time";
import { cx } from "@/lib/utils";
import { Menu } from "./menu";
import { Minimap } from "./minimap";
import { MotionSwitch } from "./motion-switch";
import { subscribeStop } from "./route";
import { StoryClock } from "./story-clock";
import styles from "./hud.module.css";

/** Skip links jump. They do not take a scenic route. */
function jump(e: MouseEvent<HTMLAnchorElement>, el: HTMLElement | null) {
  if (!el) return;
  e.preventDefault();
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(el, { immediate: true, force: true });
  else el.scrollIntoView();
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

const AllWork = ({ className }: { className?: string }) => (
  <Link href="/#work" className={cx(styles.all, className)}>
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M18 10H3M9 3.5L2.5 10L9 16.5" />
    </svg>
    All work
  </Link>
);

/** Fixed over every page: home link, story clock, menu, and on desktop the city map. */
export function Hud() {
  const pathname = usePathname();
  const home = !pathname.startsWith("/work/");
  const travelled = useRef<HTMLSpanElement>(null);

  // The motion provider runs the story on "/". Preview pages hold the same sections at another address.
  useEffect(() => (home && pathname !== "/" ? startStory() : undefined), [home, pathname]);

  useEffect(
    () =>
      home
        ? subscribeStop((stop) => {
            if (travelled.current) travelled.current.style.transform = `scaleX(${(stop / (sections.length - 1)).toFixed(4)})`;
          })
        : undefined,
    [home],
  );

  return (
    <header>
      {home ? (
        <a href="#work" className={styles.skip} onClick={(e) => jump(e, document.getElementById("work"))}>
          Skip to work
        </a>
      ) : (
        <a href="#main" className={styles.skip} onClick={(e) => jump(e, document.querySelector("main"))}>
          Skip to the case study
        </a>
      )}

      <div className={styles.bar}>
        {home ? (
          <a href="#top" className={styles.home} aria-label={`${site.name}, back to the start`}>
            <Monogram className={styles.monogram} />
          </a>
        ) : (
          <Link href="/" className={styles.home} aria-label={`${site.name}, home`}>
            <Monogram className={styles.monogram} />
          </Link>
        )}
        <div className={styles.right}>
          {home ? <StoryClock /> : <AllWork className={styles.allInBar} />}
          <Menu key={home ? "home" : "work"} home={home} />
        </div>
        {home && (
          <span className={styles.track} aria-hidden="true">
            <span ref={travelled} />
          </span>
        )}
      </div>

      <div className={styles.corner} data-home={home}>
        {home ? (
          <Minimap />
        ) : (
          <>
            <AllWork />
            <MotionSwitch className={styles.motion} />
          </>
        )}
      </div>
    </header>
  );
}
