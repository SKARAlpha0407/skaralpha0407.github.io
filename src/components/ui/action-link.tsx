"use client";
import Link from "next/link";
import { useRef, type ComponentProps, type ReactNode } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { cx } from "@/lib/utils";
import styles from "./action-link.module.css";

interface Props extends Omit<ComponentProps<typeof Link>, "children"> {
  children: ReactNode;
  tone?: "solid" | "line" | "ink";
  /** Pull towards the pointer. For the one or two main actions in a view. */
  magnetic?: boolean;
}

/** The site's button. Always a real link. External links open in a new tab and say so to screen readers. */
export function ActionLink({ children, tone = "solid", magnetic = false, className, href, ...rest }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const motion = useMotionAllowed();
  const external = typeof href === "string" && /^https?:/.test(href);

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || !magnetic || !motion || !contextSafe || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
      const move = contextSafe((e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.22);
        y((e.clientY - r.top - r.height / 2) * 0.3);
      }) as (e: PointerEvent) => void;
      const leave = contextSafe(() => {
        x(0);
        y(0);
      }) as () => void;
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    },
    { dependencies: [motion, magnetic], revertOnUpdate: true },
  );

  return (
    <Link
      ref={ref}
      href={href}
      className={cx(styles.action, styles[tone], className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : null)}
      {...rest}
    >
      <span className={styles.label}>{children}</span>
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}
