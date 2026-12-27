"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";

/** As the hero scrolls, the sun and the name go down behind the lake (in the scene) and the text leaves with them. */
export function HeroMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();
  useGSAP(
    () => {
      if (!motion || !root.current) return;
      gsap.to("[data-hero-foot]", {
        opacity: 0,
        y: -50,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "+=45%", scrub: true },
      });
    },
    { scope: root, dependencies: [motion], revertOnUpdate: true },
  );
  return (
    <div ref={root} style={{ height: "100%" }}>
      {children}
    </div>
  );
}
