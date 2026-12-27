import type { ProjectLink } from "@/types";
import { ActionLink } from "./action-link";

/** Real links as buttons. Missing links as plain text with the reason, never a dead control. */
export function ProjectLinks({ links, tone = "line" }: { links: readonly ProjectLink[]; tone?: "solid" | "line" | "ink" }) {
  const live = links.filter((l): l is ProjectLink & { href: string } => l.href !== null);
  const missing = links.filter((l) => l.href === null);
  return (
    <div className="flex flex-col gap-4">
      {live.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {live.map((l) => (
            <ActionLink key={l.label} href={l.href} tone={tone}>
              {l.label}
            </ActionLink>
          ))}
        </div>
      )}
      {missing.length > 0 && (
        <dl className="grid gap-1 text-base">
          {missing.map((l) => (
            <div key={l.label} className="flex flex-wrap gap-x-2">
              <dt className="font-semibold">{l.label}:</dt>
              <dd className="opacity-85">{l.note}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
