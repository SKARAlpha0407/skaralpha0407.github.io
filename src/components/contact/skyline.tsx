"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { palace, PALACE } from "./palace";
import { growPalm, type PalmOptions } from "./palm";
import styles from "./skyline.module.css";

interface Rooted extends PalmOptions {
  /** Where the trunk meets the ground, in the grove's own units. */
  x: number;
  /** Left out on phones, where it would stand in front of the palace. */
  wideOnly?: boolean;
}

/** On the left only: the scene behind already has a tall palm on the right. */
const GROVE: readonly Rooted[] = [
  { seed: 7, x: 96, height: 640, lean: 112, frond: 262 },
  { seed: 21, x: 292, height: 400, lean: 30, frond: 200, wideOnly: true },
];

/** The palms are 200 KB of path data, so they are grown in the browser, and only once the end of the page is near. */
function Grove() {
  const ref = useRef<SVGSVGElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setReady(true);
        io.disconnect();
      },
      { rootMargin: "1600px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const grown = useMemo(() => (ready ? GROVE.map((p) => ({ x: p.x, wideOnly: p.wideOnly, ...growPalm(p) })) : []), [ready]);
  return (
    <svg ref={ref} className={styles.grove} viewBox="0 0 640 860" focusable="false" data-rise="1">
      {grown.map((p) => (
        <g key={p.x} transform={`translate(${p.x} 862)`} className={p.wideOnly ? styles.wideOnly : undefined}>
          <path d={p.trunk} />
          <path d={p.crown} />
        </g>
      ))}
    </svg>
  );
}

/** The city in the foreground of the last scene. Decorative. Palms and palace rise at different speeds as the page ends. */
export function Skyline() {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || !motion) return;
      const end = { trigger: root.parentElement, start: "top bottom", end: "bottom bottom", scrub: true, invalidateOnRefresh: true };
      gsap.utils.toArray<SVGElement>("[data-rise]", root).forEach((el) => {
        const depth = Number(el.dataset.rise);
        gsap.from(el, { y: () => window.innerHeight * 0.34 * depth, ease: "none", scrollTrigger: end });
      });
    },
    { scope: ref, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={styles.skyline} aria-hidden="true">
      <svg className={styles.palace} viewBox={`0 0 ${PALACE.width} ${PALACE.height}`} focusable="false" data-rise="0.45">
        {palace.walls.map((d) => (
          <path key={d.slice(0, 24)} fillRule="evenodd" d={d} />
        ))}
        <path d={palace.trim} />
        <path d={palace.tower} className={styles.wideOnly} />
      </svg>
      <Grove />
    </div>
  );
}
