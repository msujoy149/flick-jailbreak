import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registry = JSON.parse(await readFile(path.join(root, "skills/registry.json"), "utf8"));

test("canonical registry contains all 19 immutable baseline IDs", () => {
  assert.equal(registry.registryId, "flick.skills");
  assert.equal(registry.baselineCount, 19);
  assert.equal(registry.skills.length, 19);
  assert.deepEqual(registry.skills.map(s => s.id), Array.from({length:19}, (_,i) => "FSK-" + String(i+1).padStart(3,"0")));
});

test("every registry entry resolves to matching, substantive skill instructions", async () => {
  for (const skill of registry.skills) {
    const file = await readFile(path.join(root, "skills", skill.entrypoint), "utf8");
    assert.ok(file.startsWith("---\nid: " + skill.id + "\n"), skill.id + " frontmatter");
    assert.ok(file.length > 900, skill.id + " instruction content too short");
    assert.match(file, new RegExp("name: " + skill.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\n"));
    assert.match(file, new RegExp("version: " + skill.version.replace(/\./g, "\\.") + "\\n"));
    assert.match(file, /## Operating instructions/);
    assert.match(file, /## Required workflow/);
    assert.match(file, /## Deliverables and quality gates/);
    assert.match(file, /## Failure and boundary handling/);
    assert.match(file, /## Evidence and honesty/);
  }
});

test("specialist operating instructions are domain-specific rather than duplicated boilerplate", async () => {
  const fingerprints = new Set();
  for (const skill of registry.skills) {
    const file = await readFile(path.join(root, "skills", skill.entrypoint), "utf8");
    const section = file.split("## Operating instructions")[1]?.split("\n## ")[0] || "";
    assert.ok(section.trim().length >= 250, skill.id + " needs a substantive operating procedure");
    const normalized = section.replace(/\s+/g, " ").trim();
    assert.ok(!fingerprints.has(normalized), skill.id + " repeats another skill's operating instructions");
    fingerprints.add(normalized);
  }
  assert.equal(fingerprints.size, 19);
});

test("skill IDs and entrypoints are unique", () => {
  assert.equal(new Set(registry.skills.map(s => s.id)).size, registry.skills.length);
  assert.equal(new Set(registry.skills.map(s => s.entrypoint)).size, registry.skills.length);
});
