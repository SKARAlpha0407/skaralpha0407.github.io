"use client";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { setMotionOff } from "@/lib/motion-preference";
import { cx } from "@/lib/utils";
import styles from "./motion-switch.module.css";

const REASON = "Your device asks for reduced motion, so motion stays off here.";

/** Stops everything on the page that moves by itself. The device setting always wins. */
export function MotionSwitch({ className, explain = false }: { className?: string; explain?: boolean }) {
  const motion = useMotionAllowed();
  const locked = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <>
      <button
        type="button"
        className={cx(styles.switch, className)}
        aria-pressed={motion}
        aria-disabled={locked || undefined}
        title={locked ? REASON : undefined}
        onClick={() => !locked && setMotionOff(motion)}
      >
        <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          {motion ? <path d="M1 6.5q3-4 6 0t6 0t6 0M1 13.5q3-4 6 0t6 0t6 0" /> : <path d="M1 6.5H19M1 13.5H19" />}
        </svg>
        Motion <span aria-hidden="true">{motion ? "on" : "off"}</span>
      </button>
      {explain && locked && <p className={styles.reason}>{REASON}</p>}
    </>
  );
}
