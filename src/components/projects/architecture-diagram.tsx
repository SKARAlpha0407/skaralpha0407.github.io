"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { cx } from "@/lib/utils";
import type { ArchitectureNode, Project } from "@/types";
import { columnGap, inOrder, nominalTall, nominalWide, tallRoutes, wideRoutes, type Boxes, type Route } from "./case-study/diagram-geometry";
import styles from "./case-study/diagram.module.css";

type Kind = ArchitectureNode["kind"];
const KINDS: ReadonlyArray<{ kind: Kind; label: string }> = [
  { kind: "interface", label: "Screen or input" },
  { kind: "service", label: "Project code" },
  { kind: "model", label: "Model" },
  { kind: "store", label: "Stored data" },
  { kind: "external", label: "Outside service" },
];

interface Drawing {
  width: number;
  height: number;
  routes: Route[];
}
interface LinesProps extends Drawing {
  className: string | undefined;
  active: string | null;
}

/** Everything between the nodes: lines, arrowheads and labels. */
function Lines({ width, height, routes, className, active }: LinesProps) {
  const lit = (r: Route) => active !== null && (r.from === active || r.to === active);
  return (
    <svg className={cx(styles.lines, className)} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {routes.map((r) => (
        <g key={r.key} data-edge={r.from} data-state={active === null ? undefined : lit(r) ? "lit" : "dim"} className={styles.edge}>
          <path data-line pathLength={1} d={r.d} />
          {lit(r) && <path className={styles.flow} d={r.d} />}
          <path data-tip className={styles.tip} d="M0 0L-13 -7.5V7.5Z" transform={`translate(${r.tip.x} ${r.tip.y}) rotate(${r.tip.turn})`} />
          {r.label && (
            <text data-tip x={r.label.x} y={r.label.y} textAnchor={r.label.start ? "start" : "middle"} dominantBaseline="central">
              {r.label.text}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

const sentence = (names: string[]): string => names.join(", ").replace(/, ([^,]*)$/, " and $1");

/**
 * The parts of a system and how they connect. One set of nodes for every screen:
 * a grid on wide ones, a single column with a rail of lines on narrow ones.
 */
export function ArchitectureDiagram({ architecture }: { architecture: Project["architecture"] }) {
  const { caption, nodes, edges } = architecture;
  const id = useId();
  const board = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();
  const [pointed, setPointed] = useState<string | null>(null);
  const [kept, setKept] = useState<string | null>(null);
  const [measured, setMeasured] = useState<{ boxes: Boxes; width: number; height: number; wide: boolean } | null>(null);

  const ordered = useMemo(() => inOrder(nodes), [nodes]);
  const cols = Math.max(...nodes.map((o) => o.col)) + 1;
  const byId = useMemo(() => new Map(nodes.map((o) => [o.id, o])), [nodes]);
  const name = useCallback((key: string) => byId.get(key)?.label ?? key, [byId]);
  const active = pointed ?? kept;

  const wide = useMemo((): Drawing => {
    const size = measured?.wide ? measured : nominalWide(nodes);
    return { width: size.width, height: size.height, routes: wideRoutes(nodes, edges, size.boxes, size.width) };
  }, [measured, nodes, edges]);
  const tall = useMemo((): Drawing => {
    const size = measured && !measured.wide ? measured : nominalTall(nodes);
    return { width: size.width, height: size.height, routes: tallRoutes(nodes, edges, size.boxes) };
  }, [measured, nodes, edges]);

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const measure = () => {
      const boxes: Record<string, { x: number; y: number; w: number; h: number }> = {};
      el.querySelectorAll<HTMLElement>("[data-node]").forEach((node) => {
        boxes[node.dataset.node!] = { x: node.offsetLeft, y: node.offsetTop, w: node.offsetWidth, h: node.offsetHeight };
      });
      setMeasured({ boxes, width: el.clientWidth, height: el.clientHeight, wide: getComputedStyle(el).getPropertyValue("--layout").trim() === "wide" });
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // The signature moment: a request walks through the building and every room it reaches lights up.
  useGSAP(
    () => {
      const el = board.current;
      if (!el || !motion) return;
      const isWide = getComputedStyle(el).getPropertyValue("--layout").trim() === "wide";
      const step = isWide ? 0.42 : 0.2;
      const turn = new Map(ordered.map((o, i) => [o.id, isWide ? o.col : i]));
      const all = gsap.utils.selector(el);
      gsap.set(all("[data-line]"), { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(all("[data-tip]"), { opacity: 0 });
      gsap.set(all("[data-node]"), { opacity: 0.16 });
      const drawn = () => {
        gsap.set(all("[data-line]"), { clearProps: "strokeDasharray,strokeDashoffset" });
        el.dataset.drawn = "";
      };
      const tl = gsap.timeline({ paused: true, onComplete: drawn });
      ordered.forEach((o) => {
        tl.to(all(`[data-node="${o.id}"]`), { opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "opacity" }, (turn.get(o.id) ?? 0) * step);
      });
      all("[data-edge]").forEach((edge) => {
        const at = (turn.get(edge.getAttribute("data-edge") ?? "") ?? 0) * step + 0.12;
        tl.to(edge.querySelectorAll("[data-line]"), { strokeDashoffset: 0, duration: step * 1.5, ease: "power1.inOut" }, at);
        tl.to(edge.querySelectorAll("[data-tip]"), { opacity: 1, duration: 0.25, ease: "none", clearProps: "opacity" }, at + step * 1.3);
      });
      ScrollTrigger.create({ trigger: el, start: "top 72%", once: true, onEnter: () => void tl.play() });
      return () => void delete el.dataset.drawn;
    },
    { scope: board, dependencies: [motion, measured?.wide], revertOnUpdate: true },
  );

  const used = KINDS.filter(({ kind }) => nodes.some((o) => o.kind === kind));
  const chosen = active === null ? undefined : byId.get(active);
  const gets = edges.filter((e) => e.to === active);
  const gives = edges.filter((e) => e.from === active);

  return (
    <figure className={styles.figure} aria-labelledby={`${id}caption`}>
      <figcaption id={`${id}caption`} className={styles.caption}>
        {caption}
      </figcaption>

      <div className={styles.frame} data-cols={cols}>
        <div
          ref={board}
          className={styles.board}
          role="group"
          aria-label="Parts of the system. Their connections are listed after the diagram."
          style={{ "--cols": cols, "--gap": `${columnGap(cols) * 100}%` } as CSSProperties}
          onPointerLeave={() => setPointed(null)}
        >
          <Lines {...wide} active={active} className={styles.wide} />
          <Lines {...tall} active={active} className={styles.tall} />
          {ordered.map((o) => {
            const near = active === null || o.id === active || edges.some((e) => (e.from === active && e.to === o.id) || (e.to === active && e.from === o.id));
            return (
              <button
                key={o.id}
                type="button"
                data-node={o.id}
                data-kind={o.kind}
                data-dim={!near || undefined}
                aria-pressed={kept === o.id}
                className={styles.node}
                style={{ "--col": o.col + 1, "--row": o.row + 1 } as CSSProperties}
                onClick={() => setKept((k) => (k === o.id ? null : o.id))}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(o.id)}
                onPointerLeave={() => setPointed(null)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPointed(o.id)}
                onBlur={() => setPointed(null)}
              >
                <span className={styles.shape} aria-hidden="true" />
                <span className={styles.name}>{o.label}</span>{" "}
                <span className={styles.detail}>{o.detail}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.foot}>
        <ul className={styles.legend} aria-label="What the shapes mean">
          {used.map(({ kind, label }) => (
            <li key={kind} data-kind={kind}>
              <span className={styles.shape} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
        <p className={styles.readout} aria-hidden="true">
          {chosen ? (
            <>
              <strong>{chosen.label}.</strong> {chosen.detail}.{gets.length > 0 && ` Fed by ${sentence(gets.map((e) => name(e.from)))}.`}
              {gives.length > 0 && ` Feeds ${sentence(gives.map((e) => name(e.to)))}.`}
            </>
          ) : (
            "Choose a part to trace what feeds it and what it feeds."
          )}
        </p>
      </div>

      <div className="sr-only">
        <p>Connections, in order:</p>
        <ol>
          {[...edges]
            .sort((a, b) => (byId.get(a.from)?.col ?? 0) - (byId.get(b.from)?.col ?? 0))
            .map((e) => (
              <li key={`${e.from} ${e.to}`}>
                {name(e.from)} to {name(e.to)}
                {e.label ? ` (${e.label})` : ""}
              </li>
            ))}
        </ol>
      </div>
    </figure>
  );
}
