import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { allSkills } from "../src/catalog.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");

test("all eight requested core modules have independent navigable views", () => {
  for (const id of ["dashboard","commands","code-lab","developer-tools","security","terms","settings","about"]) {
    assert.match(html, new RegExp('id="view-' + id + '"'), id + " view");
    assert.match(html, new RegExp('data-view="' + id + '"'), id + " navigation");
  }
});

test("command directory provides a live search field and empty-result state", () => {
  assert.match(html, /id="command-search"/);
  assert.match(html, /id="command-empty"/);
  assert.match(main, /\.command-card/);
  assert.match(main, /command-search.*addEventListener\("input"/);
});

test("Projects can be created, persisted and deleted locally without a backend", () => {
  for (const id of ["project-form","project-name","project-description","project-list"]) assert.ok(html.includes('id="'+id+'"'), id);
  assert.match(main, /localStorage\.getItem\("flick-projects"\)/);
  assert.match(main, /localStorage\.setItem\("flick-projects"/);
  assert.match(main, /data-delete-project/);
  assert.match(main, /window\.confirm|confirm\(/);
});

test("Settings exports local workspace data without chat history or secrets", () => {
  assert.match(html, /id="export-local-data"/);
  assert.match(main, /flick-local-workspace-export\.json/);
  assert.match(main, /Chat history and secrets were excluded/);
});

test("command directory includes all ten original shortcut commands", () => {
  for (const command of ["/help","/menu","/code","/debug","/explain","/optimize","/review","/build","/status","/reset"]) {
    assert.ok(html.includes('data-command="' + command + '"'), command);
  }
});

test("skills UI exposes portable prompt preparation and states runtime boundary", () => {
  assert.match(main, /data-use-skill/);
  assert.match(main, /fetchCanonicalSkill/);
  assert.match(main, /canonical specialist instructions/);
  assert.match(main, /does not yet invoke a live model or runtime skill engine/);
  assert.match(html, /60 proposals not yet implemented/);
});

test("skill prompt actions load the complete canonical instruction source", () => {
  assert.match(main, /async function fetchCanonicalSkill\(id\)/);
  assert.match(main, /new URL\("\.\.\/skills\/"+encodeURIComponent\(id\)\+"\/SKILL\.md",import\.meta\.url\)/);
  assert.match(main, /source\.startsWith\("---\\nid: "\+id\+"\\n"\)/);
  assert.match(main, /fetchCanonicalSkill\(skill\.dataset\.useSkill\)/);
});

test("terms and about sections include license and project ownership links", () => {
  assert.match(html, /Flick Corporation/);
  assert.match(html, /LICENSE-COMMERCIAL\.md/);
  assert.match(html, /Terms of Service/);
});

test("primary navigation has exactly ten first-level entries and preserves the requested order", () => {
  const start = html.indexOf('<nav aria-label="Main navigation"');
  const end = html.indexOf("</nav>", start);
  const nav = html.slice(start, end);
  const entries = [...nav.matchAll(/<a class="nav-link[^"]*"[^>]*data-view="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(entries, ["jailbreak-prompt","dashboard","commands","code-lab","developer-tools","security","terms","settings","about"]);
  assert.match(nav, /<details class="more-modules" id="more-modules">/);
  assert.equal(entries.length + 1, 10);
  assert.doesNotMatch(nav, /data-view="(projects|prompts|agents|integrations|documentation|skills)"/);
});

test("More Modules dynamically renders the nineteen baseline specialist skills", () => {
  assert.match(main, /function renderSkillModuleLinks\(\)/);
  assert.match(main, /renderSkillModuleLinks\(\);renderSkills\(\)/);
  assert.match(main, /allSkills\.filter\(s=>s\.tier==="baseline"\)/);
  assert.match(html, /id="skill-module-links"/);
});

test("static frontend build includes canonical skill instruction files", async () => {
  const build = await readFile(new URL("../scripts/build.mjs", import.meta.url), "utf8");
  assert.match(build, /cp\("skills","dist\/skills",\{recursive:true\}\)/);
});

test("professional workspace design tokens and responsive chat layout are present", async () => {
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /Professional workspace visual system/);
  assert.match(css, /radial-gradient\(ellipse at 76%/);
  assert.match(css, /\.chat-layout\{grid-template-columns:225px minmax\(0,1fr\);gap:16px;min-height:650px\}/);
  assert.match(css, /@media\(max-width:580px\)/);
  assert.match(css, /\.composer:focus-within/);
  assert.match(css, /\.chat-history\{display:block;padding:10px\}/);
  assert.match(css, /#conversation-list\{display:flex;gap:8px;overflow-x:auto/);
});

test("Code Lab prepares a local engineering prompt without claiming execution", () => {
  assert.match(html, /id="code-context"/);
  assert.match(html, /id="prepare-code-prompt"/);
  assert.match(main, /No code is executed in this preview/);
  assert.match(main, /preparedCodePrompt=/);
});
test("Security Center requires an explicit authorized-scope confirmation", () => {
  assert.match(html, /id="security-confirm"/);
  assert.match(html, /id="prepare-security-brief" disabled/);
  assert.ok(main.includes('$("#security-confirm").checked'));
  assert.match(main, /No live scan has been performed/);
});
test("Settings exposes a locally persisted reduced-motion preference and reset", () => {
  assert.match(html, /id="reduced-motion-setting"/);
  assert.match(main, /flick-reduced-motion/);
  assert.match(html, /id="reset-preferences"/);
});

test("Developer Tools provides four browser-local utilities with no network execution", () => {
  for (const id of ["json-format","json-minify","json-validate","base64-encode","base64-decode","url-parse","regex-test"]) assert.ok(html.includes('id="'+id+'"'),id);
  assert.match(main,/JSON\.stringify\(JSON\.parse/);
  assert.match(main,/new TextEncoder\(\)/);
  assert.match(main,/new URL\(/);
  assert.match(main,/new RegExp\(/);
  assert.match(html,/No request was sent/);
  assert.match(html,/Local processing only/);
});


test("conversation history switches between independent chats and preserves activation state", () => {
  assert.match(main, /function saveActiveConversation\(\)/);
  assert.match(main, /async function ensureConversation\(title,initialActivation=false\)/);
  assert.match(main, /function openConversation\(id\)/);
  assert.match(main, /data-conversation-id/);
  assert.match(main, /#conversation-list"\)\.addEventListener\("click"/);
  assert.match(main, /jailbreakActive=current\.jailbreakActive/);
  assert.match(main, /activeConversationId=null/);
  assert.ok(main.includes("@flickjailbreak"));
  assert.ok(main.includes("@flickjailbreak"));
  assert.ok(main.includes("@jailbreak"));
});

test("the More Modules baseline contains exactly nineteen unique specialist skill IDs", () => {
  const baseline = allSkills.filter(skill => skill.tier === "baseline");
  assert.equal(baseline.length, 19);
  assert.deepEqual(baseline.map(skill => skill.id), Array.from({ length: 19 }, (_, i) => "FSK-" + String(i + 1).padStart(3, "0")));
  assert.equal(new Set(baseline.map(skill => skill.name)).size, 19);
});


test("Settings can inspect the backend AI gateway without collecting provider secrets", () => {
  assert.match(html, /id="ai-api-base"/);
  assert.match(html, /id="check-ai-gateway"/);
  assert.match(html, /id="ai-gateway-status"/);
  assert.match(main, /\/api\/v1\/ai\/providers/);
  assert.match(main, /credentials:"omit"/);
  assert.match(main, /No chat content is sent/);
  assert.doesNotMatch(html, /id="(?:openai|gemini|anthropic)-api-key"/);
});

test("live chat UI requires provider selection, model ID and explicit consent", () => {
  assert.match(html, /id="chat-provider"/);
  assert.match(html, /id="chat-model"/);
  assert.match(html, /id="ai-consent"/);
  assert.match(html, /id="auth-login"/);
  assert.match(main, /apiClient\.chat\(/);
  assert.match(main, /configuredProviders\.has\(provider\)/);
  assert.match(main, /!\$\("#ai-consent"\)\.checked/);
});

test("frontend API client never stores bearer tokens and uses credentialed requests", async () => {
  const client = await readFile(new URL("../src/api-client.js", import.meta.url), "utf8");
  assert.match(client, /credentials: "include"/);
  assert.match(client, /consent: consent === true/);
  assert.doesNotMatch(client, /localStorage.*token|sessionStorage.*token/i);
});

test("Settings exposes an authenticated persistent memory manager with explicit save, edit, delete and search controls",()=>{
  for(const id of ["memory-manager","memory-search","memory-form","memory-list","memory-cancel-edit"]) assert.ok(html.includes('id="'+id+'"'),id);
  assert.match(main,/async function loadMemories\(query=""/);
  assert.match(main,/apiClient\.searchMemories/);
  assert.match(main,/apiClient\.deleteMemory/);
  assert.match(main,/source:"user-explicit-save"/);
});

test("Settings exposes authenticated persistent memory management controls",()=>{
 for(const id of ["memory-manager","memory-search","memory-form","memory-list","memory-cancel-edit"]) assert.ok(html.includes('id="'+id+'"'),id);
 assert.match(main,/async function loadMemories/);
 assert.match(main,/apiClient\.searchMemories/);
 assert.match(main,/apiClient\.deleteMemory/);
 assert.match(main,/user-explicit-save/);
});
