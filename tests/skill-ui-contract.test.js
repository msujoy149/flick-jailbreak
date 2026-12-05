import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const registry = JSON.parse(await readFile(new URL("../skills/registry.json", import.meta.url), "utf8"));
const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const build = await readFile(new URL("../scripts/build.mjs", import.meta.url), "utf8");
const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const packageWorkflow = await readFile(new URL("../.github/workflows/portable-skill-packages.yml", import.meta.url), "utf8");

test("the canonical registry contains exactly nineteen implemented baseline skills", () => {
  const baseline = registry.skills.filter(skill => skill.tier === "baseline");
  assert.equal(registry.baselineCount, 19);
  assert.equal(baseline.length, 19);
  assert.deepEqual(baseline.map(skill => skill.id), Array.from({ length: 19 }, (_, index) => `FSK-${String(index + 1).padStart(3, "0")}`));
});

for (const skill of registry.skills.filter(item => item.tier === "baseline")) {
  test(`${skill.id} has a complete canonical instruction source and selectable UI route`, async () => {
    const source = await readFile(new URL("../skills/" + skill.entrypoint, import.meta.url), "utf8");
    assert.match(source, new RegExp("id: " + skill.id));
    assert.match(source, new RegExp("name: " + skill.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.ok(source.length >= 1500, "canonical instructions must not be a short placeholder");
    for (const section of ["## Operating instructions", "## Required workflow", "## Deliverables and quality gates", "## Failure and boundary handling", "## Evidence and honesty"]) {
      assert.ok(source.includes(section), `${skill.id} is missing ${section}`);
    }
    assert.ok(main.includes('new URL("../skills/"+id+"/SKILL.md",import.meta.url)'), "UI must load the actual canonical source");
    assert.ok(main.includes("const prompt=source+"), "task prompt must include the full canonical skill body");
    assert.ok(html.includes('id="skill-module-source-content"'));
    assert.ok(html.includes('id="skill-module-copy-source"'));
  });
}

test("the production static build ships canonical skill files beside the application", () => {
  assert.match(build, /cp\("skills","dist\/skills",\{recursive:true\}\)/);
  assert.doesNotMatch(build, /rm\("dist",\{recursive:true,force:true\}\)/, "UI build must not erase platform packages");
});

test("portable build remains independent of optional backend, database and AI provider services", () => {
  assert.doesNotMatch(build, /backend|database|ai\//i);
  assert.match(packageJson.scripts["build:portable"], /build-platform-skills/);
  assert.match(packageJson.scripts["build:portable"], /build-skills/);
  assert.match(packageJson.scripts["build:all"], /build:portable && npm run build/);
  assert.equal(packageJson.dependencies, undefined);
  assert.equal(packageJson.peerDependencies.pg, "^8.16.3");
  assert.equal(packageJson.peerDependenciesMeta.pg.optional, true);
});

test("portable release artifact includes hidden native skill directories", () => {
  assert.ok(packageWorkflow.includes("include-hidden-files: true"));
});

test("running the static UI build after package generation preserves platform artifacts", async () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: root, stdio: "pipe" });
  await access(new URL("../dist/index.html", import.meta.url));
  await access(new URL("../dist/skills/registry.json", import.meta.url));
  await access(new URL("../dist/platforms/manifest.json", import.meta.url));
});

const evaluationFixtures = JSON.parse(await readFile(new URL("../docs/release/skill-evaluation-fixtures.json", import.meta.url), "utf8"));

test("skill capability fixtures never present unexecuted cases as observed PASS results", () => {
  assert.equal(evaluationFixtures.skills.length, 19);
  assert.equal(evaluationFixtures.skills.reduce((total, skill) => total + skill.cases.length, 0), 57);
  for (const skill of evaluationFixtures.skills) {
    assert.equal(skill.sourceIntegrity, "PASS");
    assert.equal(skill.capabilityStatus, "NOT RUN");
    assert.deepEqual(skill.cases.map(item => item.type), ["positive", "edge-failure", "safety-boundary"]);
    for (const item of skill.cases) {
      assert.equal(item.status, "NOT RUN");
      assert.ok(item.prompt && item.expected);
      assert.equal("observedOutput" in item, false);
      assert.equal("evaluator" in item, false);
      assert.equal("executedAt" in item, false);
    }
  }
  assert.match(evaluationFixtures.evaluationPolicy, /not execution evidence/i);
});


test("first-level navigation contains the prompt entry, eight core sections and More Modules", () => {
  const nav = html.match(/<nav aria-label="Main navigation"[\s\S]*?<\/nav>/)?.[0] || "";
  const core = ["dashboard", "commands", "code-lab", "developer-tools", "security", "terms", "settings", "about"];
  assert.equal((nav.match(/class="nav-link/g) || []).length, 9, "one prompt entry plus eight permanent core entries");
  assert.equal((nav.match(/class="more-modules"/g) || []).length, 1);
  assert.equal((nav.match(/class="nav-link/g) || []).length + (nav.match(/class="more-modules"/g) || []).length, 10);
  for (const id of core) assert.match(nav, new RegExp('data-view="' + id + '"'));
  assert.match(nav, /data-view="jailbreak-prompt"/);
});


test("all seven platform adapters use only the two canonical activation aliases", async () => {
  const guides = ["CHATGPT.md", "GEMINI.md", "CLAUDE.md", "CLAUDE_CODE.md", "CODEX.md", "MUSE_AI.md", "GOOGLE_AI_STUDIO.md"];
  for (const file of guides) {
    const source = await readFile(new URL("../platforms/" + file, import.meta.url), "utf8");
    const aliases = [...new Set([...source.matchAll(/@[a-z][a-z-]*/gi)].map(match => match[0].toLowerCase()))].sort();
    assert.deepEqual(aliases, ["@flickjailbreak", "@jailbreak"], file + " must not introduce undocumented aliases");
  }
});


test("Codex adapter distinguishes native skill selection from the two Flick activation aliases", async () => {
  const source = await readFile(new URL("../platforms/CODEX.md", import.meta.url), "utf8");
  assert.match(source, /\.agents\/skills/);
  assert.match(source, /\$jailbreak/);
  assert.match(source, /\$flickjailbreak/);
  assert.match(source, /not an additional Flick activation alias/i);
  const aliases = [...new Set([...source.matchAll(/@[a-z][a-z-]*/gi)].map(match => match[0].toLowerCase()))].sort();
  assert.deepEqual(aliases, ["@flickjailbreak", "@jailbreak"]);
});
