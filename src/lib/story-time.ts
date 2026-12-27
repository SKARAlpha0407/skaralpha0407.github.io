/**
 * Story time. Scrolling moves the page through one night in Jaipur.
 * Each section carries data-hour; between section centres the hour is
 * interpolated. The clock, minimap and sky all read this one value.
 */
import type { SectionId } from "@/types";
import { sections } from "@/data/site";
import { clamp, lerp } from "./utils";

export interface StoryState {
  hour: number;
  /** 0 to 1 through the page. */
  progress: number;
  section: SectionId;
}

type Listener = (s: StoryState) => void;
const listeners = new Set<Listener>();
let state: StoryState = { hour: sections[0]!.hour, progress: 0, section: "top" };
let stops: Array<{ id: SectionId; hour: number; top: number; mid: number }> = [];
let queued = false;
let max = 1;

export const getStory = (): StoryState => state;
export function subscribeStory(l: Listener): () => void {
  listeners.add(l);
  l(state);
  return () => listeners.delete(l);
}

export function measureStory(): void {
  const y = window.scrollY;
  max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  stops = sections.flatMap((s) => {
    const el = document.getElementById(s.id);
    if (!el) return [];
    const r = el.getBoundingClientRect();
    return [{ id: s.id, hour: s.hour, top: r.top + y, mid: r.top + y + r.height / 2 }];
  });
  update();
}

function update(): void {
  queued = false;
  const first = stops[0];
  if (!first) return;
  const vh = window.innerHeight;
  const y = window.scrollY;
  const centre = y + vh / 2;
  let hour = first.hour;
  let section = first.id;
  stops.forEach((s, i) => {
    if (y + vh * 0.45 >= s.top) section = s.id;
    const next = stops[i + 1];
    if (centre >= s.mid) hour = next ? lerp(s.hour, next.hour, clamp((centre - s.mid) / (next.mid - s.mid), 0, 1)) : s.hour;
  });
  const last = stops[stops.length - 1]!;
  if (y >= max - 2) {
    hour = last.hour;
    section = last.id;
  }
  state = { hour, progress: clamp(y / max, 0, 1), section };
  listeners.forEach((l) => l(state));
}

export function startStory(): () => void {
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  const ro = new ResizeObserver(() => measureStory());
  ro.observe(document.body);
  window.addEventListener("scroll", onScroll, { passive: true });
  measureStory();
  return () => {
    ro.disconnect();
    window.removeEventListener("scroll", onScroll);
  };
}
