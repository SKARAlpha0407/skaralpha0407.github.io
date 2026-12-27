import { Monogram } from "@/components/ui/monogram";
import actions from "@/components/ui/action-link.module.css";
import { site } from "@/data/site";
import { cx } from "@/lib/utils";
import { Skyline } from "./skyline";

const YEAR = 2026;

export function Footer() {
  return (
    <footer data-scene-window className="relative overflow-x-clip">
      <Skyline />
      <div className="relative bg-ink-950">
        <div className="shell grid gap-10 pt-6 pb-10 md:grid-cols-[1fr_auto] md:items-end md:pb-14">
          <div className="flex items-end gap-6 md:gap-9">
            <Monogram detail className="h-24 shrink-0 text-marigold md:h-40" />
            <div>
              <p className="display text-title text-balance md:text-headline">{site.name}</p>
              <p className="hud mt-3 text-cream-dim">
                {site.city}, {YEAR}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-5 md:items-end">
            <a href="#top" className={cx(actions.action, actions.line)}>
              <span className={actions.label}>Back to the start</span>
            </a>
            <p className="hud text-cream-dim">Drawn in code. No stock images.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
