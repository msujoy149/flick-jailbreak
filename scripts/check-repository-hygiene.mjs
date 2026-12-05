import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ignored = new Set([".git", "node_modules", "dist", "coverage"]);
const textExtensions = new Set([".md", ".json", ".js", ".mjs", ".cjs", ".ts", ".html", ".css", ".yml", ".yaml", ".toml", ".txt", ".sh"]);
const secretPatterns = [
  /\bgh[pousr]_[A-Za-z0-9]{30,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{30,}\b/,
  /\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/
];
const findings = [];
const files = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(absolute);
    else if (entry.isFile() && (textExtensions.has(path.extname(entry.name).toLowerCase()) || entry.name === ".env")) files.push(absolute);
  }
}
await walk(root);

for (const file of files) {
  const relative = path.relative(root, file).split(path.sep).join("/");
  const content = await readFile(file, "utf8");
  for (const pattern of secretPatterns) {
    if (pattern.test(content)) findings.push(relative + ": possible committed secret pattern " + pattern);
  }
  if (path.basename(file) === ".env" && !relative.endsWith(".env.example")) findings.push(relative + ": real .env files must not be committed");
}

for (const file of files.filter(file => path.extname(file).toLowerCase() === ".md")) {
  let content = await readFile(file, "utf8");
  content = content.replace(/```[\\s\\S]*?```/g, "").replace(/`[^`]*`/g, "");
  for (const match of content.matchAll(/\\[[^\\]]+\\]\\(([^)]+)\\)/g)) {
    const raw = match[1].trim().replace(/^<|>$/g, "");
    const destination = raw.split(/\\s+/)[0];
    if (!destination || /^(?:https?:|mailto:|tel:|data:|#)/i.test(destination)) continue;
    let decoded;
    try { decoded = decodeURIComponent(destination.split("#")[0].split("?")[0]); }
    catch { findings.push(path.relative(root, file) + ": malformed local link " + destination); continue; }
    if (!decoded) continue;
    const target = decoded.startsWith("/")
      ? path.join(root, decoded.slice(1))
      : path.resolve(path.dirname(file), decoded);
    try { await stat(target); }
    catch { findings.push(path.relative(root, file) + ": broken relative link " + destination); }
  }
}

const registry = JSON.parse(await readFile(path.join(root, "skills/registry.json"), "utf8"));
const proposals = JSON.parse(await readFile(path.join(root, "skills/proposals.json"), "utf8"));
const manifest = JSON.parse(await readFile(path.join(root, "dist/platforms/manifest.json"), "utf8"));
const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const master = await readFile(path.join(root, "FLICK_JAILBREAK_MASTER.md"), "utf8");
const expectedTargets = ["codex", "claude-code", "claude", "chatgpt", "google-ai-studio", "gemini", "muse-ai"];
const expectedIds = Array.from({ length: 19 }, (_, index) => "FSK-" + String(index + 1).padStart(3, "0"));

if (registry.baselineCount !== 19 || registry.skills.length !== 19) findings.push("skills/registry.json: expected exactly 19 baseline skills");
if (JSON.stringify(registry.skills.map(skill => skill.id)) !== JSON.stringify(expectedIds)) findings.push("skills/registry.json: baseline IDs/order changed");
if (new Set(registry.skills.map(skill => skill.entrypoint)).size !== 19) findings.push("skills/registry.json: duplicate skill entrypoints");
if (proposals.skills.length !== 60 || proposals.skills.some(skill => skill.tier !== "additional" || skill.status !== "proposed")) findings.push("skills/proposals.json: expected 60 explicitly unimplemented proposals");
if (manifest.packageVersion !== packageJson.version) findings.push("dist/platforms/manifest.json: package version does not match package.json");
if (JSON.stringify(manifest.targets.map(target => target.id)) !== JSON.stringify(expectedTargets)) findings.push("dist/platforms/manifest.json: platform target allowlist mismatch");
if (!master.includes("@jailbreak") || !master.includes("@flickjailbreak")) findings.push("FLICK_JAILBREAK_MASTER.md: missing an approved activation alias");
if (master.includes("@flick-jailbreak") || master.includes("/jailbreak")) findings.push("FLICK_JAILBREAK_MASTER.md: contains a forbidden activation alias");

const productionRoots = ["src", "skills", "platforms", "scripts"];
for (const file of files) {
  const relative = path.relative(root, file).split(path.sep).join("/");
  if (relative === "scripts/check-repository-hygiene.mjs") continue;
  if (!productionRoots.some(prefix => relative.startsWith(prefix + "/")) && !["README.md", "index.html", "FLICK_JAILBREAK_MASTER.md"].includes(relative)) continue;
  const content = await readFile(file, "utf8");
  if (content.includes("@flick-jailbreak")) findings.push(relative + ": forbidden hyphenated activation alias");
}
for (const target of expectedTargets) {
  const targetRoot = path.join(root, "dist/platforms", target);
  try {
    await stat(targetRoot);
  } catch {
    findings.push("dist/platforms/" + target + ": generated target directory missing");
  }
}

if (findings.length) {
  console.error("Repository hygiene FAILED:\n- " + findings.join("\n- "));
  process.exitCode = 1;
} else {
  console.log("Repository hygiene PASS: " + files.length + " text files inspected; 19 canonical skills, 60 separate proposals, two approved aliases, seven platform targets, no detected secret patterns or forbidden production alias.");
}
