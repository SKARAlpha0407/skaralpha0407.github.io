export const cx = (...parts: Array<string | false | null | undefined>): string => parts.filter(Boolean).join(" ");
export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** 25.5 -> "01:30" */
export const formatHour = (hour: number): string => {
  const m = Math.round((((hour % 24) + 24) % 24) * 60) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
