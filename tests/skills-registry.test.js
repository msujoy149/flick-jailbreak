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
  assert.deepEqual(registry.skills.map(s => s.id), Array.from({length:19}, (_,i) => \`FSK-\${String(i+1).padStart(3,"0")}\`));
});

test("every registry entry resolves to matching, substantive skill instructions", async () => {
  for (const skill of registry.skills) {
    const file = await readFile(path.join(root, "skills", skill.entrypoint), "utf8");
    assert.ok(file.startsWith(\`---\nid: \${skill.id}\n\`), \`\${skill.id} frontmatter\`);
    assert.ok(file.length > 500, \`\${skill.id} instruction content too short\`);
    assert.match(file, /Required workflow/);
    assert.match(file, /Evidence and honesty/);
  }
});

test("skill IDs and entrypoints are unique", () => {
  assert.equal(new Set(registry.skills.map(s => s.id)).size, registry.skills.length);
  assert.equal(new Set(registry.skills.map(s => s.entrypoint)).size, registry.skills.length);
});
