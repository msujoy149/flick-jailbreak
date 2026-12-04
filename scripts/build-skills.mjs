import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registryPath = path.join(root, "skills", "registry.json");
const registry = JSON.parse(await readFile(registryPath, "utf8"));
if (registry.registryId !== "flick.skills" || registry.baselineCount !== 19) {
  throw new Error("Invalid Flick skill registry identity or baseline count.");
}
const ids = new Set();
const entries = [];
for (const skill of registry.skills) {
  if (!/^FSK-\d{3}$/.test(skill.id) || ids.has(skill.id)) throw new Error(\`Invalid or duplicate skill ID: \${skill.id}\`);
  ids.add(skill.id);
  const source = path.resolve(root, "skills", skill.entrypoint);
  if (!source.startsWith(path.join(root, "skills") + path.sep)) throw new Error(\`Skill path escapes skills directory: \${skill.id}\`);
  const content = await readFile(source, "utf8");
  if (!content.startsWith(\`---\nid: \${skill.id}\n\`)) throw new Error(\`Skill frontmatter ID mismatch: \${skill.id}\`);
  entries.push({ skill, content });
}
if (ids.size < registry.baselineCount) throw new Error("Canonical baseline skills are missing.");
const outDir = path.join(root, "dist", "skills");
await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "registry.json"), JSON.stringify(registry, null, 2) + "\n");
for (const { skill, content } of entries) await writeFile(path.join(outDir, \`\${skill.id}.md\`), content);
const master = [
  "# Flick — Canonical Specialist Skills",
  "",
  "Use these specialist instructions as modular task guidance. Host platform policies, tool permissions and user authorization remain authoritative.",
  "",
  ...entries.flatMap(({ skill, content }) => [\`## \${skill.id} — \${skill.name}\`, "", content.replace(/^---[\s\S]*?---\s*/, "").trim(), ""])
].join("\n");
await writeFile(path.join(outDir, "MASTER-SKILLS.md"), master + "\n");
console.log(\`Built \${entries.length} canonical skills into dist/skills.\`);
