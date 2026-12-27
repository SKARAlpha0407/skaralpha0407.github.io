"use client";
import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/animations/gsap-config";
import { useSectionReveals } from "@/animations/scroll-animations";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { getLenis } from "@/lib/scroll";
import styles from "../work.module.css";

interface Props {
  hour: number | undefined;
  labelledBy: string;
  children: ReactNode;
  after: ReactNode;
}

/** Time is counted in hundredths of the stage width: one unit of time moves the wall by about one unit. */
const HOLD = 24;
/** Scroll distance per unit of time, as a share of one hundredth of the width. */
const PACE = 0.92;
/** Drift per unit of time. The title is nearest to the viewer, the artwork furthest away. */
const DRIFT = { title: -0.15, sill: -0.03 } as const;
/** The same for the window's own layers, as a percentage of their width. */
const LAG = { lip: 0.014, art: 0.09 } as const;

/**
 * Section shell. On a wide screen the wall slides past sideways inside one pin,
 * with a pause at each window. Everywhere else, and with motion off, the same
 * markup is an ordinary column.
 */
export function WorkStage({ hour, labelledBy, children, after }: Props) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();
  const roomy = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const pinned = motion && roomy;

  useGSAP(
    () => {
      const stageEl = stage.current;
      const trackEl = track.current;
      if (!motion || !stageEl || !trackEl) return;
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", trackEl);
      const scenes = panels.filter((p) => p.querySelector("[data-window]"));

      if (!pinned) {
        // Stacked: titles slide a little across their window as it passes.
        scenes.forEach((scene, i) => {
          const from = i % 2 ? -1 : 1;
          gsap
            .timeline({ defaults: { ease: "none", duration: 1 }, scrollTrigger: { trigger: scene.querySelector("[data-window]"), start: "top bottom", end: "bottom top", scrub: true } })
            .fromTo(scene.querySelectorAll("[data-title]"), { x: () => from * stageEl.clientWidth * 0.03 }, { x: () => -from * stageEl.clientWidth * 0.03 }, 0)
            .fromTo(scene.querySelector('[data-layer="art"]'), { yPercent: -5 }, { yPercent: 5 }, 0);
        });
        return;
      }

      const unit = () => stageEl.clientWidth / 100;
      const offsets = panels.map((p) => p.offsetLeft / unit());
      const tl = gsap.timeline({ defaults: { ease: "none" } });
      /** The moment each panel stands still in the middle of its pause. */
      const stops = [0];
      let at = 0;
      offsets.slice(1).forEach((offset, i) => {
        const from = offsets[i] ?? 0;
        const distance = offset - from;
        tl.fromTo(trackEl, { x: () => -from * unit() }, { x: () => -offset * unit(), duration: distance, ease: "sine.inOut", immediateRender: false }, at);
        at += distance;
        stops.push(at + HOLD / 2);
        at += HOLD;
      });
      const total = at;

      // The opening text leaves at the same pace as the titles, so none of it lingers beside the first window.
      tl.fromTo(panels[0] ?? [], { x: 0 }, { x: () => total * DRIFT.title * unit(), duration: total }, 0);
      scenes.forEach((scene, i) => {
        const stop = stops[i + 1] ?? 0;
        const ahead = total - stop;
        const drift = (targets: Element[], perUnit: number) =>
          tl.fromTo(targets, { x: () => -stop * perUnit * unit() }, { x: () => ahead * perUnit * unit(), duration: total }, 0);
        drift(gsap.utils.toArray<Element>("[data-title]", scene), DRIFT.title);
        drift(gsap.utils.toArray<Element>("[data-sill]", scene), DRIFT.sill);
        (Object.keys(LAG) as Array<keyof typeof LAG>).forEach((name) => {
          tl.fromTo(gsap.utils.toArray<Element>(`[data-layer="${name}"]`, scene), { xPercent: -stop * LAG[name] }, { xPercent: ahead * LAG[name], duration: total }, 0);
        });
      });

      const pin = ScrollTrigger.create({
        trigger: stageEl,
        animation: tl,
        pin: true,
        start: "top top",
        end: () => `+=${Math.round(total * unit() * PACE)}`,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      });
      // Everything further down the page has to be measured after this pin adds its space.
      ScrollTrigger.sort();

      // Tabbing to something in a scene walks the wall to that scene.
      const onFocus = (e: FocusEvent) => {
        if (!(e.target instanceof HTMLElement) || !e.target.matches(":focus-visible")) return;
        const target = e.target;
        const i = panels.findIndex((p) => p.contains(target));
        const stop = stops[i];
        if (stop === undefined) return;
        const top = Math.round(pin.start + (stop / total) * (pin.end - pin.start)) + 1;
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(top, { duration: 0.8, force: true });
        else window.scrollTo({ top });
      };
      stageEl.addEventListener("focusin", onFocus);
      return () => stageEl.removeEventListener("focusin", onFocus);
    },
    { scope: root, dependencies: [motion, pinned], revertOnUpdate: true },
  );
  useSectionReveals(root);

  return (
    <section ref={root} id="work" data-hour={hour} aria-labelledby={labelledBy} className={styles.section}>
      <div ref={stage} className={styles.stage} data-pinned={pinned || undefined}>
        <div ref={track} className={styles.track}>
          {children}
        </div>
      </div>
      {after}
    </section>
  );
}
