"use client";
import { useId, useRef } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { JHAROKHA } from "@/components/ui/arch-defs";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";

/**
 * The direct road is out. A signal runs at the gap, is thrown back, waits
 * longer each time, then takes the road underneath and arrives.
 */
const DIRECT = "M-140 610H690";
const DETOUR = "M-140 610H160C420 610 370 1140 640 1140H720C970 1140 880 850 1146 850";
/** Dash offsets along a path of length 1000, for a dash 50 long. */
const START = 50;
const DIRECT_END = -930;
const DETOUR_END = -962;
/** Marks left on the road by the three failed tries. The gaps between them grow. */
const TRIES = [586, 488, 300];

/** The jharokha at its own proportions, with its sides carried down past the frame. */
function Arch({ x, y, width, fill }: { x: number; y: number; width: number; fill: string }) {
  const height = width * 1.3;
  return (
    <g fill={fill}>
      <path d={JHAROKHA} transform={`translate(${x} ${y}) scale(${width} ${height})`} />
      <path d={`M${x} ${y + height - 1}h${width}V1610h${-width}Z`} />
    </g>
  );
}

/** Decorative artwork that fills its parent. No text, no interaction. */
export default function TaskDescriptionGeneratorArt() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();

  useGSAP(
    () => {
      const el = root.current;
      if (!motion || !el) return;
      const q = gsap.utils.selector(el);
      const signal = q("[data-signal]");
      const detour = q("[data-detour]");
      const door = q("[data-door]");
      // Starts and ends on the resting picture: arrived, with the window lit.
      const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: "none" } });
      tl.to(door, { opacity: 0, duration: 0.5 }, 2.2).to(q("[data-try]"), { opacity: 0, duration: 0.5 }, 2.2);

      let at = 2.9;
      [0.4, 0.9, 1.7].forEach((wait, n) => {
        tl.set(signal, { opacity: 1 }, at)
          .fromTo(signal, { strokeDashoffset: START }, { strokeDashoffset: DIRECT_END, duration: 0.7, ease: "power2.in", immediateRender: false }, at)
          .fromTo(q("[data-road]"), { x: 0 }, { keyframes: { x: [0, 9, -5, 3, 0] }, duration: 0.34, immediateRender: false }, at + 0.7)
          .to(q(`[data-try="${n}"]`), { opacity: 1, duration: 0.15 }, at + 0.7)
          .to(signal, { strokeDashoffset: DIRECT_END + 330, duration: 0.6, ease: "power3.out" }, at + 0.72)
          .to(signal, { opacity: 0, duration: 0.25 }, at + 1.05);
        at += 1.3 + wait;
      });
      tl.set(detour, { opacity: 1, strokeDashoffset: START }, at)
        .to(detour, { strokeDashoffset: DETOUR_END, duration: 1.9, ease: "power2.inOut" }, at)
        .to([detour, door], { opacity: (i: number) => (i ? 1 : 0), duration: 0.3 }, at + 1.75)
        .to({}, { duration: 1.2 }, at + 2.1);

      const io = new IntersectionObserver((entries) => void tl.paused(!entries.at(-1)?.isIntersecting));
      io.observe(el);
      return () => io.disconnect();
    },
    { scope: root, dependencies: [motion], revertOnUpdate: true },
  );

  const road = (d: string, band: string) => (
    <>
      <path d={d} stroke="var(--color-ink-950)" strokeWidth="236" />
      <path d={d} stroke={band} strokeWidth="196" />
      <path d={d} stroke="var(--color-ink-950)" strokeWidth="92" />
    </>
  );

  return (
    <div ref={root} aria-hidden="true" className="relative size-full overflow-clip bg-violet">
      <svg viewBox="0 0 1600 1600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" focusable="false">
        <defs>
          <clipPath id={`${id}near`}>
            <path d="M-200 0H700L640 505L690 552L618 604L676 652L640 740V1600H-200Z" />
          </clipPath>
          <clipPath id={`${id}far`}>
            <path d="M830 0H1100V1000H800L858 716L812 668L880 610L826 560L872 500Z" />
          </clipPath>
        </defs>
        <path d="M0 1090L1600 860V1600H0Z" fill="var(--color-ink-700)" opacity="0.55" />

        {/* piers of the old bridge */}
        <path d="M40 700H110V1610H40ZM500 700H570V1610H500ZM838 700H896V1610H838Z" fill="var(--color-ink-800)" />

        {/* the far side, still standing */}
        <g clipPath={`url(#${id}far)`} fill="none" transform="rotate(4 1080 610)">
          {road("M760 610H1120", "var(--color-ink-700)")}
        </g>

        {/* the window it has to reach */}
        <Arch x={940} y={384} width={412} fill="var(--color-ink-950)" />
        <Arch x={979} y={438} width={334} fill="var(--color-ink-700)" />
        <g data-door>
          <Arch x={979} y={438} width={334} fill="var(--color-marigold)" />
        </g>

        {/* pieces of the road, on their way down */}
        <g fill="var(--color-ink-950)">
          <path d="M716 700L790 684L806 742L742 770Z" />
          <path d="M770 830L818 846L800 888L758 878Z" />
          <path d="M704 860L728 850L738 878L712 886Z" />
        </g>

        {/* the road underneath */}
        <g fill="none">
          {road(DETOUR, "var(--color-gulabi)")}
          <circle cx="1146" cy="850" r="118" fill="var(--color-ink-950)" />
          <circle cx="1146" cy="850" r="98" fill="var(--color-gulabi)" />
          <circle cx="1146" cy="850" r="58" fill="var(--color-ink-950)" />
          <path data-detour d={DETOUR} pathLength="1000" stroke="var(--color-cream)" strokeWidth="46" strokeLinecap="round" strokeDasharray="50 2000" strokeDashoffset={DETOUR_END} opacity="0" />
          <circle data-door cx="1146" cy="850" r="34" fill="var(--color-cream)" />
        </g>

        {/* the direct road, snapped */}
        <g data-road clipPath={`url(#${id}near)`} fill="none">
          {road(DIRECT, "var(--color-ink-700)")}
          {TRIES.map((x, n) => (
            <path key={n} data-try={n} d={`M${x} 610h1`} stroke="var(--color-gulabi)" strokeWidth="46" strokeLinecap="round" />
          ))}
          <path data-signal d={DIRECT} pathLength="1000" stroke="var(--color-cream)" strokeWidth="46" strokeLinecap="round" strokeDasharray="50 2000" strokeDashoffset={START} opacity="0" />
        </g>
      </svg>
    </div>
  );
}
