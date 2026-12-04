import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");

test("all eight requested core modules have independent navigable views", () => {
  for (const id of ["dashboard","commands","code-lab","developer-tools","security","terms","settings","about"]) {
    assert.match(html, new RegExp('id="view-' + id + '"'), id + " view");
    assert.match(html, new RegExp('data-view="' + id + '"'), id + " navigation");
  }
});

test("command directory includes all ten original shortcut commands", () => {
  for (const command of ["/help","/menu","/code","/debug","/explain","/optimize","/review","/build","/status","/reset"]) {
    assert.ok(html.includes('data-command="' + command + '"'), command);
  }
});

test("skills UI exposes portable prompt preparation and states runtime boundary", () => {
  assert.match(main, /data-use-skill/);
  assert.match(main, /does not yet invoke a live model or runtime skill engine/);
  assert.match(html, /60 proposals not yet implemented/);
});

test("terms and about sections include license and project ownership links", () => {
  assert.match(html, /Flick Corporation/);
  assert.match(html, /LICENSE-COMMERCIAL\.md/);
  assert.match(html, /Terms of Service/);
});
