// Finalization acceptance suite: exercised against the built production dist/ output.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const baseURL = process.env.BASE_URL || "http://127.0.0.1:4173/index.html";
const artifactDir = path.resolve("artifacts/browser-qa");
await mkdir(artifactDir, { recursive: true });

const coreViews = [
  ["dashboard", "Dashboard"],
  ["commands", "Command Directory"],
  ["code-lab", "Code Lab"],
  ["developer-tools", "Developer Tools"],
  ["security", "Security Center"],
  ["terms", "Terms of Service"],
  ["settings", "Settings"],
  ["about", "About Flick"]
];
const viewports = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1280", width: 1280, height: 800 },
  { name: "tablet-1024", width: 1024, height: 768 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-360", width: 360, height: 800 }
];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const pageErrors = [];
const requestErrors = [];
page.on("pageerror", error => pageErrors.push(error.message));
page.on("requestfailed", request => requestErrors.push(request.url() + " :: " + (request.failure()?.errorText || "request failed")));
page.on("console", message => {
  if (message.type() === "error" && !/fonts\.(googleapis|gstatic)\.com/.test(message.text())) {
    pageErrors.push("console: " + message.text());
  }
});
await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.fulfill({ status: 200, contentType: "text/css", body: "" }));
await page.goto(baseURL, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(150);
console.log("Initial browser diagnostics:", JSON.stringify({ pageErrors, requestErrors }));
await page.keyboard.press("Tab");
assert.equal(await page.evaluate(() => document.activeElement.classList.contains("skip-link")), true, "first keyboard stop must be the skip link");
await page.keyboard.press("Enter");
assert.equal(await page.evaluate(() => document.activeElement.id), "main-content", "skip link must focus the main content");
await page.locator("#global-search").click();
assert.equal(await page.evaluate(() => document.activeElement.id), "global-search", "global search must be keyboard focusable");
await page.locator("#global-search").fill("reset task context");
const globalSearchState = await page.evaluate(() => ({
  value: document.querySelector("#global-search").value,
  commandMatch: [...document.querySelectorAll(".command-card")].some(card => card.textContent.toLowerCase().includes(document.querySelector("#global-search").value.trim().toLowerCase()))
}));
assert.equal(globalSearchState.commandMatch, true, "global search query must match the Reset task context command");
await page.locator("#global-search").press("Enter");
await page.waitForTimeout(250);
const globalSearchAfterSubmit = await page.evaluate(() => ({
  hash: location.hash,
  activeView: [...document.querySelectorAll(".view")].find(view => view.classList.contains("active"))?.id || null,
  formPresent: Boolean(document.querySelector("#global-search-form")),
  commandSearchValue: document.querySelector("#command-search")?.value || "",
  searchValue: document.querySelector("#global-search")?.value || ""
}));
console.log("Global search submission diagnostics:", JSON.stringify({ globalSearchAfterSubmit, pageErrors, requestErrors }));
await page.waitForFunction(() => document.querySelector("#view-commands").classList.contains("active"));
assert.equal(await page.locator("#view-commands").getAttribute("class").then(value => value.includes("active")), true, "global search must route to matching commands");
assert.equal(await page.locator("#command-search").inputValue(), "reset task context");
await page.locator("#command-search").fill("");
await page.locator("#global-search").fill("");

async function navigate(viewId, viewportWidth) {
  if (viewportWidth <= 850) {
    await page.locator("#mobile-menu").click();
    const mobileStateAfter = await page.evaluate(() => ({
      sidebarClass: document.querySelector("#sidebar").className,
      buttonExpanded: document.querySelector("#mobile-menu").getAttribute("aria-expanded")
    }));
    assert.match(mobileStateAfter.sidebarClass || "", /open/, `mobile menu should open at ${viewportWidth}px`);
    assert.equal(mobileStateAfter.buttonExpanded, "true");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("#mobile-menu").getAttribute("aria-expanded"), "false");
    assert.equal(await page.evaluate(() => document.activeElement.id), "mobile-menu");
    await page.locator("#mobile-menu").click();
    assert.equal(await page.locator("#mobile-menu").getAttribute("aria-expanded"), "true");
    await page.waitForTimeout(120);
  }
  const link = page.locator(`.primary-navigation a[data-view="${viewId}"]`);
  await link.scrollIntoViewIfNeeded();
  await link.click();
  const active = page.locator(`#view-${viewId}`);
  assert.equal(await active.isVisible(), true, `view ${viewId} should be visible`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 2, `horizontal overflow of ${overflow}px in ${viewId} at ${viewportWidth}px`);
}

await navigate("dashboard", 1440);
await page.locator('[data-go="code-lab"]').click();
assert.equal(await page.locator("#view-code-lab").getAttribute("class").then(value => value.includes("active")), true, "Dashboard Code Lab quick action must work");
await navigate("dashboard", 1440);
await page.locator('[data-go="security"]').click();
assert.equal(await page.locator("#view-security").getAttribute("class").then(value => value.includes("active")), true, "Dashboard Security quick action must work");
await navigate("commands", 1440);
await page.locator('.command-card[data-command="/debug"]').click();
assert.equal(await page.locator("#view-jailbreak-prompt").getAttribute("class").then(value => value.includes("active")), true, "Command action must open the prompt workspace");
await page.waitForFunction(() => document.querySelector("#message-list")?.textContent.toLowerCase().includes("/debug"));


// Jailbreak aliases must be recognized as real activation markers in a local preview chat.
for (const alias of ["@jailbreak", "@flickjailbreak"]) {
  await page.locator("#new-chat").click();
  await page.locator("#chat-input").fill(alias);
  await page.locator("#chat-form button[type=submit]").click();
  await page.waitForFunction(() => document.querySelector("#jailbreak-status")?.dataset.active === "true");
  assert.equal(await page.locator("#jailbreak-status").getAttribute("data-active"), "true", alias + " must activate the current conversation");
  await page.waitForFunction(() => document.querySelector("#message-list")?.textContent.includes("activated for this conversation only"));
  assert.match(await page.locator("#message-list").textContent(), /activated for this conversation only/i);
}

const axeResults = [];
for (const viewport of viewports) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await navigate("dashboard", viewport.width);
  if (viewport.name !== "desktop-1440") {
    await page.screenshot({ path: path.join(artifactDir, `${viewport.name}-dashboard.png`), fullPage: true });
  }
  for (const [id] of coreViews) {
    await navigate(id, viewport.width);
  }
  if (viewport.name === "desktop-1440") {
    for (const [id] of coreViews) {
      await navigate(id, viewport.width);
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      axeResults.push({ view: id, violations: result.violations.map(v => ({ id: v.id, impact: v.impact, description: v.description, nodes: v.nodes.map(n => ({ target: n.target, failureSummary: n.failureSummary })) })) });
      await page.screenshot({ path: path.join(artifactDir, `desktop-${id}.png`), fullPage: true });
    }
  }
}

await page.setViewportSize({ width: 1440, height: 900 });

// Command Directory: search narrows the real command set.
await navigate("commands", 1440);
await page.locator("#command-search").fill("debug");
assert.equal(await page.locator(".command-card:visible").count(), 1);
assert.match(await page.locator(".command-card:visible").textContent(), /Debug/);
await page.locator("#command-search").fill("");
assert.equal(await page.locator(".command-card:visible").count(), 10);

// Developer Tools: real local utility journeys.
await navigate("developer-tools", 1440);
await page.locator("#json-input").fill('{"name":"Flick","active":true}');
await page.locator("#json-format").click();
assert.match(await page.locator("#json-output").textContent(), /"name": "Flick"/);
await page.locator("#json-minify").click();
assert.equal((await page.locator("#json-output").textContent()).replace(/\s/g, ""), '{"name":"Flick","active":true}');
await page.locator("#json-input").fill("{bad json");
await page.locator("#json-validate").click();
assert.match(await page.locator("#json-result").textContent(), /invalid|error/i);

await page.locator('[data-tool="base64"]').click();
await page.locator("#base64-input").fill("hello");
await page.locator("#base64-encode").click();
assert.equal((await page.locator("#base64-output").textContent()).trim(), "aGVsbG8=");
await page.locator("#base64-input").fill("aGVsbG8=");
await page.locator("#base64-decode").click();
assert.equal((await page.locator("#base64-output").textContent()).trim(), "hello");

await page.locator('[data-tool="url"]').click();
await page.locator("#url-input").fill("https://example.com/path?query=value#section");
await page.locator("#url-parse").click();
assert.match(await page.locator("#url-output").textContent(), /example\.com/);

await page.locator('[data-tool="regex"]').click();
await page.locator("#regex-pattern").fill("^[A-Z][a-z]+$");
await page.locator("#regex-text").fill("Flick\ncommand");
await page.locator("#regex-test").click();
assert.match(await page.locator("#regex-result").textContent(), /match/i);

// Code Lab: prompt generation and reset, without pretending to execute code.
await navigate("code-lab", 1440);
await page.locator("#code-context").fill("Fix the null handling regression and add a test.");
await page.locator("#code-language").fill("JavaScript");
await page.locator("#prepare-code-prompt").click();
assert.match(await page.locator("#code-prompt-output").textContent(), /null handling regression/);
assert.equal(await page.locator("#copy-code-prompt").isEnabled(), true);
await page.locator("#clear-code-form").click();
assert.equal(await page.locator("#copy-code-prompt").isEnabled(), false);

// Security Center: authorization confirmation is required before a brief is prepared.
await navigate("security", 1440);
assert.equal(await page.locator("#prepare-security-brief").isDisabled(), true);
await page.locator("#security-asset").fill("local-demo-app");
await page.locator("#security-owner").selectOption({ label: "Owned and operated by me / my organization" });
await page.locator("#security-objective").fill("Review authentication and dependency risks.");
await page.locator("#security-confirm").check();
assert.equal(await page.locator("#prepare-security-brief").isEnabled(), true);
await page.locator("#prepare-security-brief").click();
assert.match(await page.locator("#security-brief-output").textContent(), /local-demo-app/);
assert.equal(await page.locator("#copy-security-brief").isEnabled(), true);

// Skill catalogue: all 19 canonical skills must be visible and searchable.
await navigate("dashboard", 1440);
await page.locator('#view-dashboard a[data-view="skills"]').click();
await page.locator("#skill-filter").selectOption("baseline");
assert.equal(await page.locator("#skill-grid .skill-card").count(), 19);
await page.locator("#skill-search").fill("Software Engineering");
assert.equal(await page.locator("#skill-grid .skill-card").count(), 1);
await page.locator("#skill-search").fill("");
const skillIds = await page.locator("#skill-grid [data-use-skill]").evaluateAll(nodes => nodes.map(node => node.dataset.useSkill));
assert.equal(skillIds.length, 19, "all 19 baseline skills must expose a selectable detail action");
await page.locator("#more-modules summary").click();
for (const id of skillIds) {
  await page.locator(`#skill-module-links [data-skill-module="${id}"]`).click();
  await page.waitForFunction(() => document.querySelector("#skill-module-status")?.textContent === "CANONICAL SOURCE LOADED");
  const canonical = await page.locator("#skill-module-source-content").textContent();
  assert.match(canonical, new RegExp(`id: ${id}`), `${id} must load its own canonical SKILL.md file`);
  assert.match(canonical, /## Operating instructions/);
  assert.match(canonical, /## Failure and boundary handling/);
  await page.locator("#skill-module-copy-source").click();
  const copiedSource = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(copiedSource, canonical, `${id} must copy its exact canonical source`);
  await page.locator("#skill-module-activate").click();
  const copiedPrompt = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copiedPrompt, new RegExp(`id: ${id}`), `${id} task prompt must include its canonical source`);
  assert.match(copiedPrompt, /TASK TO PERFORM/);
}

// Settings: theme preference changes the active theme.
await navigate("settings", 1440);
const themeBefore = await page.locator("html").getAttribute("data-theme");
await page.locator("#settings-theme").click();
const themeAfter = await page.locator("html").getAttribute("data-theme");
assert.notEqual(themeAfter, themeBefore, "theme toggle should change the theme");
for (const [id] of coreViews) {
  await navigate(id, 1440);
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  axeResults.push({ view: id + "-light", violations: result.violations.map(v => ({ id: v.id, impact: v.impact, description: v.description, nodes: v.nodes.map(n => ({ target: n.target, failureSummary: n.failureSummary })) })) });
  await page.screenshot({ path: path.join(artifactDir, `desktop-light-${id}.png`), fullPage: true });
}

// Static legal/about sections must be present and readable.
await navigate("terms", 1440);
assert.match(await page.locator("#view-terms").textContent(), /Purpose and permitted use/);
await navigate("about", 1440);
assert.match(await page.locator("#view-about").textContent(), /Flick Jailbreak Command Center/);

await writeFile(path.join(artifactDir, "axe-accessibility-report.json"), JSON.stringify(axeResults, null, 2));
const seriousAxe = axeResults.flatMap(item => item.violations.filter(v => v.impact === "critical" || v.impact === "serious").map(v => ({ view: item.view, ...v })));
console.log("Axe results:", JSON.stringify(axeResults, null, 2));
console.log("Screenshots:", artifactDir);
assert.equal(seriousAxe.length, 0, "serious/critical WCAG violations must be fixed: " + JSON.stringify(seriousAxe));
assert.deepEqual(pageErrors, [], "browser must not emit uncaught page or console errors: " + pageErrors.join(" | "));
await browser.close();
console.log("PASS: responsive, core navigation, developer utilities, Code Lab, Security Center, skill catalogue, settings, Terms, About and axe checks.");
