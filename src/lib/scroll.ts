import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null): void => void (lenis = l);
export const getLenis = (): Lenis | null => lenis;

/** Scroll to a section and move focus with it, so keyboard and screen-reader users land there too. */
export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const focus = () => {
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  };
  if (lenis) lenis.scrollTo(id === "top" ? 0 : el, { duration: 1.5, onComplete: focus });
  else {
    el.scrollIntoView();
    focus();
  }
  history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
}
