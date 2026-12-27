"use client";
import { useEffect, useRef } from "react";
import styles from "./scene.module.css";

/**
 * The city behind the page. Decorative: every word it shows also exists as
 * real text. The painted sky below is what people see before WebGL is ready,
 * or if it never is.
 */
export function Scene() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const root = document.documentElement;
    const begin = () =>
      void import("./renderer").then(({ startScene }) => {
        if (gone) return;
        stop = startScene(el, (live) => {
          if (live) root.dataset.scene = "live";
          else delete root.dataset.scene;
        });
      });
    // Let the text paint first; the scene is an enhancement.
    const id = window.setTimeout(begin, 0);
    return () => {
      gone = true;
      clearTimeout(id);
      stop?.();
    };
  }, []);

  return (
    <div className={styles.scene} aria-hidden="true">
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  );
}
