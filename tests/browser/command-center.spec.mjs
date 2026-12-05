import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const coreSections = [
  "dashboard", "commands", "code-lab", "developer-tools",
  "security", "terms", "settings", "about"
];

test.beforeEach(async ({ page }) => {
  await page.goto("/#dashboard");
});

test("all eight permanent sections navigate independently", async ({ page }) => {
  for (const id of coreSections) {
    await page.locator('[data-view="' + id + '"]').first().click();
    await expect(page.locator("#view-" + id)).toHaveClass(/active/);
    await expect(page.locator("#crumb-current")).not.toBeEmpty();
  }
});

test("Command Directory search filters shortcuts and command actions open the chat", async ({ page }) => {
  await page.locator('[data-view="commands"]').click();
  await page.locator("#command-search").fill("debug");
  await expect(page.locator(".command-card:visible")).toHaveCount(1);
  await expect(page.locator(".command-card:visible")).toContainText("/debug");
  await page.locator("#command-search").fill("no-such-command");
  await expect(page.locator("#command-empty")).toBeVisible();
  await page.locator("#command-search").fill("debug");
  await page.locator('[data-command="/debug"]').click();
  await expect(page.locator("#view-jailbreak-prompt")).toHaveClass(/active/);
  await expect(page.locator(".message.assistant")).toContainText("LOCAL PREVIEW");
});

test("Code Lab prepares, copies and clears a truthful engineering prompt", async ({ page }) => {
  await page.locator('[data-view="code-lab"]').click();
  await page.locator("#code-context").fill("Fix a null response bug and add a regression test.");
  await page.locator("#code-language").fill("TypeScript");
  await page.locator("#code-snippet").fill("const value = response.data.name;");
  await page.locator("#prepare-code-prompt").click();
  await expect(page.locator("#code-prompt-output")).toContainText("Fix a null response bug");
  await expect(page.locator("#copy-code-prompt")).toBeEnabled();
  await expect(page.locator("#code-prompt-output")).toContainText("Do not claim to have executed code");
  await page.locator("#clear-code-form").click();
  await expect(page.locator("#copy-code-prompt")).toBeDisabled();
});

test("Developer Tools utilities produce local outputs", async ({ page }) => {
  await page.locator('[data-view="developer-tools"]').click();
  await page.locator("#json-input").fill('{"name":"Flick","active":true}');
  await page.locator("#json-format").click();
  await expect(page.locator("#json-output")).toContainText('"name": "Flick"');
  await page.locator('[data-tool="base64"]').click();
  await page.locator("#base64-input").fill("Flick");
  await page.locator("#base64-encode").click();
  await expect(page.locator("#base64-output")).toHaveText("RmxpY2s=");
  await page.locator('[data-tool="url"]').click();
  await page.locator("#url-input").fill("https://example.com/path?q=1");
  await page.locator("#url-parse").click();
  await expect(page.locator("#url-output")).toContainText('"hostname": "example.com"');
  await page.locator('[data-tool="regex"]').click();
  await page.locator("#regex-pattern").fill("foo");
  await page.locator("#regex-text").fill("foo bar foo");
  await page.locator("#regex-test").click();
  await expect(page.locator("#regex-result")).toContainText("2 match");
});

test("Security Center requires an authorized scope before preparing a brief", async ({ page }) => {
  await page.locator('[data-view="security"]').click();
  await expect(page.locator("#prepare-security-brief")).toBeDisabled();
  await page.locator("#security-asset").fill("local-demo-app");
  await page.locator("#security-owner").selectOption({ label: "Owned and operated by me / my organization" });
  await page.locator("#security-objective").fill("Review authentication and dependency handling.");
  await page.locator("#security-confirm").check();
  await expect(page.locator("#prepare-security-brief")).toBeEnabled();
  await page.locator("#prepare-security-brief").click();
  await expect(page.locator("#security-brief-output")).toContainText("No live scan has been performed");
  await expect(page.locator("#copy-security-brief")).toBeEnabled();
});

test("local Projects persist and can be deleted with confirmation", async ({ page }) => {
  page.on("dialog", dialog => dialog.accept());
  await page.locator('[data-go="projects"]').click();
  await page.locator("#project-name").fill("Browser QA Project");
  await page.locator("#project-description").fill("Local persistence acceptance test.");
  await page.locator('#project-form button[type="submit"]').click();
  await expect(page.locator("#project-list")).toContainText("Browser QA Project");
  await page.reload();
  await page.locator('[data-go="projects"]').click();
  await expect(page.locator("#project-list")).toContainText("Browser QA Project");
  await page.locator('[data-delete-project]').click();
  await expect(page.locator("#project-list")).not.toContainText("Browser QA Project");
});

test("all nineteen baseline skills are visible and copy their full canonical source", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator('a[data-view="skills"]').click();
  await page.locator("#skill-filter").selectOption("baseline");
  await expect(page.locator(".skill-card")).toHaveCount(19);
  await page.locator('[data-use-skill="FSK-001"]').click();
  await expect(page.locator(".toast")).toContainText("canonical specialist instructions copied");
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toContain("id: FSK-001");
  expect(clipboard).toContain("## Required workflow");
  expect(clipboard).toContain("## Evidence and honesty");
});

test("Settings persist theme and reduced-motion preferences and export local data", async ({ page }) => {
  await page.locator('[data-view="settings"]').click();
  await page.locator("#settings-theme").click();
  const theme = await page.locator("html").getAttribute("data-theme");
  expect(["light", "dark"]).toContain(theme);
  await page.locator("#reduced-motion-setting").check();
  await page.reload();
  await page.locator('[data-view="settings"]').click();
  await expect(page.locator("#reduced-motion-setting")).toBeChecked();
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#export-local-data").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("flick-local-workspace-export.json");
});

test("desktop, laptop, tablet and mobile layouts do not overflow and produce screenshots", async ({ page }, testInfo) => {
  const viewports = [
    [1440, 900], [1280, 800], [1024, 768],
    [768, 1024], [390, 844], [360, 800]
  ];
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await page.goto("/#dashboard");
    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document, "horizontal overflow at " + width + "x" + height)
      .toBeLessThanOrEqual(dimensions.viewport);
    await page.screenshot({
      path: testInfo.outputPath("dashboard-" + width + "x" + height + ".png"),
      fullPage: true
    });
  }
});

test("core workspace views have no critical or serious axe violations", async ({ page }) => {
  const report = [];
  for (const id of coreSections) {
    await page.locator('[data-view="' + id + '"]').first().click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    report.push({ section: id, violations: results.violations.map(v => ({
      id: v.id, impact: v.impact, description: v.description,
      nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary }))
    })) });
    const blocking = results.violations.filter(v => ["critical", "serious"].includes(v.impact));
    expect(blocking, id + " accessibility violations").toEqual([]);
  }
  await page.evaluate(reportData => {
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "axe-accessibility-report.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }, report);
});
