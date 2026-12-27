"use client";
import { useEffect, useRef, useState } from "react";
import actions from "@/components/ui/action-link.module.css";
import { cx } from "@/lib/utils";
import styles from "./contact.module.css";

type State = "idle" | "copied" | "blocked";
const MESSAGE: Record<State, string> = {
  idle: "",
  copied: "Address copied. Paste it into any mail app.",
  blocked: "Your browser blocked copying. The address is selected, so press Ctrl+C or Cmd+C.",
};

/** For browsers that refuse the async clipboard (older ones, or a page inside a frame). */
function copyTheOldWay(text: string): boolean {
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  const focused = document.activeElement;
  document.body.append(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  field.remove();
  if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  return ok;
}

function selectText(id: string): void {
  const el = document.getElementById(id);
  const selection = window.getSelection();
  if (!el || !selection) return;
  const range = document.createRange();
  range.selectNodeContents(el);
  selection.removeAllRanges();
  selection.addRange(range);
}

/** Copies the address, says so, and never pretends: if the browser refuses, the address is selected instead. */
export function CopyEmail({ email, addressId }: { email: string; addressId: string }) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      ok = copyTheOldWay(email);
    }
    if (!ok) selectText(addressId);
    setState(ok ? "copied" : "blocked");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), ok ? 4000 : 12000);
  };

  return (
    <div className={styles.copy} data-state={state}>
      <button type="button" onClick={copy} className={cx(actions.action, actions.ink)}>
        <span className={cx(actions.label, styles.copyLabel)}>
          {/* a small window: the sun comes up in it once the address is copied */}
          <svg viewBox="0 0 20 24" className={styles.copyIcon} aria-hidden="true" focusable="false">
            <circle className={styles.copySun} cx="10" cy="14.5" r="5" />
            <path d="M2 23V9.5C2 7.4 2.9 6.6 4.2 6.4C4.4 4.3 6 3.3 7.8 3.7C9 3.2 9.7 2.4 10 1C10.3 2.4 11 3.2 12.2 3.7C14 3.3 15.6 4.3 15.8 6.4C17.1 6.6 18 7.4 18 9.5V23Z" />
          </svg>
          Copy the address
        </span>
      </button>
      <p role="status" className="hud">
        {MESSAGE[state]}
      </p>
    </div>
  );
}
