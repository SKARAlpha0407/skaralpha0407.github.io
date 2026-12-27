"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { gsap } from "@/animations/gsap-config";
import { Monogram } from "@/components/ui/monogram";
import { sections, site } from "@/data/site";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { getLenis, scrollToSection } from "@/lib/scroll";
import { formatHour } from "@/lib/utils";
import type { SectionId } from "@/types";
import { CityMap } from "./city-map";
import { MotionSwitch } from "./motion-switch";
import { getStop, placeOnRoute, useCurrentSection } from "./route";
import styles from "./menu.module.css";

/** On a case study the map shows the stop it belongs to. */
const WORK = sections.findIndex((s) => s.id === "work");

export function Menu({ home }: { home: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const arrow = useRef<SVGGElement>(null);
  const done = useRef<SVGPathElement>(null);
  /** The arrow's place on the big map, in stops. */
  const place = useRef({ stop: 0 });
  /** Section picked in the menu: focus goes there instead of back to the button. */
  const target = useRef<SectionId | null>(null);
  const [open, setOpen] = useState(false);
  const motion = useMotionAllowed();
  const current = useCurrentSection();
  /** The row under the pointer or focus: the map previews it. */
  const [looking, setLooking] = useState<SectionId | null>(null);

  /** The gate opening or closing. Only one runs at a time. */
  const gate = useRef<gsap.core.Timeline | null>(null);
  const travel = (stop: number) => {
    const draw = () => placeOnRoute(place.current.stop, arrow.current, done.current);
    if (motion) gsap.to(place.current, { stop, duration: 0.9, ease: "power3.out", overwrite: true, onUpdate: draw });
    else {
      gsap.killTweensOf(place.current);
      place.current.stop = stop;
      draw();
    }
  };
  const restingStop = () => (home ? getStop() : WORK);
  const look = (id: SectionId | null) => {
    setLooking(id);
    travel(id ? sections.findIndex((s) => s.id === id) : restingStop());
  };

  const show = () => {
    const el = dialog.current;
    if (!el || el.open) return;
    target.current = null;
    setLooking(null);
    el.showModal();
    setOpen(true);
    getLenis()?.stop();
    gsap.killTweensOf(place.current);
    place.current.stop = restingStop();
    placeOnRoute(place.current.stop, arrow.current, done.current);
    if (!motion) return;
    const q = gsap.utils.selector(el);
    // The gate: one arch inside another, each a coat of paint, until the last one is the wall itself.
    gate.current = gsap
      .timeline()
      .fromTo(q("[data-arch]"), { scaleX: 0.08, scaleY: 0 }, { scaleX: 1, scaleY: 1, duration: 0.85, ease: "power3.inOut", stagger: 0.075 })
      .fromTo(q("[data-name]"), { yPercent: 112 }, { yPercent: 0, duration: 0.8, stagger: 0.04 }, 0.62)
      .fromTo(q("[data-late]"), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "none" }, 0.85)
      .fromTo(q("[data-plan]"), { yPercent: 104 }, { yPercent: 0, duration: 1.1 }, 0.6);
  };

  const finish = () => dialog.current?.close();
  const hide = () => {
    const el = dialog.current;
    if (!el?.open) return;
    getLenis()?.start();
    if (!motion) return finish();
    const q = gsap.utils.selector(el);
    gate.current?.kill();
    gate.current = gsap
      .timeline({ onComplete: finish })
      .to(q("[data-inside]"), { opacity: 0, duration: 0.18, ease: "none" })
      .to(q("[data-arch]"), { scaleX: 0.08, scaleY: 0, duration: 0.55, ease: "power3.inOut", stagger: { each: 0.05, from: "end" } }, 0.06);
  };

  /** Runs however the dialog closed, including the browser closing it by itself. */
  const onClose = () => {
    gate.current?.kill();
    setOpen(false);
    gsap.set(gsap.utils.selector(dialog)("[data-arch], [data-name], [data-late], [data-plan], [data-inside]"), { clearProps: "all" });
    const el = target.current && document.getElementById(target.current);
    if (!el) return;
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  };

  const go = (e: MouseEvent<HTMLAnchorElement>, id: SectionId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!home) return finish();
    e.preventDefault();
    target.current = id;
    hide();
    scrollToSection(id);
  };

  // Turning motion off mid-flight, or leaving the page, puts everything at rest.
  useEffect(
    () => () => {
      gate.current?.revert();
      gate.current = null;
    },
    [motion],
  );
  // Hold the page still. Switching motion back on in the open menu makes a new Lenis, so stop that one too.
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => getLenis()?.stop());
    return () => {
      cancelAnimationFrame(id);
      getLenis()?.start();
    };
  }, [open, motion]);
  useEffect(() => {
    const p = place.current;
    return () => gsap.killTweensOf(p);
  }, []);

  return (
    <>
      <button type="button" className={styles.button} aria-haspopup="dialog" aria-expanded={open} onClick={show}>
        <svg className={styles.gate} viewBox="0 0 20 24" aria-hidden="true" focusable="false">
          <path d="M1.5 23V9.5C1.5 7.6 2.6 7 3.6 6.8C3.8 4.8 5.4 3.8 7 4C7.7 2.9 9.3 2.8 10 1C10.7 2.8 12.3 2.9 13 4C14.6 3.8 16.2 4.8 16.4 6.8C17.4 7 18.5 7.6 18.5 9.5V23Z" />
          <path d="M10 8V23" />
        </svg>
        Menu
      </button>

      <dialog
        ref={dialog}
        className={styles.menu}
        aria-label="Menu"
        data-lenis-prevent=""
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        onClose={onClose}
      >
        <div className={styles.arches} aria-hidden="true">
          <span data-arch="" className={styles.ink} />
          <span data-arch="" className={styles.marigold} />
          <span data-arch="" className={styles.gulabi} />
          <span data-arch="" className={styles.wall} />
        </div>

        <div data-inside="" className={styles.inside}>
          <Monogram className={styles.mark} />
          <button type="button" className={styles.close} onClick={hide}>
            <svg className={styles.cross} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <path d="M3 3L17 17M17 3L3 17" />
            </svg>
            Close
          </button>

          <nav aria-label="All sections">
            <ol className={styles.names} onPointerLeave={() => look(null)}>
              {sections.map(({ id, label, hour }) => {
                const here = home && id === current;
                const inner = (
                  <>
                    <span data-late="" className={styles.hour}>
                      {formatHour(hour)}
                    </span>{" "}
                    <span className={styles.mask}>
                      <span data-name="" className={styles.name}>
                        {label}
                      </span>
                    </span>
                    {here && (
                      <span data-late="" className={styles.here}>
                        <svg viewBox="0 0 12 14" aria-hidden="true" focusable="false">
                          <path d="M12 7L0 14L3 7L0 0Z" />
                        </svg>
                        <span aria-hidden="true">You are here</span>
                      </span>
                    )}
                  </>
                );
                const shared = {
                  className: styles.row,
                  onClick: (e: MouseEvent<HTMLAnchorElement>) => go(e, id),
                  onPointerEnter: () => look(id),
                  onFocus: () => look(id),
                };
                return (
                  <li key={id}>
                    {home ? (
                      <a href={`#${id}`} aria-current={here ? "location" : undefined} {...shared}>
                        {inner}
                      </a>
                    ) : (
                      <Link href={`/#${id}`} {...shared}>
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <div data-late="" className={styles.foot}>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={site.github} target="_blank" rel="noopener noreferrer">
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <MotionSwitch explain />
          </div>

          <div className={styles.window} aria-hidden="true">
            <div data-plan="">
              <CityMap active={looking ?? (home ? current : "work")} arrowRef={arrow} doneRef={done} detail />
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
