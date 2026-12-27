"use client";
import { useId } from "react";
import { arch, eave, eaveBand, eaveDrops, eaveShade, jaliStar, loft, outline, petal, petals, rosette, vine, type EaveSpec, type Facet } from "./geometry";
import styles from "./about.module.css";
import { GREAT } from "./window-sizes";


const CX = GREAT.w / 2;
const { x: OX, y: OY, w: OW, h: OH } = GREAT.hole;
const FOOT = OY + OH;
const JALI = 146;

const opening = arch(OX, OY, OW, OH);
/** The same opening seen through the thickness of the wall, from slightly below and to the left. */
const farEdge = arch(OX - 30, OY + 24, OW, OH);

const roof: EaveSpec = { cx: CX, top: { y: 292, half: 205, drop: 58 }, lip: { y: 350, half: 318, drop: 104 }, ribs: 23 };
const roofFacets = eave(roof);
/** Front of the bay, tucked up under the slope of the eave. */
const BODY = "M100 402L146 356H554L600 402V1142H100Z";

const dome = loft(CX, [[0, 92], [5, 122], [46, 132], [88, 158], [122, 180], [146, 214], [120, 254]], 9, 1, 8);
const bowlEdge: Array<[number, number]> = [[246, 1204], [246, 1262], [186, 1290], [148, 1298]];
const bowl = loft(CX, bowlEdge, 13, 0, 7);
const cup = loft(CX, [[142, 1316], [140, 1372], [74, 1390], [44, 1412]], 9, 0, 6);
const bud = loft(CX, [[34, 1424], [46, 1450], [18, 1462], [0, 1488]], 5, 0, 7);

const domeRing = petals(CX - 140, CX + 140, 268, 26, 14);
const slabRing = petals(CX - 262, CX + 262, 1174, 28, 22);
const cupRing = petals(CX - 146, CX + 146, 1300, 14, 18);

const screen = jaliStar(OX - 2, FOOT - JALI + 16, OW + 4, JALI - 14, 9, 3);

const climber = vine(47, 512, 1118, 8, 17);
/** Right half of the painted line that follows the whole bay, from the eave to the last bud. */
const contour = (o: number) =>
  `M${692 - o} 486V1150C${692 - o} 1236 ${628 - o} 1240 ${590 - o} 1290C${552 - o} 1342 ${520 - o} 1344 ${470 - o} 1376C${430 - o * 0.6} 1402 ${418 - o * 0.6} 1440 ${404 - o * 0.6} 1464C392 ${1482 - o * 0.7} 370 ${1486 - o * 0.7} 350 ${1500 - o * 1.4}`;

function Facets({ list }: { list: Facet[] }) {
  return list.map((f) => <path key={f.tone} d={f.d} fill={`var(--t${f.tone})`} stroke={`var(--t${f.tone})`} strokeWidth="0.5" />);
}

function Flower({ x, y }: { x: number; y: number }) {
  return (
    <g data-paint="bloom" fill="var(--color-cream)">
      <path d={[0, 1, 2, 3, 4, 5].map((i) => petal(x, y, 3.6, 13.5, 4.8, (Math.PI * i) / 3 - Math.PI / 2)).join("")} />
      <circle cx={x} cy={y} r="2.4" fill="var(--t3)" />
    </g>
  );
}

/** White lime paint, as on the Hawa Mahal. Everything marked data-paint draws itself in when the window arrives. */
function PaintedHalf() {
  return (
    <g fill="none" stroke="var(--color-cream)" strokeLinecap="round" strokeLinejoin="round">
      <path data-paint="line" pathLength={1000} d={contour(0)} strokeWidth="3.4" />
      <path data-paint="line" pathLength={1000} d={contour(9)} strokeWidth="1.3" />
      <path data-paint="line" pathLength={1000} d="M622 508V1140" strokeWidth="1.3" />
      <g transform="translate(606 0)">
        <path data-paint="line" pathLength={1000} d={climber.stem} strokeWidth="2.4" />
        {climber.nodes.map((n) => (
          <g key={n.y}>
            <path data-paint="line" pathLength={1000} d={n.curl} strokeWidth="1.6" />
            <path data-paint="bloom" d={n.leaves} fill="var(--color-cream)" stroke="none" />
            {n.flower ? <Flower x={n.x} y={n.y} /> : <circle data-paint="bloom" cx={n.x} cy={n.y} r="3.4" fill="var(--color-cream)" stroke="none" />}
          </g>
        ))}
      </g>
    </g>
  );
}

/** The painted line round the arch itself, apex to foot. */
function PaintedArch() {
  return (
    <path
      data-paint="line" pathLength={1000} d={arch(OX - 13, OY - 15, OW + 26, OH + 15, 0.52, true)}
      fill="none" stroke="var(--color-cream)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
    />
  );
}

function Column({ x }: { x: number }) {
  const w = 34;
  const c = x + w / 2;
  const collar = petals(x - 1, x + w + 1, 492, 16, 4);
  const foot = petals(x - 3, x + w + 3, 1118, 24, 4, false);
  return (
    <g>
      <rect x={x} y="440" width={w} height="702" fill="url(#shaft)" className={styles.shaft} />
      <path d={[0.2, 0.36, 0.53, 0.7, 0.85].map((f) => `M${x + w * f} 516V1090`).join("")} stroke="var(--t2)" strokeOpacity="0.42" strokeWidth="1.4" />
      <path d={[0.24, 0.4, 0.57].map((f) => `M${x + w * f} 516V1090`).join("")} stroke="var(--t8)" strokeOpacity="0.55" strokeWidth="1" />
      <g className={styles.shaft}>
        <rect x={x - 6} y="434" width={w + 12} height="13" />
        <path d={`M${x - 4} 447H${x + w + 4}L${x + w - 1} 470H${x + 1}Z`} />
        <rect x={x - 4} y="470" width={w + 8} height="7" rx="3.5" />
        <rect x={x - 2} y="482" width={w + 4} height="9" rx="4.5" />
        <rect x={x - 3} y="1088" width={w + 6} height="8" rx="4" />
        <path d={`M${x + 2} 1096H${x + w - 2}C${x + w + 7} 1102 ${x + w + 7} 1112 ${x + w - 1} 1119H${x + 1}C${x - 7} 1112 ${x - 7} 1102 ${x + 2} 1096Z`} />
        <rect x={x - 6} y="1118" width={w + 12} height="24" />
      </g>
      <path d={collar.whole} fill="var(--t7)" />
      <path d={collar.shade} fill="var(--t4)" />
      <path d={foot.whole} fill="var(--t7)" />
      <path d={foot.shade} fill="var(--t3)" />
      <path d={`M${x - 6} 477.5H${x + w + 6}M${x - 6} 447.5H${x + w + 6}M${x - 6} 1118H${x + w + 6}`} stroke="var(--t1)" strokeOpacity="0.5" strokeWidth="1.6" />
      <circle cx={c} cy="458" r="4" fill="var(--color-cream)" />
    </g>
  );
}

function Finial({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <path d="M-15 0C-13 -9 -5 -9 -5 -14H5C5 -9 13 -9 15 0Z" />
      <circle cy="-26" r="13" />
      <rect x="-7" y="-42" width="14" height="5" rx="2.5" />
      <circle cy="-50" r="8.5" />
      <path d="M-4 -58C-6 -66 -2 -72 0 -94C2 -72 6 -66 4 -58Z" />
    </g>
  );
}

/**
 * The main jharokha: a projecting bay with a ribbed dome, bent eave, carved
 * columns and a pierced balcony. Lit from the low left. The opening is a real hole.
 */
export function GreatWindow({ className }: { className?: string }) {
  const id = useId();
  const u = (name: string) => `url(#${id}-${name})`;
  const mirror = `matrix(-1 0 0 1 ${GREAT.w} 0)`;
  return (
    <svg viewBox={`0 0 ${GREAT.w} ${GREAT.h}`} className={className} aria-hidden="true" focusable="false" data-great="">
      <defs>
        <clipPath id={`${id}-in`}><path d={opening} /></clipPath>
        <clipPath id={`${id}-above`}><path d={arch(OX, OY, OW, OH - JALI + 10)} /></clipPath>
        <clipPath id={`${id}-out`}><path d={`M-200 0H900V1600H-200Z${opening}`} clipRule="evenodd" /></clipPath>
        <clipPath id={`${id}-bowl`}><path d={outline(CX, bowlEdge)} /></clipPath>
        <clipPath id={`${id}-body`}><path d={`${BODY}${opening}`} clipRule="evenodd" /></clipPath>
        <linearGradient id={`${id}-reveal`} x1="0" x2="1" y1="0" y2="0.25">
          <stop offset="0" stopColor="var(--t0)" />
          <stop offset="0.55" stopColor="var(--t1)" />
          <stop offset="0.86" stopColor="var(--t4)" />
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
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id={`${id}-close`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2" /></filter>
      </defs>

      <PaintedHalf />
      <g transform={mirror}><PaintedHalf /></g>

      {/* The bay stands proud of the wall, so it throws one long shadow down and to the right. */}
      <g clipPath={u("out")}>
        <path
          d="M128 470L600 420L700 500V1190L640 1250C600 1320 560 1350 500 1392C460 1430 440 1500 408 1500C380 1500 360 1470 330 1430L150 1230Z"
          fill="var(--shade)" fillOpacity="0.5" filter={u("soft")}
        />
      </g>

      {/* Crown */}
      <rect x={CX - 146} y="262" width="292" height="70" fill="var(--t3)" />
      <Facets list={dome} />
      <rect x={CX - 128} y="250" width="256" height="9" rx="4.5" fill={u("slab")} />
      <rect x={CX - 142} y="259" width="284" height="10" rx="3" fill={u("slab")} />
      <path d={`M${CX - 142} 269H${CX + 142}`} stroke="var(--t1)" strokeWidth="2" />
      <path d={domeRing.whole} fill="var(--t7)" />
      <path d={domeRing.shade} fill="var(--t4)" />
      <path d={domeRing.rib} stroke="var(--t2)" strokeOpacity="0.5" strokeWidth="1.2" />
      <Finial x={CX} y={100} s={1} fill={u("gilt")} />

      {/* Body of the bay */}
      <g clipPath={u("body")}>
        <rect x="100" y="300" width="500" height="842" fill={u("body-tone")} />
        <path d="M137 440V1142M563 440V1142" stroke="var(--t1)" strokeOpacity="0.4" strokeWidth="4" />
        <path d="M141 440V1142M559 440V1142" stroke="var(--t8)" strokeOpacity="0.7" strokeWidth="1.6" />
      </g>
      <Column x={101} />
      <Column x={565} />

      {/* Shoulders of the arch */}
      {[193, 507].map((x) => (
        <g key={x}>
          <circle cx={x + 2.5} cy={497} r="27" fill="var(--t1)" fillOpacity="0.45" />
          <circle cx={x} cy={494} r="26" fill="var(--t4)" />
          <circle cx={x} cy={494} r="25" fill="none" stroke="var(--t8)" strokeWidth="1.6" />
          <Facets list={rosette(x, 494, 22, 12)} />
          <circle cx={x} cy={494} r="5.5" fill="var(--t2)" />
          <circle cx={x - 1} cy={493} r="4" fill="var(--t8)" />
        </g>
      ))}

      {/* Moulded edge of the opening */}
      <g clipPath={u("out")} fill="none" strokeLinejoin="round">
        <path d={opening} stroke="var(--t2)" strokeWidth="19" transform="translate(2.5 3)" />
        <path d={opening} stroke="var(--t8)" strokeWidth="18" transform="translate(-1.5 -1.5)" />
        <path d={opening} stroke="var(--t6)" strokeWidth="16" />
        <path d={opening} stroke="var(--t2)" strokeWidth="6" />
        <path d={opening} stroke="var(--t7)" strokeWidth="3.6" />
      </g>
      <PaintedArch />
      <g transform={mirror}><PaintedArch /></g>

      {/* Thickness of the wall */}
      <g clipPath={u("above")}>
        <path d={`${opening}${farEdge}`} fillRule="evenodd" fill={u("reveal")} />
        <path d={farEdge} fill="none" stroke="var(--t8)" strokeOpacity="0.55" strokeWidth="1.6" />
        <path d={opening} fill="none" stroke="var(--t0)" strokeWidth="3" />
      </g>

      {/* Pierced balcony */}
      <g>
        <path d={screen} fillRule="evenodd" fill="var(--t1)" transform="translate(-4 3.5)" clipPath={u("in")} />
        <path d={screen} fillRule="evenodd" fill={u("body-tone")} />
        <path d={screen} fill="none" stroke="var(--t8)" strokeOpacity="0.75" strokeWidth="1.1" transform="translate(0.7 0.7)" />
        <rect x={OX - 6} y={FOOT - JALI} width={OW + 12} height="17" rx="3" fill={u("slab")} />
        <path d={`M${OX - 4} ${FOOT - JALI + 18}H${OX + OW + 4}`} stroke="var(--t0)" strokeOpacity="0.7" strokeWidth="3" />
        <path d={`M${OX - 4} ${FOOT - JALI + 1.5}H${OX + OW + 4}`} stroke="var(--color-cream)" strokeWidth="2" />
      </g>

      {/* Shadow of the eave, longer towards the right */}
      <g clipPath={u("out")}>
        <path d={eaveShade(roof, 26, 84)} fill="var(--shade)" fillOpacity="0.72" filter={u("close")} />
      </g>
      <path d={eaveDrops(roof, 12, 37, 6)} fill="var(--t2)" />
      <Facets list={roofFacets} />
      <path d={eaveBand(roof, -2, 13)} fill={u("slab")} />
      <path d={eaveBand(roof, 11.5, 14)} fill="var(--t1)" />
      <path d={eaveBand(roof, 3.6, 6.4)} fill="var(--t3)" />
      <path d={eaveBand(roof, -3, -1)} fill="var(--color-cream)" />
      <Finial x={CX - 168} y={332} s={0.42} fill={u("gilt")} />
      <Finial x={CX + 168} y={332} s={0.42} fill={u("gilt")} />

      {/* Balcony slab and the carved foot that carries it */}
      <Facets list={bud} />
      <Facets list={cup} />
      <rect x={CX - 40} y="1408" width="80" height="12" rx="6" fill={u("slab")} />
      <rect x={CX - 36} y="1419" width="72" height="6" fill="var(--t0)" fillOpacity="0.55" />
      <Facets list={bowl} />
      <rect x={CX - 152} y="1294" width="304" height="13" rx="6" fill={u("slab")} />
      <path d={cupRing.whole} fill="var(--t5)" />
      <path d={cupRing.shade} fill="var(--t2)" />
      <g clipPath={u("bowl")}>
        <path d="M80 1190H620V1226C500 1246 240 1250 80 1222Z" fill="var(--shade)" fillOpacity="0.7" filter={u("close")} />
      </g>
      <rect x={CX - 247} y="1172" width="494" height="33" fill="var(--t2)" />
      <path d={slabRing.whole} fill="var(--t6)" />
      <path d={slabRing.shade} fill="var(--t3)" />
      <path d={slabRing.rib} stroke="var(--t8)" strokeOpacity="0.6" strokeWidth="1.2" />
      <rect x="68" y="1142" width="564" height="32" fill={u("slab")} />
      <rect x="68" y="1142" width="564" height="3" fill="var(--color-cream)" />
      <path d="M68 1153H632M68 1163H632" stroke="var(--t3)" strokeOpacity="0.55" strokeWidth="1.6" />
      <rect x="68" y="1171" width="564" height="5" fill="var(--t1)" fillOpacity="0.75" />
    </svg>
  );
}
