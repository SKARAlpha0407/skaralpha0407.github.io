import { JHAROKHA, JHAROKHA_WIDE } from "@/components/ui/arch-defs";
import type { Project } from "@/types";

/** Copies of the tokens in globals.css: a picture is drawn without the stylesheet. */
export const INK = "#12081c";
export const CREAM = "#fff1e0";
const [INK_800, INK_700, MARIGOLD, CORAL, GULABI] = ["#261236", "#3a1c4e", "#ffb545", "#ff7a59", "#ff4f8b"];
const [WALL_LIGHT, WALL, WALL_DEEP] = ["#ffc9b5", "#f4a48f", "#c4513f"];
export const ACCENT: Record<Project["accent"], string> = { gulabi: GULABI, marigold: MARIGOLD, lake: "#4fd8d2", coral: CORAL, violet: "#9a7bff" };

export const WIDTH = 1200;
export const HEIGHT = 630;
/** Water line. The title stands above it and the small print lies on the water below. */
export const HORIZON = 484;
const MID = 902;

const box = (x: number, y: number, w: number, h: number): string => `M${x} ${y}h${w}v${h}h${-w}Z`;
const place = (d: string, x: number, y: number, w: number, h: number, fill: string): string => `<path d="${d}" transform="translate(${x} ${y}) scale(${w} ${h})" fill="${fill}"/>`;

/** Ribbed dome with a finial. */
const dome = (cx: number, base: number, w: number): string =>
  `M${cx - w / 2} ${base}C${cx - w * 0.6} ${base - w * 0.42} ${cx - w * 0.2} ${base - w * 0.62} ${cx} ${base - w * 0.78}C${cx + w * 0.2} ${base - w * 0.62} ${cx + w * 0.6} ${base - w * 0.42} ${cx + w / 2} ${base}Z` +
  `M${cx - 1.6} ${base - w * 0.7}L${cx} ${base - w * 1.16}L${cx + 1.6} ${base - w * 0.7}Z`;

/** Open pavilion on four posts. */
function chhatri(cx: number, base: number, w: number): string {
  const tall = w * 0.6;
  const posts = [-0.45, -0.16, 0.16, 0.45].map((k) => box(cx + k * w - w * 0.04, base - tall, w * 0.08, tall + 1)).join("");
  return `${posts}M${cx - w * 0.68} ${base - tall + w * 0.08}L${cx - w * 0.5} ${base - tall - w * 0.1}H${cx + w * 0.5}L${cx + w * 0.68} ${base - tall + w * 0.08}Z${dome(cx, base - tall - w * 0.08, w * 0.84)}`;
}

/** The palace in the lake: long low storeys, a round tower and pavilion at each corner, one more in the middle. */
function palace(): { walls: string; windows: string } {
  const half = 206;
  const roof = HORIZON - 118;
  const row = (top: number, w: number, h: number, count: number, from: number, to: number): string =>
    Array.from({ length: count }, (_, i) => place(JHAROKHA, from + ((to - from) / (count - 1)) * i - w / 2, top, w, h, MARIGOLD)).join("");
  const parapet = Array.from({ length: 33 }, (_, i) => box(MID - half + 34 + i * 11, roof - 7, 6, 8)).join("");
  let walls = box(MID - half, roof, half * 2, 118) + box(MID - half - 8, HORIZON - 58, half * 2 + 16, 5) + box(MID - half - 8, HORIZON - 9, half * 2 + 16, 9) + parapet;
  for (const side of [-1, 1]) {
    const cx = MID + side * (half - 6);
    walls += box(cx - 27, roof - 14, 54, 132) + box(cx - 32, roof - 18, 64, 6) + chhatri(cx, roof - 17, 46);
    walls += chhatri(MID + side * 92, roof - 1, 26);
  }
  walls += box(MID - 48, roof - 26, 96, 30) + box(MID - 53, roof - 30, 106, 6) + chhatri(MID, roof - 29, 58);
  const windows =
    row(HORIZON - 98, 15, 28, 11, MID - 160, MID + 160) +
    row(HORIZON - 42, 19, 30, 9, MID - 156, MID + 156) +
    row(HORIZON - 104, 13, 26, 2, MID - half + 6, MID + half - 6) +
    row(HORIZON - 42, 15, 27, 2, MID - half + 6, MID + half - 6) +
    row(roof - 20, 12, 18, 3, MID - 26, MID + 26);
  return { walls, windows };
}

/** Broken light on the water, widest near the viewer. Seeded, so the picture never changes between builds. */
function ripples(): string {
  let seed = 7;
  const next = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 74 }, (_, i) => {
    const t = i / 74;
    const top = HORIZON + 5 + t * t * 135;
    const w = (30 + next() * 120) * (0.45 + t);
    const x = Math.max(700 - 40 * t, MID + 40 + (next() - 0.5) * (420 + 420 * t) - w / 2);
    return `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${(1.4 + t * 3.4).toFixed(1)}" rx="1.5" fill="${next() > 0.4 ? MARIGOLD : CREAM}" opacity="${(0.24 + next() * 0.5).toFixed(2)}"/>`;
  }).join("");
}

/** The ridge behind the lake. It is highest on the left, where the title needs a dark ground. */
const y = (above: number): number => HORIZON - above;
const RIDGE = `M0 ${HORIZON}V${y(250)}C70 ${y(262)} 118 ${y(226)} 190 ${y(232)}C280 ${y(240)} 330 ${y(176)} 420 ${y(178)}C520 ${y(180)} 570 ${y(118)} 660 ${y(112)}C780 ${y(104)} 860 ${y(140)} 960 ${y(116)}C1050 ${y(96)} 1090 ${y(142)} ${WIDTH} ${y(136)}V${HORIZON}Z`;

/** Sunset over the lake, seen through a jharokha that fills the card. The dark side of the sky is kept for the words. */
export function shareArt(glow: string): string {
  const { walls, windows } = palace();
  const arch = (inset: number, fill: string): string => place(JHAROKHA_WIDE, inset, inset * 0.9, WIDTH - inset * 2, 720, fill);
  const palaceArt = `<path d="${walls}" fill="${INK}"/>${windows}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
<defs>
<radialGradient id="sky" gradientUnits="userSpaceOnUse" cx="${MID + 70}" cy="${HORIZON - 40}" r="1010">
<stop offset="0" stop-color="${MARIGOLD}"/><stop offset=".15" stop-color="${MARIGOLD}"/><stop offset=".23" stop-color="${CORAL}"/><stop offset=".31" stop-color="${glow}"/><stop offset=".47" stop-color="${INK_700}"/><stop offset="1" stop-color="${INK_800}"/>
</radialGradient>
<linearGradient id="stone" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${WALL_LIGHT}"/><stop offset=".5" stop-color="${WALL}"/><stop offset="1" stop-color="${CORAL}"/></linearGradient>
<linearGradient id="ridge" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${INK_800}"/><stop offset=".45" stop-color="${INK_700}"/><stop offset="1" stop-color="${INK_700}" stop-opacity=".55"/></linearGradient>
<clipPath id="hole"><path d="${JHAROKHA_WIDE}" transform="translate(50 45) scale(${WIDTH - 100} 720)"/></clipPath>
<clipPath id="lake"><path d="${box(0, HORIZON, WIDTH, HEIGHT - HORIZON)}"/></clipPath>
</defs>
<path d="${box(0, 0, WIDTH, HEIGHT)}" fill="${INK}"/>
${arch(16, WALL_DEEP)}${arch(30, "url(#stone)")}${arch(45, INK)}
<g clip-path="url(#hole)">
<path d="${box(0, 0, WIDTH, HEIGHT)}" fill="url(#sky)"/>
<circle cx="${MID + 60}" cy="${HORIZON - 130}" r="126" fill="${CREAM}"/>
<path d="${RIDGE}" fill="url(#ridge)"/>
<g clip-path="url(#lake)">
<path d="${box(0, HORIZON, WIDTH, HEIGHT)}" fill="${INK_800}"/>
<path d="${box(0, HORIZON, WIDTH, HEIGHT)}" fill="url(#sky)" opacity=".7"/>
<g transform="translate(0 ${HORIZON * 1.74}) scale(1 -.74)" opacity=".82"><path d="${walls}" fill="${INK_800}"/></g>
${ripples()}
</g>
${palaceArt}
</g>
</svg>`;
}
