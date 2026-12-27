import { Fragment } from "react";
import { cx } from "@/lib/utils";
import styles from "../work.module.css";

/** What it was built with, as one line of text. Names never break in the middle. */
export function Stack({ items }: { items: readonly string[] }) {
  return (
    <p className={cx("hud", styles.stack)}>
      <span className="sr-only">Built with </span>
      {items.map((item, i) => (
        <Fragment key={item}>
          <span>
            {item}
            {i < items.length - 1 && ","}
          </span>{" "}
        </Fragment>
      ))}
    </p>
  );
}
