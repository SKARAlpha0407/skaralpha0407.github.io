import type { ReactNode } from "react";

/** One small window per application, in the order of the data. Each shows what the tool does. */
const C = {
  ink: "var(--color-ink-900)",
  cream: "var(--color-cream)",
  marigold: "var(--color-marigold)",
  gulabi: "var(--color-gulabi)",
  coral: "var(--color-coral)",
  lake: "var(--color-lake)",
  violet: "var(--color-violet)",
} as const;

/** A voice goes in, lines of text come out. */
const recording = (
  <>
    <path d="M0 0H120V168H0Z" fill={C.violet} />
    <g fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round">
      {[22, 58, 34, 74, 46, 20].map((h, i) => (
        <path key={i} d={`M${15 + i * 9} ${96 - h / 2}V${96 + h / 2}`} />
      ))}
    </g>
    <path d="M62 52H112L120 62V168H62Z" fill={C.cream} />
    <g fill="none" stroke={C.ink} strokeWidth="5">
      <path d="M72 70H98M72 84H120M72 98H120M72 126H120M72 140H106" />
    </g>
    <path d="M68 104.500H120V119.500H68Z" fill={C.marigold} />
    <path d="M72 112H120" stroke={C.ink} strokeWidth="5" />
  </>
);

/** Five days of prices. One figure never arrived, and the gap is left open. */
const prices = (
  <>
    <path d="M0 0H120V168H0Z" fill={C.gulabi} />
    <path d="M0 132H120V168H0Z" fill={C.cream} />
    <g stroke={C.ink} strokeWidth="3">
      <path d="M20 88V132M41 66V124M83 50V104M104 34V92" />
    </g>
    <path d="M13 98h14v24h-14ZM76 60h14v32h-14Z" fill={C.ink} />
    <path d="M34 76h14v36h-14ZM97 44h14v36h-14Z" fill={C.cream} />
    <path d="M55 58h14v50h-14Z" fill="none" stroke={C.cream} strokeWidth="2.500" strokeDasharray="5 4" />
    <path d="M12 145H48M12 156H34M76 145H108M76 156H96" stroke={C.ink} strokeWidth="4" />
    <path d="M56 145H68" stroke={C.gulabi} strokeWidth="4" strokeDasharray="3 2" />
  </>
);

/** Two sets of books, counted differently, that must reach the same line. */
const ledgers = (
  <>
    <path d="M0 0H120V168H0Z" fill={C.marigold} />
    <path d="M18 64h36v34h-36ZM18 101h36v20h-36ZM18 124h36v44h-36Z" fill={C.ink} />
    <path d="M66 64h36v58h-36ZM66 125h36v43h-36Z" fill={C.cream} />
    <path d="M6 58H114" stroke={C.gulabi} strokeWidth="6" />
    <path d="M24 112h24M24 146h24M24 81h24" stroke={C.marigold} strokeWidth="4" />
    <path d="M72 93h24M72 146h24" stroke={C.gulabi} strokeWidth="4" />
  </>
);

/** A shelf of tools, and the one that fits the question. */
const shelf = (
  <>
    <path d="M0 0H120V168H0Z" fill={C.cream} />
    <g fill={C.coral}>
      {Array.from({ length: 35 }, (_, i) => {
        const x = 12 + (i % 5) * 24;
        const y = 36 + Math.floor(i / 5) * 22;
        return i % 3 === 0 ? <circle key={i} cx={x} cy={y} r="6.500" /> : i % 3 === 1 ? <path key={i} d={`M${x - 6} ${y - 6}h12v12h-12Z`} /> : <path key={i} d={`M${x} ${y - 8}l8 14h-16Z`} />;
      })}
    </g>
    <path d="M86 118L112 150" stroke={C.ink} strokeWidth="12" />
    <circle cx="64" cy="92" r="35" fill={C.gulabi} stroke={C.ink} strokeWidth="7" />
    <path d="M64 68l7 15 16.500 2-12 11.500 3 16.500-14.500-8-14.500 8 3-16.500-12-11.500 16.500-2Z" fill={C.cream} />
  </>
);

/** One big job cut into steps, with a second way round when the first line is down. */
const steps = (
  <>
    <path d="M0 0H120V168H0Z" fill={C.lake} />
    <path d="M34 38h52v26h-52Z" fill={C.ink} />
    <path d="M60 64V84M20 84H100M20 84V98M60 84V98M100 84V98" fill="none" stroke={C.ink} strokeWidth="5" />
    <path d="M6 98h28v18h-28ZM46 98h28v18h-28ZM86 98h28v18h-28Z" fill={C.cream} />
    <path d="M6 122h28v18h-28ZM46 122h28v18h-28ZM86 122h28v18h-28ZM6 146h28v18h-28ZM46 146h28v18h-28Z" fill={C.ink} />
    <path d="M86 51H108V88" fill="none" stroke={C.gulabi} strokeWidth="5" strokeDasharray="7 5" />
    <path d="M44 51h32" stroke={C.marigold} strokeWidth="5" />
  </>
);

const art: readonly ReactNode[] = [recording, prices, ledgers, shelf, steps];

export function LedgerArt({ index, className }: { index: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 168" className={className} aria-hidden="true" focusable="false">
      {art[index]}
    </svg>
  );
}
