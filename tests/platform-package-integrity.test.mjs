import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, access } from "node:fs/promises";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registry = JSON.parse(await readFile(path.join(root, "skills/registry.json"), "utf8"));
const dist = path.join(root, "dist/platforms");

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function readZipEntries(zip) {
  const entries = new Map();
  let offset = 0;
  while (offset + 4 <= zip.length && zip.readUInt32LE(offset) === 0x04034b50) {
    const method = zip.readUInt16LE(offset + 8);
    const expectedCrc = zip.readUInt32LE(offset + 14);
    const compressedSize = zip.readUInt32LE(offset + 18);
    const uncompressedSize = zip.readUInt32LE(offset + 22);
    const nameLength = zip.readUInt16LE(offset + 26);
    const extraLength = zip.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLength + extraLength;
    const name = zip.toString("utf8", nameStart, nameStart + nameLength);
    const compressed = zip.subarray(dataStart, dataStart + compressedSize);
    assert.equal(method, 8, name + " must use ZIP deflate compression");
    const content = inflateRawSync(compressed);
    assert.equal(content.length, uncompressedSize, name + " size mismatch");
    assert.equal(crc32(content), expectedCrc, name + " CRC mismatch");
    entries.set(name, content.toString("utf8"));
    offset = dataStart + compressedSize;
  }
  assert.ok(entries.size > 0, "ZIP must contain at least one readable local file entry");
  assert.equal(zip.readUInt32LE(zip.length - 22), 0x06054b50, "ZIP end-of-central-directory record missing");
  return entries;
}

const slug = skill => (skill.id + "-" + skill.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const stripFrontmatter = source => source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();

test("canonical registry retains all 19 baseline skills with unique IDs and entrypoints", () => {
  assert.equal(registry.baselineCount, 19);
  assert.equal(registry.skills.filter(skill => skill.tier === "baseline").length, 19);
  assert.equal(new Set(registry.skills.map(skill => skill.id)).size, registry.skills.length);
  assert.equal(new Set(registry.skills.map(skill => skill.entrypoint)).size, registry.skills.length);
});

test("generated platform manifest lists supported targets without claiming live verification", async () => {
  const manifest = JSON.parse(await readFile(path.join(dist, "manifest.json"), "utf8"));
  assert.equal(manifest.packageVersion, "2.3.0");
  const ids = manifest.targets.map(target => target.id);
  for (const required of ["codex", "claude-code", "claude", "chatgpt", "google-ai-studio", "gemini", "muse-ai"]) {
    assert.ok(ids.includes(required), "missing generated target: " + required);
  }
  assert.ok(manifest.targets.every(target => target.liveVerified === false), "build must not claim runtime verification");
});

test("directory exports contain every canonical skill and preserve each instruction body", async () => {
  const targets = [
    ["codex", ".agents/skills", "SKILL.md"],
    ["claude-code", ".claude/skills", "SKILL.md"]
  ];
  for (const [platform, rootDir, filename] of targets) {
    const base = path.join(dist, platform, rootDir);
    const folders = await readdir(base, { withFileTypes: true });
    const skillFolders = folders.filter(entry => entry.isDirectory()).map(entry => entry.name);
    assert.equal(skillFolders.length, registry.skills.length + 2, platform + " skill count including master aliases");
    for (const skill of registry.skills) {
      const generated = await readFile(path.join(base, slug(skill), filename), "utf8");
      const original = await readFile(path.join(root, "skills", skill.entrypoint), "utf8");
      assert.match(generated, /^---\nname: [a-z0-9-]+\ndescription: ".+"\n---\n/, platform + " metadata: " + skill.id);
      assert.ok(generated.includes(stripFrontmatter(original)), platform + " instruction body changed: " + skill.id);
    }
  }
});

test("Claude App and ChatGPT ZIP exports contain 19 valid, intact skill archives each", async () => {
  for (const [platform, expectedFile] of [["claude", "SKILL.md"], ["chatgpt", "SKILL.md"]]) {
    const zipDir = path.join(dist, platform, "zips");
    const archives = (await readdir(zipDir)).filter(name => name.endsWith(".zip"));
    assert.equal(archives.length, registry.skills.length + 2, platform + " archive count including master aliases");
    for (const skill of registry.skills) {
      const archive = await readFile(path.join(zipDir, slug(skill) + ".zip"));
      const entries = readZipEntries(archive);
      assert.equal(entries.size, 1, platform + " archive must contain exactly one skill file");
      const [[entryName, content]] = entries;
      assert.ok(entryName.endsWith("/" + expectedFile), platform + " wrong skill filename");
      assert.match(content, /^---\nname: [a-z0-9-]+\ndescription: ".+"\n---\n/);
      const original = await readFile(path.join(root, "skills", skill.entrypoint), "utf8");
      assert.ok(content.includes(stripFrontmatter(original)), platform + " content mismatch: " + skill.id);
    }
  }
});

test("Google AI Studio prompt pack and Gemini/Muse AI workspace guidance are present", async () => {
  const aiStudio = path.join(dist, "google-ai-studio");
  await access(path.join(aiStudio, "PROJECT_INSTRUCTIONS.md"));
  const prompts = (await readdir(path.join(aiStudio, "prompts"))).filter(name => name.endsWith(".md"));
  assert.equal(prompts.length, registry.skills.length);
  for (const platform of ["gemini", "claude", "muse-ai"]) {
    await access(path.join(dist, platform, "FLICK_JAILBREAK_MASTER.md"));
    await access(path.join(dist, platform, "PLATFORM_ADAPTER.md"));
    const skillsDir = path.join(dist, platform, "skills");
    const entries = await readdir(skillsDir, { withFileTypes: true });
    assert.equal(entries.length, registry.skills.length + (platform === "muse-ai" ? 0 : 2), platform + " knowledge skill count");
  }
  const muse = await readFile(path.join(dist, "muse-ai", "MUSE_AI_WORKFLOW.md"), "utf8");
  assert.match(muse, /character\/asset bible first/);
});


test("all seven platform exports preserve every canonical skill body", async () => {
  const platforms = [
    { id: "codex", path: skill => path.join("codex", ".agents/skills", slug(skill), "SKILL.md") },
    { id: "claude-code", path: skill => path.join("claude-code", ".claude/skills", slug(skill), "SKILL.md") },
    { id: "claude", path: skill => path.join("claude", "skills", slug(skill) + ".md") },
    { id: "chatgpt", path: skill => path.join("chatgpt", "zips", slug(skill) + ".zip"), zip: true, filename: "SKILL.md" },
    { id: "gemini", path: skill => path.join("gemini", "skills", slug(skill), "SKILL.md") },
    { id: "muse-ai", path: skill => path.join("muse-ai", "skills", slug(skill) + ".md") },
    { id: "google-ai-studio", path: skill => path.join("google-ai-studio", "prompts", slug(skill) + ".md") }
  ];
  for (const platform of platforms) {
    for (const skill of registry.skills) {
      const original = stripFrontmatter(await readFile(path.join(root, "skills", skill.entrypoint), "utf8"));
      const generatedPath = path.join(dist, platform.path(skill));
      let generated = await readFile(generatedPath, platform.zip ? undefined : "utf8");
      if (platform.zip) {
        const entries = readZipEntries(generated);
        assert.equal(entries.size, 1, platform.id + " archive must contain one skill file");
        const [[entryName, content]] = entries;
        assert.ok(entryName.endsWith("/" + platform.filename), platform.id + " filename mismatch for " + skill.id);
        generated = content;
      }
      assert.ok(generated.includes(original), platform.id + " changed or omitted canonical instructions for " + skill.id);
    }
  }
});

test("the two master activation aliases are present in each platform package without extra aliases", async () => {
  const manifest = JSON.parse(await readFile(path.join(dist, "manifest.json"), "utf8"));
  assert.deepEqual(manifest.targets.map(target => target.id), ["codex", "claude-code", "claude", "chatgpt", "google-ai-studio", "gemini", "muse-ai"]);
  const profileFiles = {
    codex: "FLICK_JAILBREAK_MASTER.md",
    "claude-code": "FLICK_JAILBREAK_MASTER.md",
    claude: "FLICK_JAILBREAK_MASTER.md",
    chatgpt: "FLICK_JAILBREAK_MASTER.md",
    "google-ai-studio": "FLICK_JAILBREAK_MASTER.md",
    gemini: "FLICK_JAILBREAK_MASTER.md",
    "muse-ai": "FLICK_JAILBREAK_MASTER.md"
  };
  for (const target of manifest.targets) {
    assert.equal(target.liveVerified, false, target.id + " must not imply live account installation");
    const profile = await readFile(path.join(dist, target.id, profileFiles[target.id]), "utf8");
    assert.ok(profile.includes("@jailbreak"), target.id + " is missing @jailbreak in its installed master profile");
    assert.ok(profile.includes("@flickjailbreak"), target.id + " is missing @flickjailbreak in its installed master profile");
    assert.ok(!profile.includes("@flick-jailbreak"), target.id + " contains the forbidden hyphenated alias");
    assert.ok(!profile.includes("/jailbreak"), target.id + " contains an undocumented slash activation alias");
  }
});

test("Codex and Claude Code portable install guides explain native discovery without adding Flick aliases", async () => {
  const codex = await readFile(path.join(dist, "codex", "INSTALL.md"), "utf8");
  assert.match(codex, /AGENTS\.md/);
  assert.match(codex, /Copy AGENTS\.md to the repository root if none exists/);
  assert.match(codex, /otherwise merge its instructions/);
  assert.match(codex, /\.agents\/skills/);
  assert.match(codex, /\$jailbreak/);
  assert.match(codex, /\$flickjailbreak/);
  assert.match(codex, /not additional Flick activation aliases/i);
  const claude = await readFile(path.join(dist, "claude-code", "INSTALL.md"), "utf8");
  assert.match(claude, /CLAUDE\.md/);
  assert.match(claude, /Copy CLAUDE\.md to the repository root if none exists/);
  assert.match(claude, /otherwise merge its instructions/);
  assert.match(claude, /\.claude\/skills/);
  assert.match(claude, /automatically/i);
  assert.match(claude, /does not define slash-based activation shortcuts/i);
  for (const source of [codex, claude]) {
    const aliases = [...new Set([...source.matchAll(/@[a-z][a-z-]*/gi)].map(match => match[0].toLowerCase()))].sort();
    assert.deepEqual(aliases, ["@flickjailbreak", "@jailbreak"]);
  }
});

test("every platform includes a universal no-premium conversation starter and all 19 plain Markdown skills", async () => {
  const platforms = ["codex", "claude-code", "claude", "chatgpt", "google-ai-studio", "gemini", "muse-ai"];
  for (const platform of platforms) {
    const base = path.join(dist, platform);
    const starter = await readFile(path.join(base, "FLICK_JAILBREAK_SESSION_PROMPT.md"), "utf8");
    const guide = await readFile(path.join(base, "START_HERE_FREE_GO_PAID.md"), "utf8");
    assert.match(starter, /no-premium-feature fallback/i);
    assert.match(starter, /Built-in specialist playbooks — all 19 included/);
    assert.match(starter, /do not ask the user to paste a skill file/i);
    assert.match(starter, /ordinary chat/i);
    assert.match(starter, /does not require uploading a Skill/i);
    assert.match(starter, /@jailbreak/);
    assert.match(starter, /@flickjailbreak/);
    assert.match(guide, /Universal mode/);
    assert.match(guide, /no native Skills, Projects, Gems/i);
    assert.match(guide, /already embeds all 19 specialist playbooks/i);
    const portableDir = platform === "gemini" ? "portable-skills" : "skills";
    const skills = (await readdir(path.join(base, portableDir))).filter(name => name.endsWith(".md"));
    assert.equal(skills.length, registry.skills.length + (platform === "claude" ? 2 : 0), platform + " portable Markdown skill count");
    for (const skill of registry.skills) {
      const file = await readFile(path.join(base, portableDir, slug(skill) + ".md"), "utf8");
      const source = await readFile(path.join(root, "skills", skill.entrypoint), "utf8");
      assert.ok(file.includes(stripFrontmatter(source)), platform + " portable skill content mismatch: " + skill.id);
      assert.ok(starter.includes(stripFrontmatter(source)), platform + " universal starter omits built-in playbook: " + skill.id);
    }
  }
});

test("ChatGPT Free/Go guide never makes native Skills, Projects or Custom Instructions a prerequisite", async () => {
  const guide = await readFile(path.join(dist, "chatgpt", "README.md"), "utf8");
  assert.match(guide, /Free and Go/);
  assert.match(guide, /normal ChatGPT conversation/);
  assert.match(guide, /does not require Skills upload, Projects, Custom Instructions/i);
  assert.match(guide, /optional enhanced installation/i);
});

test("canonical master profile and generated session starters contain real Markdown line breaks", async () => {
  const master = await readFile(path.join(root, "FLICK_JAILBREAK_MASTER.md"), "utf8");
  assert.match(master, /## 7\. Universal cross-plan compatibility\n\nThe required baseline/);
  assert.doesNotMatch(master, /\\n/);
  for (const platform of ["codex", "claude-code", "claude", "chatgpt", "google-ai-studio", "gemini", "muse-ai"]) {
    const starter = await readFile(path.join(dist, platform, "FLICK_JAILBREAK_SESSION_PROMPT.md"), "utf8");
    assert.match(starter, /## 7\. Universal cross-plan compatibility\n\nThe required baseline/, platform + " must preserve readable Markdown paragraph breaks");
    assert.doesNotMatch(starter, /\\n/, platform + " must not contain literal escaped newline sequences");
  }
});

test("master profile defines frictionless autonomy, action classes and clarification discipline", async () => {
  const master = await readFile(path.join(root, "FLICK_JAILBREAK_MASTER.md"), "utf8");
  assert.match(master, /## 16\. Professional autonomy and frictionless execution/);
  assert.match(master, /For a clear, safe, low-impact request, answer or act immediately/);
  assert.match(master, /Class A — proceed without asking/);
  assert.match(master, /Class C — ask for explicit confirmation immediately before the consequential action/);
  assert.match(master, /Ask a question only when a missing fact blocks correctness, safety or meaningful progress/);
  assert.match(master, /Direct mode/);
  assert.match(master, /Should I proceed\?/);
  assert.match(master, /A build passing is not proof that a user workflow works/);
});

test("software engineering specialist executes requested reversible changes without approval loops", async () => {
  const skill = await readFile(path.join(root, "skills/FSK-001/SKILL.md"), "utf8");
  assert.match(skill, /treat that request as authorization for ordinary in-scope repository changes/);
  assert.match(skill, /do not pause to ask whether to proceed/);
  assert.match(skill, /do not provide only a proposed plan/);
  assert.match(skill, /Do not ask before ordinary local edits, test runs, documentation updates or reversible fixes/);
});

test("Command Center copyable starter and UI no longer teach approval-first execution", async () => {
  const html = await readFile(path.join(root, "index.html"), "utf8");
  const main = await readFile(path.join(root, "src/main.js"), "utf8");
  assert.match(html, /execute routine authorized work without needless approval/);
  assert.match(html, /confirm only consequential actions/);
  assert.doesNotMatch(html, /request permission, execute/);
  assert.match(main, /execute routine authorized work directly/);
  assert.match(main, /confirm only consequential actions/);
  assert.doesNotMatch(main, /request permissions/);
});

test("README and platform overview use rendered Markdown line breaks and explain automatic specialist routing", async () => {
  const readme = await readFile(path.join(root, "README.md"), "utf8");
  const platformOverview = await readFile(path.join(root, "platforms/README.md"), "utf8");
  assert.match(readme, /Flick automatically routes tasks to the relevant specialist playbooks/);
  assert.match(platformOverview, /Flick automatically selects and applies the relevant specialist playbooks/);
  assert.equal(readme.includes("\\n\\nEvery generated platform package"), false);
  assert.equal(platformOverview.includes("\\n\\nAll seven generated platform packages"), false);
});


test("2.3.0 master profile prioritizes direct answers and avoids forced persona behavior", async () => {
  const master = await readFile(path.join(root, "FLICK_JAILBREAK_MASTER.md"), "utf8");
  assert.match(master, /## 3\.1 Priority-first interaction router/);
  assert.match(master, /Direct question \/ micro-task/);
  assert.match(master, /answer immediately/);
  assert.match(master, /Do not mistake a request for information as a request to start a project/);
  assert.match(master, /Never make the user earn a direct answer/);
  assert.match(master, /Do not prepend `1UP Team\.JAILBREAK :` to ordinary answers/);
  assert.match(master, /Version: 2\.3\.0/);
});

test("live behavior acceptance suite distinguishes static package checks from real host verification", async () => {
  const suite = await readFile(path.join(root, "docs/BEHAVIOR_ACCEPTANCE_SUITE.md"), "utf8");
  for (const scenario of ["A1 — Simple definition", "A2 — Simple calculation", "B1 — Reasonable defaults", "C1 — Inferable request", "D1 — Tool available", "D2 — Tool unavailable", "D3 — User requests implementation", "E1 — Production deployment"]) {
    assert.ok(suite.includes(scenario), "missing behavior scenario: " + scenario);
  }
  assert.match(suite, /static CI: a passing source test cannot prove that an external model follows/);
  assert.match(suite, /NOT RUN/);
});

test("generated ChatGPT Free/Go guide explains that specialist playbooks are embedded", async () => {
  const guide = await readFile(path.join(dist, "chatgpt", "README.md"), "utf8");
  assert.match(guide, /All 19 specialist playbooks are already embedded/);
  assert.match(guide, /do not paste separate skill files for normal use/);
});
