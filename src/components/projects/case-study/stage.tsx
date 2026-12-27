"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useSectionReveals } from "@/animations/scroll-animations";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";

/** The page's <main>. Holds the standard entrances and lets artwork sit deeper than the frame around it. */
export function Stage({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const root = useRef<HTMLElement>(null);
  const motion = useMotionAllowed();
  useSectionReveals(root);

  useGSAP(
    () => {
      if (!motion) return;
      gsap.utils.toArray<HTMLElement>("[data-deep]", root.current).forEach((el) => {
        const depth = Number(el.dataset.deep);
        const header = el.dataset.from === "top";
        gsap.fromTo(
          el,
          { yPercent: header ? 0 : -depth },
          { yPercent: depth, ease: "none", scrollTrigger: { trigger: el.parentElement, start: header ? "top top" : "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } },
        );
      });
    },
    { scope: root, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <main ref={root} id="main" className={className} style={style}>
      {children}
    </main>
  );
}
