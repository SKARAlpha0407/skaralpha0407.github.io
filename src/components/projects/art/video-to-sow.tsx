"use client";
import { useId, useRef } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { clamp, lerp } from "@/lib/utils";

/**
 * One recording, thirteen strands of sound. They cross the frame as a wave,
 * reach the edge of the page and lie down as its ruled lines. One of them
 * never quite settles: that is the segment the tool flags for a person.
 */
const EDGE = 770;
const FLAGGED = 7;

/** Where each strand comes to rest: y on the page, where the line stops, half its thickness. */
const LINES: ReadonlyArray<readonly [y: number, end: number, half: number]> = [
  [452, 1130, 21],
  [560, 1322, 12],
  [614, 1296, 12],
  [668, 1330, 12],
  [722, 1108, 12],
  [822, 1310, 12],
  [876, 1334, 12],
  [930, 1286, 12],
  [984, 1190, 12],
  [1084, 1326, 12],
  [1138, 1300, 12],
  [1192, 1334, 12],
  [1246, 1050, 12],
];
const MID = (LINES.length - 1) / 2;

/** Where the outline is sampled: closely while it is still sound, hardly at all once it is ruled. */
const CROSSING = Array.from({ length: 84 }, (_, s) => -270 + s * 12.6);
const WAVERING = Array.from({ length: 34 }, (_, s) => EDGE + 20 + s * 15.1);

const smooth = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Speech comes in bursts, so the loudness has syllables that travel with it. */
const loudness = (x: number, t: number): number => 0.5 + 0.34 * Math.sin(x / 210 - t * 0.9 + 0.6) + 0.16 * Math.sin(x / 83 - t * 1.7);

function strand(i: number, t: number): string {
  const line = LINES[i]!;
  const [rest, end, half] = line;
  const top: string[] = [];
  const bottom: string[] = [];
  for (const x of i === FLAGGED ? [...CROSSING, ...WAVERING] : [...CROSSING, end]) {
    const settled = smooth(330, EDGE + 6, x);
    const lag = (i - MID) * 0.2;
    const wave = 860 + (i - MID) * 15 + Math.sin(x / 92 - t * 1.5 + lag) * 300 * loudness(x, t) * (0.72 + 0.045 * i);
    let y = lerp(wave, rest, settled);
    if (i === FLAGGED) y += Math.sin(x / 26 - t * 2.4) * 13 * smooth(EDGE - 60, EDGE + 60, x);
    const thick = lerp(5.5, half, smooth(420, EDGE + 6, x));
    top.push(`${x.toFixed(1)} ${(y - thick).toFixed(1)}`);
    bottom.push(`${x.toFixed(1)} ${(y + thick).toFixed(1)}`);
  }
  return `M${top.join("L")}L${bottom.reverse().join("L")}Z`;
}

const REST_TIME = 1.35;
const RESTING = LINES.map((_, i) => strand(i, REST_TIME));

/** Decorative artwork that fills its parent. No text, no interaction. */
export default function VideoToSowArt() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();

  useGSAP(
    () => {
      const el = root.current;
      if (!motion || !el) return;
      const paths = gsap.utils.toArray<SVGPathElement>("[data-strand]", el);
      let t = REST_TIME;
      let odd = false;
      const draw = (_time: number, delta: number) => {
        t += Math.min(delta, 60) / 1000;
        odd = !odd;
        if (odd) return; // 30 redraws a second is plenty for a slow wave
        paths.forEach((p, i) => p.setAttribute("d", strand(i, t)));
      };
      const io = new IntersectionObserver((entries) => {
        gsap.ticker.remove(draw);
        if (entries.at(-1)?.isIntersecting) gsap.ticker.add(draw);
      });
      io.observe(el);
      return () => {
        io.disconnect();
        gsap.ticker.remove(draw);
        paths.forEach((p, i) => p.setAttribute("d", RESTING[i]!));
      };
    },
    { scope: root, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <div ref={root} aria-hidden="true" className="relative size-full overflow-clip bg-ink-800">
      <svg viewBox="0 0 1600 1600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" focusable="false">
        <defs>
          <linearGradient id={`${id}ink`} gradientUnits="userSpaceOnUse" x1="-200" x2="1400" y1="0" y2="0">
            <stop offset="0" stopColor="var(--color-coral)" />
            <stop offset="0.34" stopColor="var(--color-marigold)" />
            <stop offset={(EDGE + 200) / 1600} stopColor="var(--color-marigold)" />
            <stop offset={(EDGE + 200) / 1600} stopColor="var(--color-ink-950)" />
          </linearGradient>
          <clipPath id={`${id}page`}>
            <path d={`M${EDGE} 350H1432V1900H${EDGE}Z`} />
          </clipPath>
        </defs>

        {/* evening behind the page: one flat plane, no glow */}
        <path d="M-10 1080L1610 640V1610H-10Z" fill="var(--color-ink-700)" />
        <path d="M-10 1380L1610 1060V1610H-10Z" fill="var(--color-ink-900)" />

        <g transform="rotate(-7 800 800)">
          <path d={`M${EDGE + 64} 296H1500V1900H${EDGE + 64}Z`} fill="var(--color-violet)" />
          <path d={`M${EDGE} 350H1432V1900H${EDGE}Z`} fill="var(--color-lake)" />
          <g clipPath={`url(#${id}page)`}>
            <path d={`M${EDGE + 40} 890H1360V972H${EDGE + 40}Z`} fill="var(--color-marigold)" />
          </g>
          {/* the sign-off at the foot of the page, seen in tall frames */}
          <path d="M870 1512H1230V1520H870Z" fill="var(--color-ink-950)" />
          <path d="M884 1488C930 1380 966 1384 948 1446C936 1492 910 1494 930 1452C962 1390 1002 1400 996 1452C994 1488 1026 1470 1044 1436C1054 1476 1080 1474 1100 1440C1112 1480 1150 1470 1206 1430" fill="none" stroke="var(--color-ink-950)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          <g fill={`url(#${id}ink)`}>
            {RESTING.map((d, i) => (
              <path key={i} data-strand d={d} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
