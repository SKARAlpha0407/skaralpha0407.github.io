"use client";
import { useRef, type MouseEvent, type ReactNode } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import styles from "../work.module.css";

interface Props {
  as?: "article" | "li";
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  /** Let a click anywhere on the window follow the project's one real link. */
  forwardClicks?: boolean;
}

/** How far each layer moves, in pixels, when the pointer is at the edge of the window. */
const REACH = { lip: 9, art: -26 } as const;

/**
 * Looking into a window: the stone lip leans towards the pointer, the artwork behind it
 * slides the other way, and a warm light follows. Keyboard focus gets the same
 * response, as if looking in from the upper left.
 */
export function Depth({ as: Tag = "article", children, className, labelledBy, forwardClicks = false }: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const motion = useMotionAllowed();

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      const win = root?.querySelector<HTMLElement>("[data-window]");
      if (!motion || !root || !win || !contextSafe) return;
      const area = forwardClicks ? win : root;
      const layer = (name: string) => win.querySelector<HTMLElement>(`[data-layer="${name}"]`);

      const movers = (Object.keys(REACH) as Array<keyof typeof REACH>).flatMap((name) => {
        const el = layer(name);
        if (!el) return [];
        const to = { duration: 0.9, ease: "power3" };
        return [{ reach: REACH[name], x: gsap.quickTo(el, "x", to), y: gsap.quickTo(el, "y", to) }];
      });
      const light = layer("light");
      const lightX = light && gsap.quickTo(light, "x", { duration: 0.6, ease: "power3" });
      const lightY = light && gsap.quickTo(light, "y", { duration: 0.6, ease: "power3" });

      /** px and py run from -1 to 1 across the window. */
      const look = contextSafe((px: number, py: number) => {
        movers.forEach((m) => {
          m.x(px * m.reach);
          m.y(py * m.reach * 0.6);
        });
        lightX?.((px * win.offsetWidth) / 2);
        lightY?.((py * win.offsetHeight) / 2);
      }) as (px: number, py: number) => void;

      const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      const clamp = gsap.utils.clamp(-1, 1);
      const move = (e: PointerEvent) => {
        const r = win.getBoundingClientRect();
        look(clamp(((e.clientX - r.left) / r.width) * 2 - 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1));
      };
      const rest = () => look(0, 0);
      const focus = (e: FocusEvent) => {
        if (e.target instanceof Element && e.target.matches(":focus-visible")) look(-0.5, -0.35);
      };

      if (fine) {
        area.addEventListener("pointermove", move);
        area.addEventListener("pointerleave", rest);
      }
      root.addEventListener("focusin", focus);
      root.addEventListener("focusout", rest);
      return () => {
        area.removeEventListener("pointermove", move);
        area.removeEventListener("pointerleave", rest);
        root.removeEventListener("focusin", focus);
        root.removeEventListener("focusout", rest);
      };
    },
    { scope: ref, dependencies: [motion, forwardClicks], revertOnUpdate: true },
  );

  // A pointer shortcut only: the link itself stays the one accessible control.
  const onClick = (e: MouseEvent<HTMLElement>) => {
    if (!forwardClicks || !(e.target instanceof Element) || !e.target.closest("[data-window]")) return;
    const { ctrlKey, metaKey, shiftKey, altKey } = e;
    ref.current
      ?.querySelector<HTMLAnchorElement>("[data-project-link]")
      ?.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, view: window, ctrlKey, metaKey, shiftKey, altKey }));
  };

  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        ref.current = el;
      }}
      className={`${styles.depth} ${className ?? ""}`}
      aria-labelledby={labelledBy}
      data-panel={forwardClicks ? "" : undefined}
      onClick={onClick}
    >
      {children}
    </Tag>
  );
}
