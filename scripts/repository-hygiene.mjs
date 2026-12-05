import { readdir, readFile, access } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fail = [];
const requiredAliases = ["@jailbreak", "@flickjailbreak"];
const forbiddenAliases = ["@flick-jailbreak", "/jailbreak"];
const targets = ["chatgpt", "gemini", "claude", "claude-code", "codex", "muse-ai", "google-ai-studio"];
const registry = JSON.parse(await readFile(path.join(root, "skills/registry.json"), "utf8"));

async function walk(dir, files = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", "dist", "coverage", "playwright-report", "test-results"].includes(entry.name)) continue;
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(absolute, files);
    else if (/\.(md|mjs|js|json|html|css|ya?ml|sql|sh|toml|txt|env)$/.test(entry.name)) files.push(absolute);
  }
  return files;
}

const sourceFiles = await walk(root);
const canonicalSurfaces = [
  "FLICK_JAILBREAK_MASTER.md",
  "README.md",
  "index.html",
  "docs/SKILL_ACTIVATION_GUIDE.md",
  "scripts/build-platform-skills.mjs",
  ...targets.map(id => "platforms/" + id.toUpperCase().replace(/-/g, "_") + ".md")
];

for (const relative of canonicalSurfaces) {
  const absolute = path.join(root, relative);
  if (!existsSync(absolute)) { fail.push("Missing canonical surface: " + relative); continue; }
  const source = await readFile(absolute, "utf8");
  for (const alias of requiredAliases) if (!source.includes(alias)) fail.push(relative + " is missing " + alias);
  for (const alias of forbiddenAliases) if (source.includes(alias)) fail.push(relative + " contains forbidden activation alias " + alias);
}

const expectedIds = Array.from({ length: 19 }, (_, index) => "FSK-" + String(index + 1).padStart(3, "0"));
if (registry.registryId !== "flick.skills" || registry.baselineCount !== 19 || registry.skills.length !== 19) {
  fail.push("Canonical registry must contain exactly 19 baseline skills.");
}
if (JSON.stringify(registry.skills.map(skill => skill.id)) !== JSON.stringify(expectedIds)) {
  fail.push("Canonical skill IDs are missing, duplicated or out of order.");
}
for (const skill of registry.skills) {
  const entry = path.join(root, "skills", skill.entrypoint);
  if (!existsSync(entry)) fail.push("Missing skill source: " + skill.id + " -> " + skill.entrypoint);
}

for (const id of targets) {
  const adapter = id === "google-ai-studio" ? "GOOGLE_AI_STUDIO.md" : id.toUpperCase().replace(/-/g, "_") + ".md";
  if (!existsSync(path.join(root, "platforms", adapter))) fail.push("Missing approved platform adapter: " + adapter);
}

const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
if (Object.keys(packageJson.dependencies || {}).length) fail.push("Portable product must not require regular runtime dependencies.");
if (Object.keys(packageJson.devDependencies || {}).length) fail.push("Browser QA dependencies must remain isolated from the portable package.");
if (packageJson.peerDependencies?.pg && packageJson.peerDependenciesMeta?.pg?.optional !== true) {
  fail.push("PostgreSQL must remain an optional peer dependency.");
}
for (const [name, command] of Object.entries(packageJson.scripts || {})) {
  if (/deploy|vercel|cloudflare/i.test(name + " " + command)) fail.push("Unexpected mandatory deployment script: " + name);
}
const build = await readFile(path.join(root, "scripts/build.mjs"), "utf8");
if (!build.includes('cp("skills","dist/skills",{recursive:true})')) fail.push("Static frontend build must include canonical skill sources.");

const secretPatterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bsk-[A-Za-z0-9]{24,}\b/
];
for (const file of sourceFiles) {
  const relative = path.relative(root, file);
  const content = await readFile(file, "utf8");
  for (const pattern of secretPatterns) if (pattern.test(content)) fail.push("Potential secret material in " + relative);
}

const markdownFiles = sourceFiles.filter(file => file.endsWith(".md"));
for (const file of markdownFiles) {
  let content = await readFile(file, "utf8");
  content = content.replace(/```[\s\S]*?```/g, "");
  for (const match of content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const destination = match[1].trim().replace(/^<|>$/g, "").split(/\s+/)[0];
    if (!destination || /^(?:https?:|mailto:|tel:|data:|#)/i.test(destination)) continue;
    const localPath = decodeURIComponent(destination.split("#")[0].split("?")[0]);
    if (!localPath) continue;
    const resolved = path.resolve(path.dirname(file), localPath);
    try { await access(resolved); }
    catch { fail.push("Broken relative link in " + path.relative(root, file) + ": " + destination); }
  }
}

const adapterReadme = await readFile(path.join(root, "platforms/README.md"), "utf8");
if (/^-\s*$/m.test(adapterReadme)) fail.push("Platform guide contains an empty list item.");
if (fail.length) {
  process.stderr.write("Repository hygiene failed:\n- " + fail.join("\n- ") + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write("Repository hygiene passed: " + sourceFiles.length + " source/document files scanned; 19 skills, 7 platform adapters and 2 activation aliases verified.\n");
}
