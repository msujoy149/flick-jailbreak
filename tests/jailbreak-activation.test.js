import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const guide = await readFile(new URL("../docs/SKILL_ACTIVATION_GUIDE.md", import.meta.url), "utf8");
const master = await readFile(new URL("../FLICK_JAILBREAK_MASTER.md", import.meta.url), "utf8");
const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
const builder = await readFile(new URL("../scripts/build-platform-skills.mjs", import.meta.url), "utf8");

test("Jailbreak Prompt is the first workspace navigation item and opens the chat view", () => {
  const jailbreak = html.indexOf('data-view="jailbreak-prompt"');
  const dashboard = html.indexOf('data-view="dashboard"');
  assert.ok(jailbreak >= 0 && dashboard > jailbreak);
  assert.ok(html.includes('id="view-jailbreak-prompt"'));
  assert.ok(html.includes('id="chat-form"'));
});

test("the two canonical activation aliases are recognized in any position in a message", () => {
  assert.ok(main.includes("@flickjailbreak"));
  assert.ok(main.includes("@jailbreak"));
  assert.ok(main.includes("text.replace(activation"));
  assert.ok(html.includes("@jailbreak"));
  assert.ok(html.includes("@flickjailbreak"));
  assert.ok(!html.includes("@flick-jailbreak"));
  assert.ok(!html.includes("/jailbreak"));
});

test("canonical master profile and generated platform instructions use only the two approved aliases", () => {
  for (const source of [master, readme, guide, builder]) {
    assert.ok(source.includes("@jailbreak"));
    assert.ok(source.includes("@flickjailbreak"));
    assert.ok(!source.includes("@flick-jailbreak"));
    assert.ok(!source.includes("/jailbreak"));
  }
});

test("activation is chat-scoped and resets for a new conversation", () => {
  assert.ok(main.includes("jailbreakActive=false"));
  assert.ok(main.includes("jailbreakActive=true"));
  assert.ok(main.includes("The canonical master profile is included with AI requests for this conversation only."));
  assert.ok(main.includes("Activation marker set · local preview"));
  assert.ok(main.includes("jailbreakActive=false;updateJailbreakStatus()"));
});

test("documentation forbids global activation and explains host installation requirement", () => {
  assert.match(guide, /must not activate globally/i);
  assert.match(guide, /conversation only/i);
  assert.match(guide, /repository URL alone cannot intercept arbitrary chats/i);
});
