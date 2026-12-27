"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useSectionReveals } from "@/animations/scroll-animations";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { cx } from "@/lib/utils";
import styles from "./education.module.css";

/** Every drawn line declares pathLength 1000, so one pair of dash values draws any of them. */
const HIDDEN = { strokeDasharray: "1000 2000", strokeDashoffset: 1002, opacity: 0 };
const all = (root: Element, selector: string) => gsap.utils.toArray<SVGElement>(selector, root);

/** Adds "draw this line" to a timeline. Opacity hides the dot a round cap leaves at the start. */
function draw(tl: gsap.core.Timeline, els: SVGElement[], at: number, duration: number, stagger = 0, ease = "none") {
  els.forEach((el, i) => {
    const t = at + i * stagger;
    tl.set(el, { opacity: 1 }, t).to(el, { strokeDashoffset: 0, duration, ease }, t);
  });
}

/** The plate is constructed in the order a draughtsman would: guides, foils, outline, then the engraving. */
function constructPlate(plate: Element) {
  const lines = all(plate, "[data-draw]");
  const part = (name: string) => lines.filter((l) => l.dataset.draw === name);
  const fades = all(plate, "[data-fade]");
  const rules = all(plate, "[data-rule]");
  const solids = all(plate, "[data-solid]");
  gsap.set(lines, HIDDEN);
  gsap.set(fades, { opacity: 0 });
  gsap.set(solids, { opacity: 0 });
  // Each engraved line is ruled outwards from the centre line.
  rules.forEach((r) => gsap.set(r, { scaleX: 0, svgOrigin: `0 ${r.dataset.rule}` }));

  const tl = gsap.timeline({ scrollTrigger: { trigger: plate, start: "top 88%", end: "bottom 98%", scrub: 0.8 } });
  draw(tl, part("axis"), 0, 0.12);
  draw(tl, part("spring"), 0.04, 0.16);
  draw(tl, part("guide"), 0.14, 0.22, 0.05);
  draw(tl, part("ray"), 0.32, 0.12);
  tl.to(fades, { opacity: 1, duration: 0.08, stagger: 0.012 }, 0.34);
  draw(tl, part("foil"), 0.36, 0.2, 0.035);
  draw(tl, part("outline"), 0.56, 0.26, 0.03);
  draw(tl, part("scene"), 0.62, 0.34);
  draw(tl, part("sill"), 0.8, 0.14);
  tl.to(solids, { opacity: 1, duration: 0.1, stagger: 0.012 }, 0.7);
  tl.to(rules, { scaleX: 1, duration: 0.14, stagger: { amount: 0.2 }, ease: "power1.out" }, 0.64);
}

export function EducationSection({ children, hour }: { children: ReactNode; hour: number }) {
  const ref = useRef<HTMLElement>(null);
  const motion = useMotionAllowed();
  useSectionReveals(ref);

  useGSAP(
    () => {
      const root = ref.current;
      if (!motion || !root) return;
      const plate = root.querySelector("[data-plate]");
      if (plate) constructPlate(plate);
      drawPlots(root);

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1120px)", () => inkArcade(root));
      mm.add("(max-width: 1119px)", () => inkFrames(root));
      return () => mm.revert();
    },
    { scope: ref, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <section ref={ref} id="education" data-hour={hour} aria-labelledby="education-title" className={cx(styles.page, "on-wall")}>
      {children}
    </section>
  );
}

/**
 * One pen: down the margin, over the two answered questions, and on to where the third arch stops.
 * The pace is set by hand, because each arch starts higher on the page than the one before.
 */
function inkArcade(root: HTMLElement) {
  const arcade = root.querySelector("[data-arcade]");
  const down = root.querySelector<SVGLineElement>("[data-down]");
  const thread = arcade?.querySelector<SVGPathElement>("[data-thread]");
  const compass = arcade?.querySelector<SVGGElement>("[data-compass]");
  if (!arcade || !down || !thread || !compass) return;
  const inner = all(arcade, "[data-inner]");

  gsap.set([down, thread, ...inner], HIDDEN);
  gsap.set(compass, { opacity: 0, rotation: -30, svgOrigin: compass.dataset.compass ?? "0 0" });

  const margin = gsap.timeline({ scrollTrigger: { trigger: down, start: "top 90%", end: "bottom 82%", scrub: 0.5 } });
  draw(margin, [down], 0, 1);

  // Percent of the window height that the drawing climbs while each part is inked.
  const LEAD = 26;
  const PACE = [16, 13] as const;
  const LAST = 9;
  const top = 82;
  const total = LEAD + PACE[0] + PACE[1] + LAST;
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: arcade, start: `top ${top}%`, end: `top ${top - total}%`, scrub: 0.7 },
  });
  // Each finished arch carries the shares of the stroke at which the pen enters and leaves it.
  const spans = inner.map((el) => (el.dataset.inner ?? "").split(" ").map(Number));
  const reach = (share: number) => ({ strokeDashoffset: 1000 * (1 - share) });
  tl.set(thread, { opacity: 1 }, 0).to(thread, { ...reach(spans[0]?.[0] ?? 0), duration: LEAD }, 0);
  let t = LEAD;
  inner.forEach((line, i) => {
    const pace = PACE[i] ?? LAST;
    tl.to(thread, { ...reach(spans[i]?.[1] ?? 1), duration: pace }, t);
    tl.set(line, { opacity: 1 }, t + 1).to(line, { strokeDashoffset: 0, duration: pace }, t + 1);
    t += pace;
  });
  tl.to(thread, { strokeDashoffset: 0, duration: LAST }, t);
  tl.to(compass, { opacity: 1, duration: 1.5 }, t + LAST - 4).to(compass, { rotation: 0, duration: 3 }, t + LAST - 3);
}

/** Narrow screens: the ink runs from each tip down both sides at the pace of the page. */
function inkFrames(root: HTMLElement) {
  gsap.utils.toArray<HTMLElement>("[data-inked]", root).forEach((ink) => {
    gsap.fromTo(
      ink,
      { clipPath: "inset(0% 0% 100% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ink, start: "top 74%", end: "bottom 84%", scrub: 0.5 } },
    );
  });
}

/** The measured lines are drawn once, when the reader gets to them. */
function drawPlots(root: HTMLElement) {
  gsap.utils.toArray<HTMLElement>("[data-step] figure", root).forEach((figure) => {
    const lines = all(figure, "[data-plot='line']");
    const areas = all(figure, "[data-plot='area']");
    gsap.set(lines, HIDDEN);
    gsap.set(areas, { opacity: 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: figure, start: "top 78%", once: true } });
    draw(tl, lines, 0, 0.9, 0.12, "power2.out");
    tl.to(areas, { opacity: 1, duration: 0.5 }, 0.55);
  });
}
