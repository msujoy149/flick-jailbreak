import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const guide = await readFile(new URL("../docs/SKILL_ACTIVATION_GUIDE.md", import.meta.url), "utf8");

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
  assert.ok(html.includes("@jailbreak and @flickjailbreak"));
  assert.ok(html.includes("@flickjailbreak"));
});

test("activation is chat-scoped and resets for a new conversation", () => {
  assert.ok(main.includes("jailbreakActive=false"));
  assert.ok(main.includes("jailbreakActive=true"));
  assert.ok(main.includes("Only this conversation is marked active"));
  assert.ok(main.includes("jailbreakActive=false;updateJailbreakStatus()"));
});

test("documentation forbids global activation and explains host installation requirement", () => {
  assert.match(guide, /must not activate globally/i);
  assert.match(guide, /conversation only/i);
  assert.match(guide, /repository URL alone cannot intercept arbitrary chats/i);
});
