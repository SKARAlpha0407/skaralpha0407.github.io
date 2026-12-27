"use client";
import { arch, bangla, box, dome, dot, finial, lancet, merlons, n, pavilion, windows } from "./draw";
import styles from "./experience.module.css";

/** Roofs of the old city at night. The opaque ground of the section starts here. */
const VIEW = { width: 2400, height: 260 } as const;
const FOOT = VIEW.height + 2;

interface Block {
  x: number;
  w: number;
  h: number;
  /** What the edge of the roof looks like. */
  top: "merlons" | "flat" | "bangla";
  lit: readonly number[];
}
const near: readonly Block[] = [
  { x: 0, w: 190, h: 74, top: "merlons", lit: [2] },
  { x: 190, w: 120, h: 108, top: "flat", lit: [0, 1] },
  { x: 310, w: 210, h: 62, top: "merlons", lit: [] },
  { x: 520, w: 104, h: 122, top: "bangla", lit: [1] },
  { x: 624, w: 236, h: 78, top: "merlons", lit: [0, 4] },
  { x: 860, w: 126, h: 100, top: "flat", lit: [2] },
  { x: 986, w: 250, h: 58, top: "merlons", lit: [] },
  { x: 1236, w: 112, h: 118, top: "bangla", lit: [0, 2] },
  { x: 1348, w: 214, h: 72, top: "merlons", lit: [3] },
  { x: 1562, w: 132, h: 104, top: "flat", lit: [1] },
  { x: 1694, w: 226, h: 60, top: "merlons", lit: [] },
  { x: 1920, w: 108, h: 128, top: "bangla", lit: [1] },
  { x: 2028, w: 180, h: 82, top: "merlons", lit: [0, 2] },
  { x: 2208, w: 192, h: 66, top: "flat", lit: [] },
];
const at = (y: number) => VIEW.height - y;

let roofs = "";
let lamps = "";
for (const b of near) {
  roofs += box(b.x - 0.5, at(b.h), b.w + 1, b.h + 2) + box(b.x - 5, at(b.h), b.w + 10, 5);
  if (b.top === "merlons") roofs += merlons(b.x, b.x + b.w, at(b.h), 15);
  if (b.top === "bangla") roofs += bangla(b.x + b.w / 2, at(b.h), b.w * 1.3, 40) + [-0.28, 0, 0.28].map((k) => finial(b.x + b.w / 2 + k * b.w, at(b.h + 38 - Math.abs(k) * 34), 20)).join("");
  for (const i of b.lit) lamps += lancet(b.x + 24 + i * 34, at(b.h - 46), 14, 28);
}
const kiosks = [[96, 74, 44], [742, 78, 62], [1452, 72, 50], [2116, 82, 58]] as const;
for (const [x, h, w] of kiosks) {
  const p = pavilion(x, at(h), w);
  roofs += p.frame + p.roof;
}
/** Water tanks on stands, dishes and aerials: what the roofs really carry. */
for (const [x, h] of [[232, 108], [902, 100], [1604, 104], [2262, 66]] as const) {
  const y = at(h);
  roofs += `${box(x, y - 14, 4, 15)}${box(x + 34, y - 14, 4, 15)}${box(x - 4, y - 16, 46, 3)}M${x} ${y - 16}V${y - 46}Q${x} ${y - 52} ${x + 8} ${y - 53}V${y - 58}H${x + 30}V${y - 53}Q${x + 38} ${y - 52} ${x + 38} ${y - 46}V${y - 16}Z`;
}
for (const [x, h] of [[286, 108], [962, 100], [1672, 104]] as const) {
  const y = at(h);
  roofs += box(x, y - 62, 2.4, 63) + [0, 9, 18].map((k) => box(x - 15 + k * 0.4, y - 60 + k, 32 - k * 0.8, 2.2)).join("");
}
for (const [x, h] of [[418, 62], [1124, 58], [1816, 60]] as const) {
  const y = at(h);
  roofs += `${box(x - 1.5, y - 26, 3, 27)}M${x - 20} ${y - 46}Q${x - 14} ${y - 16} ${x + 16} ${y - 18}Q${x + 4} ${y - 40} ${x - 20} ${y - 46}Z`;
}
roofs += box(-2, at(20), VIEW.width + 4, 24);

let far = "";
let farLamps = "";
for (let i = 0; i < 22; i++) {
  const x = i * 112 - 20;
  const h = 92 + ((i * 47) % 64);
  far += box(x, at(h), 114, h + 2) + (i % 3 === 0 ? merlons(x, x + 114, at(h), 12) : "") + (i % 4 === 1 ? dome(x + 57, at(h), 58, 44) + finial(x + 57, at(h + 43), 20) : "");
  if (i % 2) farLamps += windows(x + 57, at(h - 24), 3, 26, 7, 14);
}
/** Festoon lights between two roofs. */
const strings = [[322, 108, 520, 118, 46], [1000, 98, 1236, 114, 44], [1706, 102, 1920, 124, 48]] as const;
let wire = "";
let bulbs = "";
for (const [x0, h0, x1, h1, sag] of strings) {
  wire += `M${x0} ${at(h0)}Q${(x0 + x1) / 2} ${at((h0 + h1) / 2 - sag * 2)} ${x1} ${at(h1)}`;
  for (let t = 0.08; t < 0.95; t += 0.105) {
    const u = 1 - t;
    bulbs += dot(n(u * u * x0 + 2 * u * t * ((x0 + x1) / 2) + t * t * x1), n(u * u * at(h0) + 2 * u * t * at((h0 + h1) / 2 - sag * 2) + t * t * at(h1)) + 3);
  }
}
/** The larger windows are the arch used across the site. */
const open = arch(578, at(56), 34, 50) + arch(1292, at(50), 34, 50) + arch(1974, at(60), 34, 50);

export function Rooftops() {
  return (
    <svg className={styles.roofs} viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path d={far} className={styles.farRoofs} />
      <path d={farLamps} fill="var(--color-coral)" opacity="0.75" />
      <path d={roofs + box(-2, FOOT - 6, VIEW.width + 4, 8)} fill="var(--color-ink-900)" />
      <path d={lamps + open} fill="var(--color-marigold)" />
      <path d={wire} fill="none" stroke="var(--color-ink-900)" strokeWidth="2.5" />
      <path d={bulbs} stroke="var(--color-marigold)" strokeWidth="6.5" strokeLinecap="round" />
    </svg>
  );
}
