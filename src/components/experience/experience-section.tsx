"use client";
import { useRef, type ReactNode } from "react";
import { useSectionReveals } from "@/animations/scroll-animations";

interface Props {
  children: ReactNode;
  hour: number;
  className?: string;
}

/** Client shell: the standard entrances for this section. */
export function ExperienceSection({ children, hour, className }: Props) {
  const ref = useRef<HTMLElement>(null);
  useSectionReveals(ref);
  return (
    <section ref={ref} id="experience" data-hour={hour} aria-labelledby="experience-title" className={className}>
      {children}
    </section>
  );
}
