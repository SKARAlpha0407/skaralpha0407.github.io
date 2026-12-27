import { alsoBuilt, education } from "@/data/education";
import { internship } from "@/data/experience";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import type { Skill, SkillEvidence, SkillGroup } from "@/types";

/** The index turned both ways round: skills by group, and the work that used them. */

export interface Work extends SkillEvidence {
  /** One or two sentences, only where the data files have them. */
  about?: string;
  skills: string[];
}

export type Pick = { kind: "work" | "skill" | "group"; id: string };
export const ALL = "all";
export const DEFAULT_PICK: Pick = { kind: "work", id: "Kavosh" };

export const skills: readonly Skill[] = skillGroups.flatMap((g) => g.skills);
export const groupOf = (id: string): SkillGroup | undefined => skillGroups.find((g) => g.id === id);

const describe = ({ label, href }: SkillEvidence): string | undefined =>
  projects.find((p) => p.title === label)?.summary ??
  internship.apps.find((a) => a.name === label)?.did ??
  alsoBuilt.find((a) => a.name === label || a.href === href)?.did ??
  (label === "Coursework" ? `${education.coursework.find((c) => c.includes("Java"))}, at LNMIIT.` : undefined);

/** Every piece of work, in the order it first appears in the skills data. */
export const works: readonly Work[] = [...new Map(skills.flatMap((s) => s.evidence).map((e) => [e.label, e])).values()].map((e) => ({
  ...e,
  about: describe(e),
  skills: skills.filter((s) => s.evidence.some((x) => x.label === e.label)).map((s) => s.name),
}));

/** Storeys of the palace, top to bottom. A group missing here still gets a wing on the lowest storey. */
const PLAN = [["languages"], ["backend", "frontend"], ["ai"], ["data", "tools", "infra"]];
const planned = PLAN.map((ids) => ids.flatMap((id) => groupOf(id) ?? []));
const spare = skillGroups.filter((g) => !PLAN.flat().includes(g.id));
export interface Storey {
  wings: SkillGroup[];
  /** Width in windows. Each storey is at least one window wider than the one above, however the lists change. */
  width: number;
}
export const storeys = planned.reduce<Storey[]>((above, s, i) => {
  const wings = i === planned.length - 1 ? [...s, ...spare] : s;
  const windows = wings.reduce((sum, w) => sum + w.skills.length, 0);
  // one long wing gets a little more room, for the longest names
  return [...above, { wings, width: Math.max(wings.length === 1 && i > 0 ? windows * 1.08 : windows, (above[i - 1]?.width ?? 0) + (i > 0 ? 1.1 : 0)) }];
}, []);
/** Windows to a row when each wing is its own storey. */
export const perRow = (count: number): number => (count === 5 ? 5 : count === 6 || count === 9 ? 3 : 4);
export const blanks = (count: number): number => (perRow(count) - (count % perRow(count))) % perRow(count);

export function litBy(pick: Pick): { skills: ReadonlySet<string>; works: ReadonlySet<string> } {
  if (pick.kind === "work") {
    return { skills: new Set(works.find((w) => w.label === pick.id)?.skills), works: new Set([pick.id]) };
  }
  const chosen = pick.kind === "skill" ? skills.filter((s) => s.name === pick.id) : pick.id === ALL ? skills : (groupOf(pick.id)?.skills ?? []);
  return { skills: new Set(chosen.map((s) => s.name)), works: new Set(chosen.flatMap((s) => s.evidence.map((e) => e.label))) };
}
