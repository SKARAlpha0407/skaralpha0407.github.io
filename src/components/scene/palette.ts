import { clamp, lerp } from "@/lib/utils";

type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2) as Rgb;

export interface Sky {
  zenith: Rgb;
  mid: Rgb;
  low: Rgb;
  horizon: Rgb;
  sunColor: Rgb;
  /** x across the view, y above the horizon (0 to 1). */
  sun: [number, number];
  sunPower: number;
  moon: [number, number];
  moonPower: number;
  stars: number;
  lights: number;
}
interface Key extends Sky {
  hour: number;
}

const key = (hour: number, c: [string, string, string, string, string], sun: [number, number], sunPower: number, moon: [number, number], moonPower: number, stars: number, lights: number): Key => ({
  hour,
  zenith: hex(c[0]),
  mid: hex(c[1]),
  low: hex(c[2]),
  horizon: hex(c[3]),
  sunColor: hex(c[4]),
  sun,
  sunPower,
  moon,
  moonPower,
  stars,
  lights,
});

/** One night, sunset to sunrise. The sun leaves on the right and comes back on the left. */
const night: readonly Key[] = [
  key(18.4, ["#2f2a86", "#9a3f9f", "#ff5f8f", "#ffb35c", "#ffcf7a"], [0.6, 0.245], 1, [0.2, 0.2], 0, 0, 0.32),
  key(19.0, ["#231f6b", "#7a3295", "#f04c86", "#ff8f52", "#ffa45c"], [0.6, 0.02], 0.85, [0.2, 0.3], 0, 0.15, 0.6),
  key(19.7, ["#151549", "#4b2380", "#b83a86", "#ff7466", "#ff7f5c"], [0.6, -0.16], 0.42, [0.2, 0.45], 0.2, 0.5, 0.9),
  key(21.0, ["#0a0924", "#1f1450", "#5a2273", "#b13f7e", "#c74a78"], [0.6, -0.4], 0.1, [0.24, 0.66], 0.8, 0.9, 1),
  key(24.0, ["#06051a", "#110c38", "#2c1658", "#6a2c74", "#803a7a"], [0.6, -0.6], 0, [0.36, 0.78], 1, 1, 1),
  key(27.2, ["#080a24", "#161a4a", "#30306e", "#6e4a86", "#7a5a94"], [0.36, -0.4], 0, [0.62, 0.6], 0.8, 0.9, 0.8),
  key(28.8, ["#24317a", "#6e58a8", "#ee7f9a", "#ffb27e", "#ffb070"], [0.36, -0.1], 0.5, [0.74, 0.34], 0.15, 0.15, 0.45),
  key(29.8, ["#4a68bd", "#c184bd", "#ff9a8f", "#ffd890", "#ffdf9a"], [0.36, 0.2], 1, [0.8, 0.2], 0, 0, 0.12),
];

export function skyAt(hour: number): Sky {
  let i = 0;
  while (i < night.length - 2 && hour > night[i + 1]!.hour) i++;
  const a = night[i]!;
  const b = night[i + 1]!;
  const t = clamp((hour - a.hour) / (b.hour - a.hour), 0, 1);
  const m = <T extends readonly number[]>(p: T, q: T): T => p.map((v, k) => lerp(v, q[k]!, t)) as unknown as T;
  return {
    zenith: m(a.zenith, b.zenith),
    mid: m(a.mid, b.mid),
    low: m(a.low, b.low),
    horizon: m(a.horizon, b.horizon),
    sunColor: m(a.sunColor, b.sunColor),
    sun: m(a.sun, b.sun),
    sunPower: lerp(a.sunPower, b.sunPower, t),
    moon: m(a.moon, b.moon),
    moonPower: lerp(a.moonPower, b.moonPower, t),
    stars: lerp(a.stars, b.stars, t),
    lights: lerp(a.lights, b.lights, t),
  };
}
