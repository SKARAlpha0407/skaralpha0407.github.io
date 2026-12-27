"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useSectionReveals } from "@/animations/scroll-animations";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { cx } from "@/lib/utils";
import styles from "./about.module.css";

interface Props {
  children: ReactNode;
  hour: number;
  /** CSS mask images for the two window sizes. */
  holes: { great: string; small: string };
}

/**
 * Client shell for the section. Signature moment: when the main window arrives,
 * the white paint around it draws itself, from the arch outwards and down.
 */
export function AboutSection({ children, hour, holes }: Props) {
  const ref = useRef<HTMLElement>(null);
  const motion = useMotionAllowed();
  useSectionReveals(ref);

  useGSAP(
    () => {
      if (!motion || !ref.current) return;
      const great = ref.current.querySelector<SVGSVGElement>("[data-great]");
      if (!great) return;
      const lines = gsap.utils.toArray<SVGPathElement>("[data-paint='line']", great);
      const blooms = gsap.utils.toArray<SVGElement>("[data-paint='bloom']", great);
      // Every line declares pathLength 1000. GSAP rounds dash offsets to whole pixels, so a length of 1 would jump, not draw.
      gsap.set(lines, { strokeDasharray: "1000 2000", strokeDashoffset: 1002, opacity: 0 });
      gsap.set(blooms, { scale: 0, rotation: -50, transformOrigin: "50% 50%" });

      // Delay each stroke by how far down the window it starts, so both sides are painted at one pace.
      const box = great.getBoundingClientRect();
      const depth = (el: SVGElement) => gsap.utils.clamp(0, 1, (el.getBoundingClientRect().top - box.top - box.height * 0.28) / (box.height * 0.5));
      const tl = gsap.timeline({ scrollTrigger: { trigger: great, start: "top 25%", once: true } });
      lines.forEach((el) => {
        const long = el.getBoundingClientRect().height > box.height * 0.3;
        const at = long ? 0 : depth(el) * 2.3 + 0.35;
        tl.set(el, { opacity: 1 }, at).to(el, { strokeDashoffset: 0, duration: long ? 3 : 0.8, ease: long ? "power1.inOut" : "power2.out" }, at);
      });
      blooms.forEach((el) => tl.to(el, { scale: 1, rotation: 0, duration: 0.9, ease: "back.out(1.7)" }, depth(el) * 2.3 + 0.75));
      tl.set(lines, { clearProps: "strokeDasharray,strokeDashoffset,opacity" });
    },
    { scope: ref, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <section
      ref={ref}
      id="about"
      data-hour={hour}
      aria-labelledby="about-title"
      className={cx(styles.about, "on-wall")}
      style={{ "--hole-great": holes.great, "--hole-small": holes.small } as CSSProperties}
    >
      {children}
    </section>
  );
}
