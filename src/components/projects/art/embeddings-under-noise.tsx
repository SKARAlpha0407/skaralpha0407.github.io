"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { grainLayers, marks, spindrift } from "./embeddings-page";
import styles from "./embeddings-art.module.css";

const drifts = [0, 1, 2] as const;

/** Embeddings under noise: a page of text wearing away into blown sand. */
export default function Art() {
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !motion) return;
      const wind = gsap
        .timeline({ paused: true, repeat: -1, yoyo: true, defaults: { duration: 9, ease: "sine.inOut" } })
        .to('[data-drift="1"]', { x: 10, y: -4 }, 0)
        .to('[data-drift="2"]', { x: 34, y: -15 }, 0);
      const io = new IntersectionObserver((entries) => (entries.at(-1)?.isIntersecting ? wind.play() : wind.pause()));
      io.observe(el);
      return () => io.disconnect();
    },
    { scope: root, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <div ref={root} aria-hidden="true" className={styles.art}>
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" focusable="false">
        <path className={styles.marigold} d={marks.marigold} />
        <path className={styles.coral} d={marks.coral} />
        {drifts.map((n) => (
          <g key={n} data-drift={n} className={styles.grains}>
            {grainLayers.filter((l) => l.drift === n).map((l) => (
              <path key={`${l.tone}${l.size}`} className={styles[l.tone]} d={l.d} strokeWidth={l.size} />
            ))}
          </g>
        ))}
      </svg>
      <svg className={styles.dunes} viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" focusable="false">
        <path className={styles.farLit} d="M300 401C560 330 800 236 960 168 1060 126 1130 96 1200 88 1330 112 1450 180 1600 206V401Z" />
        <path className={styles.farShade} d="M1200 88C1150 140 1230 180 1150 240 1080 292 1010 330 1000 401H1600V206C1450 180 1330 112 1200 88Z" />
        <g data-drift={1} className={styles.grains}>
          {spindrift.map((d, i) => <path key={i} className={styles.gulabi} d={d} strokeWidth={7 - i * 1.8} />)}
        </g>
        <path className={styles.nearLit} d="M0 401V318C170 300 320 226 480 206 680 226 860 312 1080 336 1280 354 1450 330 1600 296V401Z" />
        <path className={styles.nearShade} d="M480 206C430 250 540 286 470 330 420 362 400 380 398 401H1600V296C1450 330 1280 354 1080 336 860 312 680 226 480 206Z" />
        <path className={styles.ripples} d="M40 344C170 330 300 282 420 262M20 366C170 352 320 306 446 290M60 386C190 374 330 338 440 322" />
      </svg>
    </div>
  );
}
