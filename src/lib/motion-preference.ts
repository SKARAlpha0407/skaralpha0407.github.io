/**
 * One answer to "may this move?", combining the OS setting with the
 * site's own switch. Stored outside React so WebGL can read it too.
 */
const KEY = "motion";
const QUERY = "(prefers-reduced-motion: reduce)";
type Listener = () => void;
const listeners = new Set<Listener>();
let userOff = false;
let started = false;

const emit = () => {
  document.documentElement.dataset.motion = motionAllowed() ? "on" : "off";
  listeners.forEach((l) => l());
};

const start = () => {
  if (started || typeof window === "undefined") return;
  started = true;
  try {
    userOff = localStorage.getItem(KEY) === "off";
  } catch {
    userOff = false;
  }
  window.matchMedia(QUERY).addEventListener("change", emit);
  document.documentElement.dataset.motion = motionAllowed() ? "on" : "off";
};

export const osReducesMotion = (): boolean => typeof window !== "undefined" && window.matchMedia(QUERY).matches;

export function motionAllowed(): boolean {
  return typeof window !== "undefined" && !userOff && !osReducesMotion();
}

export function setMotionOff(off: boolean): void {
  userOff = off;
  try {
    localStorage.setItem(KEY, off ? "off" : "on");
  } catch {
    /* private mode: the switch still works for this visit */
  }
  emit();
}

export function subscribeMotion(listener: Listener): () => void {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}
