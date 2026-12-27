"use client";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useSectionReveals } from "@/animations/scroll-animations";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { cx } from "@/lib/utils";
import { Details } from "./details";
import { ALL, blanks, DEFAULT_PICK, litBy, perRow, skills, storeys, works, type Pick } from "./skill-data";
import styles from "./arsenal.module.css";

interface Props {
  /** Prefix of the shapes in the sprite. */
  artId: string;
  crown: ReactNode;
  cupola: ReactNode;
  backdrop: ReactNode;
}

/** A fixed shuffle, so windows come on in the same untidy order on every visit. */
const nightfall = (count: number): number[] => {
  let seed = 7;
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
};

const ARROWS: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Tab visits every window. Arrow keys are a shortcut: they move to the nearest one in that direction. */
function walk(e: KeyboardEvent<HTMLElement>) {
  const dir = ARROWS[e.key];
  const from = e.target;
  if (!dir || e.metaKey || e.ctrlKey || e.altKey || !(from instanceof HTMLButtonElement)) return;
  const a = from.getBoundingClientRect();
  let best: HTMLButtonElement | undefined;
  let least = Infinity;
  e.currentTarget.querySelectorAll<HTMLButtonElement>("button[aria-pressed]").forEach((el) => {
    const b = el.getBoundingClientRect();
    const dx = b.left + b.width / 2 - a.left - a.width / 2;
    const dy = b.top + b.height / 2 - a.top - a.height / 2;
    const ahead = dx * dir[0] + dy * dir[1];
    const aside = Math.abs(dir[0] ? dy : dx);
    if (ahead < 8 || (dir[0] && aside > a.height / 2)) return;
    const cost = ahead + aside * 2;
    if (cost < least) [best, least] = [el, cost];
  });
  if (!best) return;
  e.preventDefault();
  best.focus();
}

export function SkillPalace({ artId, crown, cupola, backdrop }: Props) {
  const root = useRef<HTMLElement>(null);
  const palace = useRef<HTMLDivElement>(null);
  const building = useRef<HTMLFieldSetElement>(null);
  const entrance = useRef<gsap.core.Timeline | null>(null);
  const [pick, setPick] = useState<Pick>(DEFAULT_PICK);
  const motion = useMotionAllowed();
  const lit = litBy(pick);
  useSectionReveals(root);

  // Nightfall: every window comes on, one after another, then only the chosen project stays lit.
  useGSAP(
    () => {
      const el = palace.current;
      if (!motion || !el) return;
      const windows = gsap.utils.toArray<HTMLElement>("[data-lamp='window']", el);
      const shops = gsap.utils.toArray<HTMLElement>("[data-lamp='shop']", el);
      const all = [...windows, ...shops];
      const order = nightfall(windows.length).map((i) => windows[i]!);
      const stays = (lamp: HTMLElement) => lamp.closest("button")?.dataset.lit === "true";
      const settle = () => {
        el.removeAttribute("data-nightfall");
        gsap.set(all, { clearProps: "opacity" });
        entrance.current = null;
      };
      el.setAttribute("data-nightfall", "");
      gsap.set(all, { opacity: 0 });
      entrance.current = gsap
        .timeline({
          onComplete: settle,
          scrollTrigger: { trigger: building.current, start: "top 52%", once: true },
        })
        .to(order, { opacity: 1, duration: 0.16, ease: "power2.out", stagger: { amount: 0.85 } }, 0)
        .to(shops, { opacity: 1, duration: 0.16, ease: "power2.out", stagger: { amount: 0.5 } }, 0.1)
        .to(all.filter((l) => !stays(l)), { opacity: 0, duration: 0.32, ease: "power1.inOut" }, 1.2);
      return () => {
        el.removeAttribute("data-nightfall");
        entrance.current = null;
      };
    },
    { scope: root, dependencies: [motion], revertOnUpdate: true },
  );

  /** Choosing the current choice again lights the whole palace. */
  const choose = (next: Pick) => {
    entrance.current?.progress(1);
    setPick((now) => (now.kind === next.kind && now.id === next.id && next.kind !== "group" ? { kind: "group", id: ALL } : next));
  };

  const category = (id: string, label: string) => {
    const on = pick.kind === "group" && pick.id === id;
    return (
      <label className={cx(styles.category, on && styles.chosen)}>
        <input type="radio" name="skill-category" className={styles.radio} checked={on} onChange={() => choose({ kind: "group", id })} />
        <span className={styles.lantern} aria-hidden="true" />
        {label}
      </label>
    );
  };

  const plan = { "--top": storeys[0]?.width, "--base": storeys.at(-1)?.width, "--shops": works.length } as CSSProperties;

  return (
    <section id="arsenal" data-hour="24.6" aria-labelledby="arsenal-title" ref={root} className={styles.section} style={plan}>
      {backdrop}
      <div className={cx("shell", styles.frame)}>
        <div className={styles.scene}>
          <div className={styles.head}>
            <h2 id="arsenal-title" data-split className={cx("display", styles.headline)}>
              Every skill here has work behind it
            </h2>
            <p data-reveal className={styles.intro}>
              Each window is a skill. Each shop on the street is a project. Pick either one and the lights show what goes with it.
            </p>
          </div>

          <div ref={palace} className={styles.palace} onKeyDown={walk}>
            <div className={styles.sky}>
              <div className={styles.details} aria-live="polite" aria-atomic="true">
                <Details pick={pick} />
              </div>
            </div>
            <fieldset ref={building} className={styles.building}>
              <legend className="sr-only">Skills by category. Choose a category or a single skill.</legend>
              <div className={styles.crown}>
                {crown}
                {category(ALL, `All ${skills.length} skills`)}
              </div>
              {storeys.map(({ wings, width }, level) => (
                <div
                  key={wings[0]?.id ?? level}
                  className={styles.storey}
                  style={{ "--width": width, "--windows": wings.reduce((sum, w) => sum + w.skills.length, 0), "--level": level } as CSSProperties}
                >
                  <span className={styles.roof} aria-hidden="true">
                    {level === 2 && cupola}
                    {level === 2 && cupola}
                  </span>
                  {wings.map((wing) => (
                    <div key={wing.id} className={styles.wing} style={{ "--count": wing.skills.length, "--per": perRow(wing.skills.length) } as CSSProperties}>
                      {category(wing.id, wing.label)}
                      <ul className={styles.windows} aria-label={wing.label}>
                        {wing.skills.map((skill) => {
                          const pressed = pick.kind === "skill" && pick.id === skill.name;
                          return (
                            <li key={skill.name}>
                              <button
                                type="button"
                                className={cx(styles.window, pressed && styles.chosen)}
                                data-lit={lit.skills.has(skill.name)}
                                aria-pressed={pressed}
                                onClick={() => choose({ kind: "skill", id: skill.name })}
                              >
                                <svg className={styles.bay} viewBox="0 0 100 88" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                                  <use href={`#${artId}-bay`} />
                                </svg>
                                <span className={cx(styles.lamp, "keep-fade")} data-lamp="window" aria-hidden="true">
                                  <svg viewBox="0 0 100 88" preserveAspectRatio="none" focusable="false">
                                    <use href={`#${artId}-lamp`} />
                                  </svg>
                                </span>
                                <span className={styles.name}>{skill.name}</span>
                              </button>
                            </li>
                          );
                        })}
                        {/* bricked-up arches fill the row when a wing is its own storey */}
                        {Array.from({ length: blanks(wing.skills.length) }, (_, i) => (
                          <li key={i} className={styles.blind} aria-hidden="true">
                            <svg className={styles.bay} viewBox="0 0 100 88" focusable="false">
                              <use href={`#${artId}-blind`} />
                            </svg>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </fieldset>

            <ul className={styles.street} aria-label="Projects">
              {works.map((work) => {
                const pressed = pick.kind === "work" && pick.id === work.label;
                return (
                  <li key={work.label}>
                    <button
                      type="button"
                      className={cx(styles.shop, pressed && styles.chosen)}
                      data-lit={lit.works.has(work.label)}
                      aria-pressed={pressed}
                      onClick={() => choose({ kind: "work", id: work.label })}
                    >
                      <span className={styles.sign}>{work.label}</span>
                      <span className={styles.front} aria-hidden="true">
                        <svg viewBox="0 0 100 62" preserveAspectRatio="none" focusable="false">
                          <use href={`#${artId}-shop`} />
                        </svg>
                      </span>
                      <span className={cx(styles.lamp, "keep-fade")} data-lamp="shop" aria-hidden="true">
                        <svg viewBox="0 0 100 62" preserveAspectRatio="none" focusable="false">
                          <use href={`#${artId}-shoplamp`} />
                        </svg>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
