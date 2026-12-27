"use client";
import { useSyncExternalStore } from "react";
import { ScrollTrigger } from "@/animations/gsap-config";
import { sections } from "@/data/site";
import { getStory, subscribeStory } from "@/lib/story-time";
import { clamp, lerp } from "@/lib/utils";
import type { SectionId } from "@/types";
import { ROUTE, STOPS } from "./city-map-data";

/* ---- which section, for React ------------------------------------- */

const section = (): SectionId => getStory().section;
const firstSection = (): SectionId => "top";
/** Re-renders only when the section changes, not on scroll. */
export const useCurrentSection = (): SectionId => useSyncExternalStore(subscribeStory, section, firstSection);

/* ---- how far along, for direct DOM writes -------------------------- */

type Listener = (stop: number) => void;
const listeners = new Set<Listener>();
let marks: number[] = [];
let current = 0;
let release: (() => void) | null = null;

/** Page progress at which each section's top meets the top of the window. */
function measure(): void {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const next = sections.flatMap(({ id }) => {
    const el = document.getElementById(id);
    if (!el) return [];
    const box = el.closest(".pin-spacer") ?? el;
    return [clamp((box.getBoundingClientRect().top + window.scrollY) / max, 0, 1)];
  });
  marks = next.length === sections.length ? next : [];
  update(getStory().progress);
}

function update(progress: number): void {
  let stop = 0;
  marks.forEach((from, i) => {
    const to = marks[i + 1];
    if (progress < from) return;
    stop = to === undefined || to <= from ? i : i + clamp((progress - from) / (to - from), 0, 1);
  });
  if (marks.length && progress > 0.9995) stop = marks.length - 1;
  current = stop;
  listeners.forEach((l) => l(stop));
}

/**
 * The reader's place counted in stops: 2 is the top of the third section,
 * 2.5 is halfway from there to the fourth.
 */
export function subscribeStop(listener: Listener): () => void {
  listeners.add(listener);
  if (!release) {
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    ScrollTrigger.addEventListener("refresh", measure);
    const unsubscribe = subscribeStory((s) => update(s.progress));
    release = () => {
      resize.disconnect();
      ScrollTrigger.removeEventListener("refresh", measure);
      unsubscribe();
    };
    measure();
  } else listener(current);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    release?.();
    release = null;
  };
}
export const getStop = (): number => current;

/* ---- the line on the map ------------------------------------------- */

interface Sample {
  x: number;
  y: number;
  angle: number;
}
interface Route {
  length: number;
  samples: Sample[];
  /** Distance along the line of each stop, in section order. */
  stops: number[];
}
const STEPS = 420;
let route: Route | null = null;

/** The path is read once per page view. After that, moving the arrow is a table lookup. */
function readRoute(): Route {
  if (route) return route;
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", ROUTE);
  const length = path.getTotalLength();
  const points = Array.from({ length: STEPS + 1 }, (_, i) => path.getPointAtLength((i / STEPS) * length));
  const samples = points.map(({ x, y }, i): Sample => {
    const a = points[Math.max(0, i - 4)]!;
    const b = points[Math.min(STEPS, i + 4)]!;
    return { x, y, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  });
  const stops = sections.map(({ id }) => {
    const [sx, sy] = STOPS[id];
    const gaps = samples.map((p) => Math.hypot(p.x - sx, p.y - sy));
    return (gaps.indexOf(Math.min(...gaps)) / STEPS) * length;
  });
  route = { length, samples, stops };
  return route;
}

/** Put the arrow, and the travelled part of the line, at a stop. */
export function placeOnRoute(stop: number, arrow: SVGGElement | null, done: SVGPathElement | null): void {
  const { length, samples, stops } = readRoute();
  const i = Math.min(Math.floor(stop), stops.length - 1);
  const from = stops[i]!;
  const distance = lerp(from, stops[i + 1] ?? from, stop - i);
  const f = (distance / length) * STEPS;
  const a = samples[Math.floor(f)]!;
  const b = samples[Math.min(STEPS, Math.floor(f) + 1)]!;
  const t = f - Math.floor(f);
  arrow?.setAttribute("transform", `translate(${lerp(a.x, b.x, t).toFixed(2)} ${lerp(a.y, b.y, t).toFixed(2)}) rotate(${(lerp(a.angle, b.angle, t) + 90).toFixed(1)})`);
  done?.setAttribute("stroke-dasharray", `${distance.toFixed(1)} ${length.toFixed(1)}`);
}
