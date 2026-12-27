import { archLength, archPath, brokenPath, circle, CUSP_R, CUSPS, FOIL, FOIL_R, foilCentres, HALF, n, polar, SHOULDER, shoulderCentre, type Pt } from "./geometry";

/** The wide drawing is planned on a sheet 1310 across, which is the text width at 1440. */
export const SHEET = 1310;
export const GROUND = 820;

export interface Bay {
  left: number;
  width: number;
  height: number;
}
/** Each question gets a larger arch than the one before. The third is too big for the page. */
export const bays: readonly [Bay, Bay, Bay] = [
  { left: 64, width: 286, height: 480 },
  { left: 400, width: 390, height: 604 },
  { left: 840, width: 580, height: 820 },
];

const frameOf = (b: Bay) => {
  const k = b.width / (HALF * 2);
  const y = GROUND - b.height + HALF * k;
  return { f: { x: b.left + b.width / 2, y, k }, base: (GROUND - y) / k };
};

const [one, two, three] = bays.map(frameOf) as [ReturnType<typeof frameOf>, ReturnType<typeof frameOf>, ReturnType<typeof frameOf>];
/** The ink gives out part of the way round the third arc. */
const STOP = { arcs: 2, share: 0.46 };
const stop = brokenPath(three.base, STOP.arcs, STOP.share, three.f);

/** One unbroken stroke: down the margin, over both answered questions, and part of the way over the third. */
export const threadLine =
  `M0 0V${GROUND - 30}Q0 ${GROUND} 30 ${GROUND}` +
  archPath(one.base, 0, one.f, true) +
  archPath(two.base, 0, two.f, true) +
  stop.d;

/** Shares of that stroke at which the pen enters and leaves each finished arch. */
export const shares: ReadonlyArray<readonly [from: number, to: number]> = (() => {
  const lead = GROUND - 30 + 48.7 + (bays[0].left - 30);
  const l1 = archLength(one.base) * one.f.k;
  const gap1 = bays[1].left - bays[0].left - bays[0].width;
  const l2 = archLength(two.base) * two.f.k;
  const gap2 = bays[2].left - bays[1].left - bays[1].width;
  const total = lead + l1 + gap1 + l2 + gap2 + archLength(three.base, STOP.arcs, STOP.share) * three.f.k;
  const s = (v: number) => Math.round((v / total) * 1000) / 1000;
  return [
    [s(lead), s(lead + l1)],
    [s(lead + l1 + gap1), s(lead + l1 + gap1 + l2)],
  ];
})();
export const penStop: Pt = stop.end;
export const needle: Pt = stop.centre;

/** The thin line inside each finished arch. */
export const innerLines = [archPath(one.base, -7 / one.f.k, one.f), archPath(two.base, -8 / two.f.k, two.f)];

/** Construction left under an arch, in arch units, for one side or both. */
export const headGuides = {
  circles: [`M${-CUSP_R} 0A${CUSP_R} ${CUSP_R} 0 0 1 ${CUSP_R} 0`, `M${-FOIL_R} 0A${FOIL_R} ${FOIL_R} 0 0 1 ${FOIL_R} 0`],
  foils: [
    ...foilCentres.map((c) => circle(c, FOIL)),
    ...foilCentres.map((c) => circle({ x: -c.x, y: c.y }, FOIL)),
    // Upper half only: the reading starts right under the springing line.
    ...[shoulderCentre.x, -shoulderCentre.x].map((x) => `M${n(x - SHOULDER)} 0A${n(SHOULDER)} ${n(SHOULDER)} 0 0 1 ${n(x + SHOULDER)} 0`),
  ],
  rays: [1, -1]
    .flatMap((s) =>
      CUSPS.map((deg) => {
        const a = polar(FOIL_R - 9, deg);
        const b = polar(HALF + 12, deg);
        return `M${n(a.x * s)} ${n(a.y)}L${n(b.x * s)} ${n(b.y)}`;
      }),
    )
    .join(""),
};
export const openArch = { ...three.f, base: three.base, outline: archPath(three.base) };
