"use client";
import type { RefObject } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "./gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";

/**
 * Standard entrances for a section.
 *   data-split          headline: lines rise out of a mask
 *   data-reveal         block: rises 28px and fades
 *   data-reveal="fade"  fades only
 * Content is visible by default and only animated when motion is allowed.
 */
export function useSectionReveals(root: RefObject<HTMLElement | null>): void {
  const motion = useMotionAllowed();
  useGSAP(
    () => {
      if (!motion || !root.current) return;
      const splits: SplitText[] = [];

      gsap.utils.toArray<HTMLElement>("[data-split]", root.current).forEach((el) => {
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 108,
              duration: 1.1,
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            }),
        });
        splits.push(split);
      });

      const blocks = gsap.utils.toArray<HTMLElement>("[data-reveal]", root.current);
      if (blocks.length) {
        const y = (_: number, el: HTMLElement) => (el.dataset.reveal === "fade" ? 0 : 28);
        gsap.set(blocks, { opacity: 0, y });
        ScrollTrigger.batch(blocks, {
          start: "top 90%",
          once: true,
          onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, overwrite: true, clearProps: "transform,opacity" }),
        });
      }
      return () => splits.forEach((s) => s.revert());
    },
    { scope: root, dependencies: [motion], revertOnUpdate: true },
  );
}
