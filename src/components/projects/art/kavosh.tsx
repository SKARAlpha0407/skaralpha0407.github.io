"use client";
import { useId, useRef } from "react";
import { gsap, useGSAP } from "@/animations/gsap-config";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { links, papers, POLE, project, trails, type ClusterTone, type Paper } from "./kavosh-sky";
import styles from "./kavosh-art.module.css";

const still = papers.map((p) => project(p, 0, 0));
const tones: readonly ClusterTone[] = ["gulabi", "marigold", "violet"];
/** Far papers first, so near ones are painted over them. */
const byDepth = [...papers].sort((a, b) => b.z - a.z);
/** 0 for the farthest paper, 1 for the nearest. */
const near = (k: number) => Math.min(1, Math.max(0, (k - 0.66) / 0.62));
const place = (p: Paper, at = still[p.id]!) => `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${at.k.toFixed(3)})`;
const wire = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;

/** A domed kiosk, base centred on 0,0. */
function Chhatri({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M-30 0V-6H-26V-34H-33V-40H-24C-24 -58 -12 -66 -2 -70V-84H2V-70C12 -66 24 -58 24 -40H33V-34H26V-6H30V0H-30ZM-20 -6H-9V-24C-9 -31 -20 -31 -20 -24ZM-5.5 -6H5.5V-24C5.5 -32 -5.5 -32 -5.5 -24ZM9 -6H20V-24C20 -31 9 -31 9 -24Z"
      fillRule="evenodd"
    />
  );
}

/** Kavosh: papers as a constellation over the Jantar Mantar, Jaipur's stone observatory. */
export default function Art() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !motion) return;
      const nodes = papers.map((p) => el.querySelector<SVGGElement>(`[data-paper="${p.id}"]`));
      const wires = links.map((_, i) => el.querySelector<SVGPathElement>(`[data-link="${i}"]`));
      const sky = el.querySelector<SVGGElement>("[data-trails]");

      const draw = (time: number) => {
        const yaw = Math.sin(time * 0.16) * 0.24;
        const pitch = Math.sin(time * 0.11) * 0.07;
        const now = papers.map((p) => project(p, yaw, pitch));
        papers.forEach((p) => nodes[p.id]?.setAttribute("transform", place(p, now[p.id])));
        links.forEach((l, i) => wires[i]?.setAttribute("d", wire(now[l.a]!, now[l.b]!)));
        sky?.setAttribute("transform", `rotate(${(time * 0.35).toFixed(3)} ${POLE.x} ${POLE.y})`);
      };
      let time = 0;
      let odd = false;
      const tick = (_: number, delta: number) => {
        time += Math.min(delta, 60) / 1000;
        odd = !odd;
        if (odd) draw(time);
      };
      const io = new IntersectionObserver((entries) => {
        gsap.ticker.remove(tick);
        if (entries.at(-1)?.isIntersecting) gsap.ticker.add(tick);
      });
      io.observe(el);
      return () => {
        io.disconnect();
        gsap.ticker.remove(tick);
        draw(0);
      };
    },
    { scope: root, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <div ref={root} aria-hidden="true" className={styles.art}>
      <svg className={styles.sky} viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          {tones.map((t) => (
            <g key={t} className={styles[t]}>
              <linearGradient id={`${uid}-${t}`} x1="0.3" y1="0" x2="0.6" y2="1">
                <stop offset="0" className={styles.shade} />
                <stop offset="0.55" className={styles.body} />
                <stop offset="1" className={styles.light} />
              </linearGradient>
              <radialGradient id={`${uid}-${t}-halo`}>
                <stop offset="0.3" className={styles.body} stopOpacity="0.34" />
                <stop offset="1" className={styles.body} stopOpacity="0" />
              </radialGradient>
            </g>
          ))}
        </defs>
        <g data-trails="">
          {trails.map((d, i) => (
            <path key={i} d={d} className={styles.trail} style={{ opacity: 0.12 + i * 0.13 }} />
          ))}
        </g>
        <g className={styles.links}>
          {links.map((l, i) => {
            const depth = near((still[l.a]!.k + still[l.b]!.k) / 2);
            return (
              <path
                key={i}
                data-link={i}
                d={wire(still[l.a]!, still[l.b]!)}
                className={l.bridge ? styles.bridge : styles[papers[l.a]!.tone]}
                strokeWidth={(1 + depth * 2.6).toFixed(2)}
                opacity={(0.42 + depth * 0.5).toFixed(2)}
              />
            );
          })}
        </g>
        {byDepth.map((p) => {
          const depth = near(still[p.id]!.k);
          return (
            <g key={p.id} data-paper={p.id} transform={place(p)}>
              {p.hub && <circle r={p.r * 2.6} fill={`url(#${uid}-${p.tone}-halo)`} />}
              <circle r={p.r} fill={`url(#${uid}-${p.tone})`} />
              {/* distance: far papers take on the colour of the sky */}
              <circle r={p.r + 0.5} className={styles.haze} opacity={((1 - depth) * 0.55).toFixed(2)} />
              {p.hub && <circle r={p.r + 11} className={styles.orbit} opacity={(0.35 + depth * 0.65).toFixed(2)} />}
            </g>
          );
        })}
      </svg>

      <svg className={styles.city} viewBox="0 0 1600 520" preserveAspectRatio="xMidYMax slice" focusable="false">
        <defs>
          <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={styles.wallTop} />
            <stop offset="1" className={styles.wallFoot} />
          </linearGradient>
        </defs>
        {/* the ridge and its fort wall */}
        <path
          className={styles.ridge}
          d="M0 520V268L70 250 150 214 236 196 300 170 372 160V150H384V160H396V150H408V160H420V150H432V158H444V148H456V158H468V148H480V160L560 186 640 230 730 262 840 280 960 262 1040 226 1130 206 1190 176V166H1202V174H1214V164H1226V172H1238V162H1250V170H1262V160H1274V168H1286V160H1298V172L1400 206 1500 252 1600 268V520Z"
        />
        {/* the old city */}
        <g className={styles.town}>
          <path d="M0 520V356H60V338H132V356H176V318H210V300H226V318H246V356H300V372H380V350H470V372H560V384H1040V362H1120V344H1190V362H1250V326H1330V352H1410V330H1496V352H1600V520Z" />
          <Chhatri x={96} y={340} s={0.9} />
          <Chhatri x={425} y={352} s={0.8} />
          <Chhatri x={1155} y={346} s={0.9} />
          <Chhatri x={1453} y={332} s={1} />
          <path d="M1276 330V196H1270V188H1280V150H1276V144H1282C1282 128 1290 122 1290 112 1290 122 1298 128 1298 144H1304V150H1300V188H1310V196H1304V330Z" />
        </g>
        <path
          className={styles.windows}
          d="M30 392h9v16h-9zM52 392h9v16h-9zM140 402h9v16h-9zM196 346h8v14h-8zM214 346h8v14h-8zM330 402h9v16h-9zM352 402h9v16h-9zM446 402h9v16h-9zM1080 396h9v16h-9zM1102 396h9v16h-9zM1216 392h9v16h-9zM1284 220h7v14h-7zM1284 262h7v14h-7zM1356 380h9v16h-9zM1430 366h9v16h-9zM1452 366h9v16h-9zM1540 388h9v16h-9z"
        />
        {/* the great sundial: a stair rising at the angle of the pole star */}
        {[
          "M1225 296A215 215 0 0 1 1010 511V556A260 260 0 0 0 1270 296Z",
          "M385 330A215 215 0 0 0 600 545V590A260 260 0 0 1 340 330Z",
        ].map((d) => <path key={d} className={styles.quadrant} d={d} />)}
        <path className={styles.scale} d="M1247 306A237 237 0 0 1 1010 533M363 340A237 237 0 0 0 600 567" />
        <path className={styles.edge} d="M1225 296A215 215 0 0 1 1010 511M385 330A215 215 0 0 0 600 545" />
        <path className={styles.crown} d="M1216 284h63v13h-63zM331 318h63v13h-63z" />
        <path fill={`url(#${uid}-wall)`} d="M452 520V500L968 206V196H1024V520Z" />
        <path className={styles.stair} d="M452 500L968 206V196H1024" />
        <path
          className={styles.arches}
          transform="translate(0 -14)"
          d="M960 520V452C960 434 982 428 984 416 986 428 1008 434 1008 452V520ZM888 520V462C888 446 908 440 910 430 912 440 932 446 932 462V520ZM816 520V472C816 458 834 453 836 444 838 453 856 458 856 472V520ZM748 520V482C748 470 763 466 765 458 767 466 782 470 782 482V520ZM960 366V322C960 306 982 300 984 288 986 300 1008 306 1008 322V366ZM888 392V360C888 346 908 340 910 330 912 340 932 346 932 360V392Z"
        />
        <g className={styles.crown}><Chhatri x={996} y={198} s={1.15} /></g>
        <path className={styles.ground} d="M0 521V505H1600V521Z" />
      </svg>
    </div>
  );
}
