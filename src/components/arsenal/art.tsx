import { JHAROKHA, JHAROKHA_WIDE } from "@/components/ui/arch-defs";
import styles from "./arsenal.module.css";

/** Night stonework. Drawn on the server; colours are the --n ramp in the stylesheet (0 shadow, 6 moonlit edge). */

const r = (v: number): number => Math.round(v * 10) / 10;
const n = (tone: number): string => `var(--n${tone})`;

/** Half-width and height of a ribbed onion dome, as cubic points from the tip down to the neck. */
const DOME: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [0.1, 0.16], [1.02, 0.2], [1, 0.66], [0.99, 0.84], [0.92, 0.94], [0.86, 1],
];

function Dome({ cx, y, half, h, ribs = 5 }: { cx: number; y: number; half: number; h: number; ribs?: number }) {
  const edge = (m: number) => DOME.map(([w, t]) => `${r(cx + w * half * m)} ${r(y - h + t * h)}`);
  const steps = ribs * 2;
  return (
    <>
      {Array.from({ length: steps }, (_, i) => {
        const a = -Math.PI / 2 + (Math.PI * i) / steps;
        const b = a + Math.PI / steps;
        const [p, q] = [edge(Math.sin(a)), edge(Math.sin(b)).reverse()];
        const light = Math.cos((a + b) / 2 + 0.75) + (i % 2 ? -0.28 : 0.1);
        const tone = Math.max(2, Math.min(6, Math.round(2.4 + light * 3)));
        return <path key={i} d={`M${p[0]}C${p.slice(1, 4).join(" ")}C${p.slice(4).join(" ")}L${q[0]}C${q.slice(1, 4).join(" ")}C${q.slice(4).join(" ")}Z`} fill={n(tone)} />;
      })}
    </>
  );
}

/** Kalash: the pot-shaped spire on every Jaipur roof. */
const Finial = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path
    d="M0-26C.7-20 1.2-17 3-15.4C1.6-14.6 1.4-14 1.6-13C5-12 6-9.6 5-7C4.2-5 2.8-4.4 2-3.6L4 0H-4L-2-3.6C-2.8-4.4-4.2-5-5-7C-6-9.6-5-12-1.6-13C-1.4-14-1.6-14.6-3-15.4C-1.2-17-.7-20 0-26Z"
    transform={`translate(${x} ${y}) scale(${s})`}
    className={styles.finial}
  />
);

/** Shapes used once per window. Referenced with <use>, so 37 windows cost one drawing. */
export function Sprite({ id }: { id: string }) {
  const ref = (k: string) => `url(#${id}-${k})`;
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-glow`} gradientUnits="userSpaceOnUse" cx="50" cy="72" r="56">
          <stop offset="0" stopColor="var(--color-cream)" />
          <stop offset="0.36" stopColor="var(--color-marigold)" />
          <stop offset="1" stopColor="var(--color-coral)" />
        </radialGradient>
        <linearGradient id={`${id}-room`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--color-coral)" />
          <stop offset="0.5" stopColor="var(--color-marigold)" />
          <stop offset="1" stopColor="var(--color-cream)" />
        </linearGradient>
        <clipPath id={`${id}-open`}>
          <path d={JHAROKHA} transform="translate(25 25) scale(50 63)" />
        </clipPath>
        {/* the screen that fills a window: a fanlight over a pierced jali */}
        <g id={`${id}-jali`}>
          <path d="M25 55H75M50 25V55M50 55L30 32M50 55L70 32M50 55L25 42M50 55L75 42" />
          <path d="M39 55A11 11 0 0 1 61 55" />
          <path d="M25 66L36 55M25 77L47 55M25 88L58 55M36 88L69 55M47 88L75 60M58 88L75 71M69 88L75 82M75 66L64 55M75 77L53 55M75 88L42 55M64 88L31 55M53 88L25 60M42 88L25 71M31 88L25 82" />
        </g>
      </defs>

      {/* the stone of one projecting bay: three faces under a bent roof */}
      <symbol id={`${id}-stone`} viewBox="0 0 100 88" preserveAspectRatio="none">
        <path d="M0 0H100V88H0Z" fill={n(1)} />
        <path d="M4 19H16V88H4Z" fill={n(4)} />
        <path d="M16 15L50 6L84 15V88H16Z" fill={n(3)} />
        <path d="M84 19H96V88H84Z" fill={n(2)} />
        {/* shade thrown by the roof */}
        <path d="M4 18C22 15 38 9 50 9C62 9 78 15 96 18V26C78 22 62 18 50 18C38 18 22 22 4 26Z" fill={n(1)} />
        {/* the bent roof */}
        <path d="M0 17C22 14 36 4 50 3C64 4 78 14 100 17V21C78 17.5 63 10 50 10C37 10 22 17.5 0 21Z" fill={n(5)} />
        <path d="M50 3C64 4 78 14 100 17V21C78 17.5 63 10 50 10Z" fill={n(4)} />
      </symbol>
      <symbol id={`${id}-blind`} viewBox="0 0 100 88" preserveAspectRatio="none">
        <use href={`#${id}-stone`} />
        <path d={JHAROKHA} transform="translate(20 19) scale(60 69)" fill={n(4)} />
        <path d={JHAROKHA} transform="translate(22.4 21.8) scale(55.2 66.2)" fill={n(1)} />
        <path d={JHAROKHA} transform="translate(25 25) scale(50 63)" fill={n(2)} />
      </symbol>
      <symbol id={`${id}-bay`} viewBox="0 0 100 88" preserveAspectRatio="none">
        <use href={`#${id}-stone`} />
        <path d={JHAROKHA} transform="translate(20 19) scale(60 69)" fill={n(5)} />
        <path d={JHAROKHA} transform="translate(22.4 21.8) scale(55.2 66.2)" fill={n(2)} />
        <path d={JHAROKHA} transform="translate(25 25) scale(50 63)" fill="var(--color-ink-950)" />
        <g clipPath={ref("open")} stroke={n(2)} strokeWidth="1.5" fill="none">
          <use href={`#${id}-jali`} />
        </g>
      </symbol>

      <symbol id={`${id}-lamp`} viewBox="0 0 100 88" preserveAspectRatio="none">
        <path d={JHAROKHA} transform="translate(20 19) scale(60 69)" fill="var(--color-wall-light)" />
        <path d={JHAROKHA} transform="translate(22.4 21.8) scale(55.2 66.2)" fill="var(--color-wall-deep)" />
        <path d={JHAROKHA} transform="translate(25 25) scale(50 63)" fill={ref("glow")} />
        <g clipPath={ref("open")}>
          {/* coloured panes, as in the upper rooms of the Hawa Mahal */}
          <path d="M50 55L20 38V20L30 32Z" fill="var(--color-gulabi)" />
          <path d="M50 55L30 32L36 18H50Z" fill="var(--color-marigold)" />
          <path d="M50 55V18H64L70 32Z" fill="var(--color-coral)" />
          <path d="M50 55L70 32L80 20V38Z" fill="var(--color-gulabi)" />
          <path d="M39 55A11 11 0 0 1 61 55Z" fill="var(--color-cream)" />
          <g stroke="var(--lead)" strokeWidth="1.6" fill="none">
            <use href={`#${id}-jali`} />
          </g>
        </g>
      </symbol>

      <symbol id={`${id}-shop`} viewBox="0 0 100 62" preserveAspectRatio="none">
        <path d="M0 0H100V62H0Z" fill={n(2)} />
        <path d="M0 0H100V5H0Z" fill={n(0)} />
        <path d={JHAROKHA_WIDE} transform="translate(9 7) scale(82 55)" fill={n(4)} />
        <path d={JHAROKHA_WIDE} transform="translate(13 11) scale(74 51)" fill="var(--color-ink-950)" />
        <path d="M18 27H82M15 33H85M15 39H85M15 45H85M15 51H85M15 57H85" stroke={n(2)} strokeWidth="1.6" />
        <path d="M0 0H3V62H0ZM97 0H100V62H97Z" fill={n(4)} />
      </symbol>
      <symbol id={`${id}-shoplamp`} viewBox="0 0 100 62" preserveAspectRatio="none">
        <path d={JHAROKHA_WIDE} transform="translate(9 7) scale(82 55)" fill="var(--color-wall-light)" />
        <path d={JHAROKHA_WIDE} transform="translate(13 11) scale(74 51)" fill={ref("room")} />
        {/* shelves of rolled cloth, and a counter */}
        <path d="M22 26H78M20 37H80" stroke="var(--color-wall-deep)" strokeWidth="1.8" />
        <path d="M26 26V20H30V26M32 26V18H37V26M39 26V20H43V26M57 26V19H61V26M63 26V21H67V26M69 26V19H73V26M24 37V30H29V37M31 37V31H35V37M37 37V29H42V37M44 37V31H48V37M54 37V30H58V37M60 37V32H65V37M67 37V29H71V37M73 37V31H77V37" fill="var(--color-wall-deep)" />
        <path d="M22 50H78V62H22Z" fill="var(--color-wall-deep)" />
        <path d="M20 48H80V51H20Z" fill="var(--color-ink-900)" />
      </symbol>
    </svg>
  );
}

/** The crest over the top storey. The label for "all skills" sits in its gable. */
export function Crown() {
  return (
    <svg viewBox="0 0 400 176" className={styles.crownArt} aria-hidden="true" focusable="false">
      {/* domes behind */}
      {[126, 274].map((x) => (
        <g key={x}>
          <Finial x={x} y={82} s={0.8} />
          <Dome cx={x} y={112} half={21} h={31} ribs={4} />
          <path d={`M${x - 21} 112H${x + 21}V116H${x - 21}Z`} fill={n(5)} />
          <path d={`M${x - 17} 116H${x + 17}V150H${x - 17}Z`} fill={n(2)} />
        </g>
      ))}
      <Finial x={200} y={37} s={1.35} />
      <Dome cx={200} y={92} half={41} h={57} ribs={6} />
      <path d="M160 92H240V97H160Z" fill={n(5)} />
      <path d="M164 97H236V112H164Z" fill={n(2)} />
      {/* corner kiosks */}
      {[46, 354].map((x) => (
        <g key={x} transform={`translate(${x - 50} 66)`}>
          <Kiosk />
        </g>
      ))}
      {/* gable */}
      <path d="M84 176V150C130 146 168 104 200 103C232 104 270 146 316 150V176Z" fill={n(3)} />
      <path d="M72 141C124 138 164 91 200 89C236 91 276 138 328 141V151C274 148 234 106 200 105C166 106 126 148 72 151Z" fill={n(5)} />
      <path d="M200 89C236 91 276 138 328 141V151C274 148 234 106 200 105Z" fill={n(4)} />
      <path d="M72 151C126 148 166 106 200 105C234 106 274 148 328 151V155C274 154 234 114 200 113C166 114 126 154 72 155Z" fill={n(1)} />
      <path d="M0 168H84V176H0ZM316 168H400V176H316Z" fill={n(4)} />
    </svg>
  );
}

/** One open kiosk (chhatri): dome, eave, four columns. Fits a 100 by 104 box. */
function Kiosk() {
  return (
    <g>
      <Finial x={50} y={24} s={0.9} />
      <Dome cx={50} y={60} half={25} h={37} ribs={4} />
      <path d="M20 66C32 64 40 59 50 59C60 59 68 64 80 66V71H20Z" fill={n(5)} />
      <path d="M20 71H80V74H20Z" fill={n(1)} />
      <path d="M27 74H73V104H27Z" fill={n(0)} />
      <path d="M26 74H31V104H26ZM41 74H45V104H41ZM55 74H59V104H55ZM69 74H74V104H69Z" fill={n(4)} />
      <path d="M22 98H78V104H22Z" fill={n(4)} />
    </g>
  );
}

export function Cupola({ className }: { className?: string }) {
  return (
    <svg viewBox="16 0 68 104" className={className} aria-hidden="true" focusable="false">
      <Kiosk />
    </svg>
  );
}

const HILL = "C90 190 150 120 250 104C330 92 380 150 470 166C600 190 700 120 820 110C960 98 1040 170 1160 150C1270 132 1330 60 1440 52C1510 47 1560 84 1600 100";

/** The Aravalli ridge above the city, with the wall of Nahargarh fort along its top. */
export function Ridge() {
  return (
    <svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" className={styles.ridge} aria-hidden="true" focusable="false">
      <g className={styles.far}>
        <path d={`M0 210${HILL}V420H0Z`} />
        <path d={`M0 206${HILL}`} fill="none" strokeWidth="13" strokeDasharray="7 6" />
      </g>
      <path
        d="M0 296C120 270 210 250 330 268C470 290 560 262 700 256C860 248 960 286 1100 270C1250 252 1330 196 1460 200C1520 202 1570 220 1600 226V420H0Z"
        className={styles.near}
      />
    </svg>
  );
}
