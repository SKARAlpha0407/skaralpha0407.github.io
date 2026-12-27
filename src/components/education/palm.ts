import { n } from "./geometry";

const RAD = Math.PI / 180;
/** Direction of each frond, its length, and how far the tip hangs. All as shares of `size`. */
const FRONDS: ReadonlyArray<readonly [deg: number, length: number, drop: number]> = [
  [-166, 1, 0.5],
  [-146, 1.06, 0.3],
  [-120, 0.98, 0.06],
  [-88, 0.86, 0],
  [-60, 0.98, 0.08],
  [-34, 1.08, 0.3],
  [-13, 1, 0.52],
  [6, 0.72, 0.7],
  [176, 0.74, 0.72],
];

/** The crown of a palm: solid ribs, and the leaflets that hang from them. */
export function palmCrown(cx: number, cy: number, size: number): { ribs: string; leaflets: string } {
  let ribs = "";
  let leaflets = "";
  for (const [deg, length, drop] of FRONDS) {
    const ux = Math.cos(deg * RAD);
    const uy = Math.sin(deg * RAD);
    const l = length * size;
    const tip = { x: cx + ux * l, y: cy + uy * l * 0.8 + drop * size };
    const mid = { x: cx + ux * l * 0.56, y: cy + uy * l * 0.92 - size * 0.16 };
    ribs += `M${n(cx)} ${n(cy)}Q${n(mid.x)} ${n(mid.y)} ${n(tip.x)} ${n(tip.y)}Q${n(mid.x)} ${n(mid.y + size * 0.09)} ${n(cx)} ${n(cy + size * 0.07)}Z`;
    for (let i = 2; i <= 15; i++) {
      const t = i / 15;
      const x = (1 - t) ** 2 * cx + 2 * (1 - t) * t * mid.x + t * t * tip.x;
      const y = (1 - t) ** 2 * cy + 2 * (1 - t) * t * mid.y + t * t * tip.y;
      const len = size * 0.3 * Math.sin(Math.PI * (0.12 + t * 0.78));
      // Leaflets point outwards near the tip and hang near the heart.
      const dx = ux * len * (0.45 + 0.5 * t);
      leaflets += `M${n(x)} ${n(y)}q${n(dx * 0.7)} ${n(len * 0.3)} ${n(dx)} ${n(len * 0.95)}`;
    }
  }
  return { ribs, leaflets };
}
