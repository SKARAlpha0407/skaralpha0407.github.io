"use client";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { scrollToSection, setLenis } from "@/lib/scroll";
import { measureStory, startStory } from "@/lib/story-time";

/** Owns the single animation loop: GSAP's ticker drives Lenis, Lenis updates ScrollTrigger. */
export function MotionProvider({ children }: { children: ReactNode }) {
  const motion = useMotionAllowed();
  const pathname = usePathname();

  useEffect(() => {
    if (!motion) return;
    const lenis = new Lenis({ lerp: 0.11, anchors: false, stopInertiaOnNavigate: true });
    const raf = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    setLenis(lenis);
    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, [motion]);

  useEffect(() => {
    if (!document.getElementById("top")) return;
    const stop = startStory();
    ScrollTrigger.addEventListener("refresh", measureStory);
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ScrollTrigger.removeEventListener("refresh", measureStory);
      stop();
    };
  }, [pathname]);

  // Same-page anchors go through one scroller, with focus. Modified clicks are left alone.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || a.target) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      if (!document.getElementById(url.hash.slice(1))) return;
      e.preventDefault();
      scrollToSection(url.hash.slice(1));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return children;
}
