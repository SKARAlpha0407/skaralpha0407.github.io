"use client";
import { useId, useMemo, useSyncExternalStore, type CSSProperties } from "react";
import { JHAROKHA } from "@/components/ui/arch-defs";
import { palace, PALACE } from "./palace";
import { growPalm } from "./palm";

const subscribe = () => () => {};

/**
 * The arch as a mask with a fixed head and a jamb of any length, so the window can grow tall on a phone
 * without stretching the cusps. The head is the top 40% of the jharokha at 3:4.
 */
const HEAD = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 320'><path transform='scale(600 800)' d='${JHAROKHA}'/></svg>`)}")`;
const arch: CSSProperties = {
  maskImage: `${HEAD}, linear-gradient(black, black)`,
  maskSize: "100% auto, 100% calc(100% - var(--w) * 0.48)",
  maskPosition: "top, bottom",
  maskRepeat: "no-repeat",
};

/** Decorative "4 0 4". A client component on purpose: Next sends the 404 with every route, so its paths stay out of the payload. */
export function NotFoundArt() {
  const id = useId();
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const palm = useMemo(() => (ready ? growPalm({ seed: 12, height: 470, lean: 96, frond: 215 }) : null), [ready]);
  return (
    <div
      aria-hidden="true"
      className="flex items-end justify-center gap-[calc(var(--w)*0.05)] pt-[4svh] text-wall-deep [--w:35vw] landscape:[--w:min(33vw,46svh)]"
      style={{ fontSize: "calc(var(--w) * 1.62)" }}
    >
      <Four />
      <div className="relative h-full max-h-[calc(var(--w)*3.1)] w-(--w) shrink-0 bg-cream landscape:max-h-[calc(var(--w)*1.42)]" style={arch}>
        <div className="absolute inset-x-[calc(var(--w)*0.03)] top-[calc(var(--w)*0.05)] bottom-0" style={arch}>
          <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice" className="block h-full w-full" focusable="false">
            <defs>
              <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="-160" x2="0" y2="800">
                <stop stopColor="var(--color-ink-800)" />
                <stop offset="0.36" stopColor="var(--color-ink-700)" />
                <stop offset="0.6" stopColor="var(--color-gulabi)" />
                <stop offset="0.76" stopColor="var(--color-coral)" />
                <stop offset="0.88" stopColor="var(--color-marigold)" />
              </linearGradient>
            </defs>
            <path d="M-600 -1600H1200V800H-600Z" fill={`url(#${id})`} />
            <circle cx="372" cy="545" r="138" fill="var(--color-marigold)" />
            <g fill="var(--color-ink-950)">
              <g transform="translate(-600 410) scale(0.86)">
                {palace.walls.map((d) => (
                  <path key={d.slice(0, 24)} fillRule="evenodd" d={d} />
                ))}
                <path d={palace.trim} />
                <path d={`M0 ${PALACE.height - 4}H${PALACE.width}V${PALACE.height + 400}H0Z`} />
              </g>
              {palm && (
                <g transform="translate(96 806)">
                  <path d={palm.trunk} />
                  <path d={palm.crown} />
                </g>
              )}
            </g>
          </svg>
        </div>
      </div>
      <Four />
    </div>
  );
}

/** Line height trimmed to the figure, so its feet stand level with the window sill. */
function Four() {
  return <span className="display shrink-0 [line-height:0.62]! [margin-bottom:-0.02em]">4</span>;
}
