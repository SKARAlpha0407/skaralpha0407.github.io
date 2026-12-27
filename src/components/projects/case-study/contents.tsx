"use client";
import { useEffect, useState } from "react";
import styles from "./contents.module.css";

export interface Part {
  id: string;
  label: string;
}

/** The list of parts. On desktop it starts under the header, then docks into the top bar between the mark and the menu. */
export function Contents({ parts }: { parts: readonly Part[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    // A part is current while it covers the line a third of the way down the window.
    const seen = new Set<string>();
    const watch = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
        setCurrent(parts.findLast((p) => seen.has(p.id))?.id ?? null);
      },
      { rootMargin: "-34% 0px -65% 0px" },
    );
    parts.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) watch.observe(el);
    });
    return () => watch.disconnect();
  }, [parts]);

  return (
    <nav aria-label="On this page" className={styles.contents}>
      <ul>
        {parts.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={current === id ? "location" : undefined}>
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
