"use client";
import { arch, eave, eaveBand, eaveShade, jaliHex, jaliStar, loft, outline, petals, type EaveSpec, type Facet } from "./geometry";
import { SMALL } from "./window-sizes";


const { x: OX, y: OY, w: OW, h: OH } = SMALL.hole;
const CX = SMALL.w / 2;
const FOOT = OY + OH;
const opening = arch(OX, OY, OW, OH);
const farEdge = arch(OX - 11, OY + 9, OW, OH);
const roof: EaveSpec = { cx: CX, top: { y: 38, half: 66, drop: 16 }, lip: { y: 62, half: 106, drop: 27 }, ribs: 13 };
const roofFacets = eave(roof);
const footEdge: Array<[number, number]> = [[78, 326], [78, 356], [40, 362], [22, 376]];
const foot = loft(CX, footEdge, 9, 0, 7);
const bud = loft(CX, [[15, 380], [21, 392], [8, 398], [0, 410]], 4, 0, 7);
const lotus = loft(CX, [[0, 8], [3, 20], [26, 20], [22, 40]], 5, 2, 8);
const ring = petals(CX - 84, CX + 84, 314, 13, 12);

const SCREENS = {
  star: jaliStar(OX + 1, FOOT - 74, OW - 2, 74, 5, 3),
  hex: jaliHex(OX + 1, FOOT - 96, OW - 2, 96, 9.4, 3.4),
} as const;

function Facets({ list }: { list: Facet[] }) {
  return list.map((f) => <path key={f.tone} d={f.d} fill={`var(--t${f.tone})`} stroke={`var(--t${f.tone})`} strokeWidth="0.4" />);
}

const FRAME = { viewBox: `0 0 ${SMALL.w} ${SMALL.h}`, "aria-hidden": true, focusable: false } as const;

/** The everyday window of the old city: bent eave, painted border, half-height screen. `id` must be unique on the page. */
export function SmallWindow({ id, screen }: { id: string; screen: keyof typeof SCREENS }) {
  const u = (name: string) => `url(#${id}-${name})`;
  const lattice = SCREENS[screen];
  const railY = FOOT - (screen === "hex" ? 100 : 78);
  return (
    <svg {...FRAME}>
      <defs>
        <clipPath id={`${id}-in`}><path d={opening} /></clipPath>
        <clipPath id={`${id}-above`}><path d={arch(OX, OY, OW, railY - OY + 3)} /></clipPath>
        <clipPath id={`${id}-out`}><path d={`M-60 0H320V480H-60Z${opening}`} clipRule="evenodd" /></clipPath>
        <clipPath id={`${id}-foot`}><path d={outline(CX, footEdge)} /></clipPath>
        <clipPath id={`${id}-body`}><path d={`M38 71L55 56H185L202 71V304H38Z${opening}`} clipRule="evenodd" /></clipPath>
        <linearGradient id={`${id}-reveal`} x1="0" x2="1" y1="0" y2="0.25">
          <stop offset="0" stopColor="var(--t0)" />
          <stop offset="0.6" stopColor="var(--t1)" />
          <stop offset="0.88" stopColor="var(--t4)" />
          <stop offset="1" stopColor="var(--t7)" />
        </linearGradient>
        <linearGradient id={`${id}-body-tone`} x1="0" x2="1" y1="0" y2="0.6">
          <stop offset="0" stopColor="var(--t6)" />
          <stop offset="0.5" stopColor="var(--t5)" />
          <stop offset="1" stopColor="var(--t4)" />
        </linearGradient>
        <linearGradient id={`${id}-slab`} x1="0" x2="1">
          <stop offset="0" stopColor="var(--t8)" />
          <stop offset="0.45" stopColor="var(--t7)" />
          <stop offset="1" stopColor="var(--t4)" />
        </linearGradient>
        <linearGradient id={`${id}-gilt`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0" stopColor="var(--color-marigold)" />
          <stop offset="0.28" stopColor="var(--color-cream)" />
          <stop offset="0.5" stopColor="var(--color-marigold)" />
          <stop offset="1" stopColor="var(--color-wall-deep)" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4.5" /></filter>
        <filter id={`${id}-close`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>

      <g id={`${id}-art`}>
      <g fill="none" stroke="var(--color-cream)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M20 108V312C20 344 40 346 58 362C78 380 92 390 101 408C106 418 114 422 120 426C126 422 134 418 139 408C148 390 162 380 182 362C200 346 220 344 220 312V108" strokeWidth="2" />
        <path d="M26.5 108V311C26.5 338 46 341 62 356C82 374 97 385 106 404C110 412 115 415 120 418.5C125 415 130 412 134 404C143 385 158 374 178 356C194 341 213.5 338 213.5 311V108" strokeWidth="0.9" />
      </g>
      <g clipPath={u("out")}>
        <path d="M60 96L202 84L240 116V326L206 356C180 384 160 424 142 424C120 424 60 350 50 330Z" fill="var(--shade)" fillOpacity="0.5" filter={u("soft")} />
      </g>

      <g clipPath={u("body")}>
        <rect x="38" y="50" width="164" height="254" fill={u("body-tone")} />
        <path d="M50 70V304M190 70V304" stroke="var(--t2)" strokeOpacity="0.55" strokeWidth="2.4" />
        <path d="M52 70V304M192 70V304" stroke="var(--t8)" strokeOpacity="0.8" strokeWidth="1" />
        <path d="M44 84V304M196 84V304" stroke="var(--color-cream)" strokeWidth="1.3" strokeDasharray="0.1 7" strokeLinecap="round" />
      </g>

      <g clipPath={u("out")} fill="none" strokeLinejoin="round">
        <path d={opening} stroke="var(--t2)" strokeWidth="9" transform="translate(1.4 1.6)" />
        <path d={opening} stroke="var(--t8)" strokeWidth="8.5" transform="translate(-0.8 -0.8)" />
        <path d={opening} stroke="var(--t6)" strokeWidth="7.6" />
        <path d={opening} stroke="var(--t3)" strokeWidth="2.4" />
        <path d={arch(OX - 7, OY - 8, OW + 14, OH + 8)} stroke="var(--color-cream)" strokeWidth="1.6" />
      </g>
      <g clipPath={u("above")}>
        <path d={`${opening}${farEdge}`} fillRule="evenodd" fill={u("reveal")} />
        <path d={farEdge} fill="none" stroke="var(--t8)" strokeOpacity="0.5" strokeWidth="0.8" />
      </g>
      <g clipPath={u("in")}>
        <path d={lattice} fillRule="evenodd" fill="var(--t1)" transform="translate(-1.8 1.6)" />
        <path d={lattice} fillRule="evenodd" fill={u("body-tone")} />
        <path d={lattice} fill="none" stroke="var(--t8)" strokeOpacity="0.7" strokeWidth="0.6" transform="translate(0.4 0.4)" />
      </g>
      <rect x={OX - 3} y={railY} width={OW + 6} height="6" rx="1.5" fill={u("slab")} />
      <path d={`M${OX - 2} ${railY + 6.6}H${OX + OW + 2}`} stroke="var(--t0)" strokeOpacity="0.7" strokeWidth="1.4" />

      <g clipPath={u("out")}>
        <path d={eaveShade(roof, 9, 29)} fill="var(--shade)" fillOpacity="0.72" filter={u("close")} />
      </g>
      <Facets list={lotus} />
      <Facets list={roofFacets} />
      <path d={eaveBand(roof, -1, 5.5)} fill={u("slab")} />
      <path d={eaveBand(roof, 5, 6.4)} fill="var(--t1)" />
      <path d={eaveBand(roof, -1.4, -0.4)} fill="var(--color-cream)" />
      <path d={`M${CX - 3.4} 9C${CX - 5} 4 ${CX - 1.4} 2 ${CX} -8C${CX + 1.4} 2 ${CX + 5} 4 ${CX + 3.4} 9Z`} fill={u("gilt")} />

      <Facets list={bud} />
      <Facets list={foot} />
      <rect x={CX - 20} y="374" width="40" height="6" rx="3" fill={u("slab")} />
      <g clipPath={u("foot")}>
        <path d="M34 320H206V336C160 343 90 344 34 334Z" fill="var(--shade)" fillOpacity="0.7" filter={u("close")} />
      </g>
      <rect x={CX - 81} y="314" width="162" height="13" fill="var(--t2)" />
      <path d={ring.whole} fill="var(--t6)" />
      <path d={ring.shade} fill="var(--t3)" />
      <rect x="28" y="302" width="184" height="13" fill={u("slab")} />
      <path d="M28 302.8H212" stroke="var(--color-cream)" strokeWidth="1.4" />
      <path d="M28 308.6H212" stroke="var(--t3)" strokeOpacity="0.55" strokeWidth="0.9" />
      <path d="M28 314.4H212" stroke="var(--t1)" strokeOpacity="0.7" strokeWidth="1.6" />
      </g>
    </svg>
  );
}

/** A second window built like the one with this id, without repeating its drawing in the page. */
export function SameWindow({ as }: { as: string }) {
  return (
    <svg {...FRAME}>
      <use href={`#${as}-art`} />
    </svg>
  );
}
