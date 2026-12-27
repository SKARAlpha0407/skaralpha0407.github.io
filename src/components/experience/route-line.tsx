"use client";
import { useId, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { clamp, lerp } from "@/lib/utils";
import { GATES, ROUTE, ROUTE_END, ROUTE_TOP, SHEET, VIEW_BOX } from "./route";
import styles from "./painting.module.css";

const SAMPLES = 480;
const FULL = SHEET.height + SHEET.border * 2;

/**
 * Signature moment. Scrolling draws the summer: a light leaves the sun, stays
 * level with the reader's eye, passes through one gate for each month and stops
 * at the lake. Without motion the finished route is shown.
 */
export function RouteLine({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();
  const motion = useMotionAllowed();

  useGSAP(
    () => {
      const svg = ref.current;
      const sheet = svg?.closest<HTMLElement>("[data-sheet]");
      const strokes = svg?.querySelectorAll<SVGPathElement>("[data-line]");
      const light = svg?.querySelector<SVGGElement>("[data-light]");
      const path = strokes?.[0];
      if (!motion || !svg || !sheet || !strokes || !path || !light) return;

      // Where is the route at a given height? Sampled once, on first use, in the drawing's own units.
      const total = path.getTotalLength();
      let sampled: DOMPoint[] | null = null;
      const sample = () => (sampled ??= Array.from({ length: SAMPLES + 1 }, (_, i) => path.getPointAtLength((i / SAMPLES) * total)));
      const lamps = gsap.utils.toArray<SVGElement>("[data-lit]", sheet);

      const draw = (y: number) => {
        const points = sample();
        let lo = 0;
        let hi = SAMPLES;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (points[mid]!.y < y) lo = mid;
          else hi = mid;
        }
        const a = points[lo]!;
        const b = points[hi]!;
        const t = clamp((y - a.y) / Math.max(0.001, b.y - a.y), 0, 1);
        // Every stroke declares pathLength 1000.
        const offset = String(1000 - ((lo + t) / SAMPLES) * 1000);
        strokes.forEach((s) => (s.style.strokeDashoffset = offset));
        light.setAttribute("transform", `translate(${lerp(a.x, b.x, t).toFixed(1)} ${lerp(a.y, b.y, t).toFixed(1)})`);
        lamps.forEach((lamp, i) => lamp.toggleAttribute("data-dark", y < (GATES[i]?.base ?? 0) - 90));
      };

      const at = (y: number) => () => `top+=${((y + SHEET.border) / FULL) * sheet.offsetHeight} 60%`;
      const state = { y: ROUTE_TOP };
      strokes.forEach((s) => (s.style.strokeDasharray = "1000 1000"));
      // The start needs one point. The other 480 wait until the picture is reached.
      const first = path.getPointAtLength(0);
      strokes.forEach((s) => (s.style.strokeDashoffset = "1000"));
      light.setAttribute("transform", `translate(${first.x.toFixed(1)} ${first.y.toFixed(1)})`);
      lamps.forEach((lamp) => lamp.toggleAttribute("data-dark", true));
      gsap.to(state, {
        y: ROUTE_END.y,
        ease: "none",
        onUpdate: () => draw(state.y),
        scrollTrigger: { trigger: sheet, start: at(ROUTE_TOP), end: at(ROUTE_END.y), scrub: 0.5, invalidateOnRefresh: true },
      });
      // The picture is heavy to paint, so its layers are only promoted while the light is on screen.
      ScrollTrigger.create({ trigger: sheet, start: "top bottom", end: "bottom top", onToggle: (self) => sheet.toggleAttribute("data-live", self.isActive) });

      return () => {
        strokes.forEach((s) => s.removeAttribute("style"));
        light.setAttribute("transform", `translate(${ROUTE_END.x} ${ROUTE_END.y})`);
        lamps.forEach((lamp) => lamp.removeAttribute("data-dark"));
        sheet.removeAttribute("data-live");
      };
    },
    { scope: ref, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <svg ref={ref} viewBox={VIEW_BOX} className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}dots`} gradientUnits="userSpaceOnUse" x1="0" y1="1000" x2="0" y2="1090">
          <stop stopColor="var(--color-ink-900)" />
          <stop offset="1" stopColor="var(--color-cream)" />
        </linearGradient>
        <radialGradient id={`${id}halo`}>
          <stop offset=".2" stopColor="var(--color-cream)" stopOpacity=".95" />
          <stop offset=".5" stopColor="var(--color-marigold)" stopOpacity=".45" />
          <stop offset="1" stopColor="var(--color-marigold)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={ROUTE} className={styles.ahead} stroke={`url(#${id}dots)`} />
      <path d={ROUTE} data-line pathLength={1000} className={styles.casing} />
      <path d={ROUTE} data-line pathLength={1000} className={styles.thread} />
      <g data-light transform={`translate(${ROUTE_END.x} ${ROUTE_END.y})`}>
        <circle r="62" fill={`url(#${id}halo)`} />
        <circle r="17" fill="var(--color-ink-900)" />
        <circle r="12" fill="var(--color-marigold)" />
        <circle r="5.5" fill="var(--color-cream)" />
      </g>
    </svg>
  );
}
