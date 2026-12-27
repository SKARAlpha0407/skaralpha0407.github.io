"use client";
import { useEffect, useRef } from "react";
import { sections } from "@/data/site";
import { subscribeStory } from "@/lib/story-time";
import { formatHour } from "@/lib/utils";
import styles from "./story-clock.module.css";

const first = sections[0]!;
const last = sections[sections.length - 1]!;
const labels = new Map(sections.map((s) => [s.id, s.label]));
/** The painted sky turns 300 degrees in a night: sun down on one side, moon over the top, sun up on the other. */
const turn = (hour: number) => ((hour - first.hour) / (last.hour - first.hour)) * 300;

/** The hour of the night the page has reached. Written straight to the DOM so scrolling never re-renders React. */
export function StoryClock() {
  const sky = useRef<HTMLSpanElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      subscribeStory(({ hour, section }) => {
        const clock = formatHour(hour);
        const name = labels.get(section) ?? "";
        if (sky.current) sky.current.style.transform = `rotate(${turn(hour).toFixed(1)}deg)`;
        if (time.current && time.current.textContent !== clock) time.current.textContent = clock;
        if (label.current && label.current.textContent !== name) label.current.textContent = name;
      }),
    [],
  );

  return (
    <div role="group" aria-label="Story clock" className={styles.clock}>
      <span className={styles.window} aria-hidden="true">
        <span ref={sky} className={styles.sky} />
      </span>
      <span ref={time} className={styles.time}>
        {formatHour(first.hour)}
      </span>{" "}
      <span ref={label} className={styles.label}>
        {first.label}
      </span>
    </div>
  );
}
