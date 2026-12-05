import registry from "../skills/registry.json" with { type: "json" };
import proposals from "../skills/proposals.json" with { type: "json" };

export const baselineSkills = registry.skills
  .filter(skill => skill.tier === "baseline")
  .map(skill => ({ ...skill }));

export const additionalSkills = proposals.skills
  .map(skill => ({ ...skill }));

export const allSkills = [...baselineSkills, ...additionalSkills];

export function filterSkills(skills, query = "", tier = "all") {
  const q = query.trim().toLowerCase();
  return skills.filter(skill =>
    (tier === "all" || skill.tier === tier) &&
    (!q || [skill.id, skill.name, skill.scope, skill.category].some(value => value.toLowerCase().includes(q)))
  );
}

export function classifyTask(text) {
  const value = text.toLowerCase();
  if (/security|vulnerab|audit|malware|penetration/.test(value)) return "Security review";
  if (/website|frontend|ui|design|responsive/.test(value)) return "Web engineering";
  if (/api|endpoint|integration|webhook/.test(value)) return "API engineering";
  if (/test|qa|regression|performance/.test(value)) return "Testing & quality";
  if (/research|compare|investigate|document/.test(value)) return "Research & documentation";
  return "General engineering";
}
