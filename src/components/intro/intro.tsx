"use client";
import { MONOGRAM_BODY, MONOGRAM_CUTS, MONOGRAM_MOULDING, MONOGRAM_WINDOW } from "@/components/ui/monogram";
import styles from "./intro.module.css";

/**
 * Runs while the HTML is parsed, before first paint. Without it the cover stays display:none,
 * so no JavaScript means no cover. The animation itself is CSS: it needs neither hydration nor a loaded page.
 */
const START = `(function(d,w){try{
var h=d.documentElement,s=w.sessionStorage;
if(w.location.hash||s.getItem("intro")||w.localStorage.getItem("motion")==="off"||w.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
s.setItem("intro","1");
var ev=["keydown","pointerdown","wheel","touchstart"],t;
var last=function(e){if(e.target.id==="intro-gate")end()};
var end=function(){w.clearTimeout(t);h.dataset.intro="done";ev.forEach(function(n){w.removeEventListener(n,end,true)});d.removeEventListener("animationend",last)};
h.dataset.intro="play";
ev.forEach(function(n){w.addEventListener(n,end,{capture:true,passive:true})});
d.addEventListener("animationend",last);
t=w.setTimeout(end,2600);
}catch(e){}})(document,window)`;

/** The mark draws on, the window in it opens, and the page is reached by flying through that window. */
export function Intro() {
  return (
    <>
      <div className={styles.cover} aria-hidden="true">
        {/* viewBox is centred on the window, so the zoom ends exactly at the middle of the screen */}
        <svg viewBox="-151 -149.25 360 360" preserveAspectRatio="xMidYMid slice" fill="none" focusable="false">
          <defs>
            <linearGradient id="intro-sun" gradientUnits="userSpaceOnUse" x1="14" y1="4" x2="46" y2="72">
              <stop stopColor="var(--color-marigold)" />
              <stop offset="0.42" stopColor="var(--color-coral)" />
              <stop offset="1" stopColor="var(--color-gulabi)" />
            </linearGradient>
          </defs>
          <g id="intro-gate" className={styles.gate}>
            <path className={styles.plate} fillRule="evenodd" d={`M-9000-9000H9000V9000H-9000Z${MONOGRAM_WINDOW}`} />
            <path className={styles.leafLeft} d="M19.6 14H29.1V37H19.6Z" />
            <path className={styles.leafRight} d="M28.9 14H38.4V37H28.9Z" />
            <g className={styles.body}>
              <path fill="url(#intro-sun)" fillRule="evenodd" d={MONOGRAM_BODY + MONOGRAM_WINDOW} />
              <path className={styles.carving} d={MONOGRAM_MOULDING} />
              <path className={styles.cuts} d={MONOGRAM_CUTS} />
              <path className={styles.rimOuter} d={MONOGRAM_WINDOW} />
              <path className={styles.rimInner} d={MONOGRAM_WINDOW} />
            </g>
            <path className={styles.line} pathLength={1} d={MONOGRAM_BODY} />
            <path className={styles.lineWindow} pathLength={1} d={MONOGRAM_WINDOW} />
          </g>
        </svg>
      </div>
      {/* Plain text on the client: React never runs scripts it renders, and warns about them. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: START }}
      />
    </>
  );
}
