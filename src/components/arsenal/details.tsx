import Link from "next/link";
import { Fragment } from "react";
import { ActionLink } from "@/components/ui/action-link";
import type { SkillEvidence } from "@/types";
import { ALL, groupOf, litBy, skills, works, type Pick } from "./skill-data";
import styles from "./arsenal.module.css";

function Source({ label, href }: SkillEvidence) {
  if (!href) return <span className="font-semibold">{label}</span>;
  const external = href.startsWith("http");
  return (
    <Link href={href} className={styles.source} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
      {label}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}

const joint = (i: number, count: number): string => (i === count - 1 ? "" : i === count - 2 ? " and " : ", ");
const inWords = (names: readonly string[]): string => names.map((name, i) => name + joint(i, names.length)).join("");

function UsedIn({ lead, sources }: { lead: string; sources: readonly SkillEvidence[] }) {
  return (
    <p className={styles.body}>
      {lead}{" "}
      {sources.map((s, i) => (
        <Fragment key={s.label}>
          <Source {...s} />
          {joint(i, sources.length)}
        </Fragment>
      ))}
      .
    </p>
  );
}

/** What the lights mean, in words. Read out politely whenever the choice changes. */
export function Details({ pick }: { pick: Pick }) {
  if (pick.kind === "work") {
    const work = works.find((w) => w.label === pick.id);
    if (!work) return null;
    const external = work.href?.startsWith("http");
    return (
      <>
        <p className={styles.title}>{work.label}</p>
        {work.about && <p className={styles.about}>{work.about}</p>}
        <p className={styles.count}>
          Used {work.skills.length} of {skills.length} skills
          <span className="sr-only">: {inWords(work.skills)}</span>
        </p>
        {work.href && (
          <ActionLink href={work.href} tone="line" className={styles.more}>
            {external ? "See the code" : "Read the case study"}
            <span className="sr-only"> for {work.label}</span>
          </ActionLink>
        )}
      </>
    );
  }

  if (pick.kind === "skill") {
    return (
      <>
        <p className={styles.title}>{pick.id}</p>
        <UsedIn lead="Used in" sources={skills.find((s) => s.name === pick.id)?.evidence ?? []} />
      </>
    );
  }

  if (pick.id === ALL) {
    return (
      <>
        <p className={styles.title}>All {skills.length} skills</p>
        <p className={styles.body}>The whole palace is lit. Pick one window to see which work used that skill.</p>
      </>
    );
  }

  const group = groupOf(pick.id);
  const used = litBy(pick).works;
  return (
    <>
      <p className={styles.title}>{group?.label}</p>
      <p className="sr-only">{inWords(group?.skills.map((s) => s.name) ?? [])}.</p>
      <UsedIn lead={`${group?.skills.length} skills, used in`} sources={works.filter((w) => used.has(w.label))} />
    </>
  );
}
