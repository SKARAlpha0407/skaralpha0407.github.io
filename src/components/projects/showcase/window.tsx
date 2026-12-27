import type { ReactNode } from "react";
import type { Project } from "@/types";
import { projectArt } from "@/components/projects/registry";
import { cx } from "@/lib/utils";
import styles from "../work.module.css";

interface Props {
  slug: Project["slug"];
  wide?: boolean;
  className?: string;
  /** Lies on the stone, behind the opening. */
  onStone?: ReactNode;
  /** Lies in the opening, in front of the artwork. */
  inOpening?: ReactNode;
}

/**
 * A jharokha with a real reveal: an outer arch, a stone lip, a line of shadow,
 * then the artwork at the back. Lip and artwork move by different amounts, so
 * the opening has depth. The outer arch and the opening itself never move.
 */
export function Window({ slug, wide = false, className, onStone, inOpening }: Props) {
  const Art = projectArt[slug];
  const arch = wide ? "clip-arch-wide" : "clip-arch";
  return (
    <div className={cx(styles.window, arch, className)} data-window>
      <div className={cx(styles.lip, arch)} data-layer="lip" />
      {onStone}
      <div className={cx(styles.shadow, arch)} />
      <div className={cx(styles.opening, arch)}>
        <div className={styles.art} data-layer="art">
          <Art />
        </div>
        {inOpening}
      </div>
      <div className={styles.light} data-layer="light" aria-hidden="true" />
    </div>
  );
}
