const assert = require("node:assert/strict");
const readStandaloneHtml = require("./read-standalone-html.cjs");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 팔레트 편집과 적용 흐름 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const legacy = await browser.newPage();
    await legacy.goto(base + "?brand=%236750a4&palette=6750a4,d8a71d,10b981#color-selection");
    const primary = legacy.locator('[data-seed-hex="0"]');
    await primary.waitFor();
    await legacy.evaluate(() => {
      localStorage.setItem("ds-palette-draft-v2", JSON.stringify({
        colors: ["#6750A4", "#D8A71D", "#10B981"].map((hex) => ({ hex, locked: true })),
        selected: 0,
        generation: 0,
      }));
    });
    await legacy.reload();
    assert.equal(await primary.inputValue(), "#092357");
    await legacy.evaluate(() => {
      localStorage.setItem("ds-palette-draft-v2", JSON.stringify({
        colors: [
          { hex: "#6750A4", locked: true },
          { hex: "#38559F", locked: false },
        ],
        selected: 1,
        generation: 7,
        brandVersion: 1,
      }));
    });
    await legacy.goto(base + "?brand=%236750a4&palette=6750a4,38559f#color-selection");
    assert.equal(await primary.inputValue(), "#092357");
    assert.equal(await legacy.locator("[data-docs-brand-label]").textContent(), "#092357");
    const swatch = legacy.locator("[data-color-comparison] .docs-swatch span").first();
    assert.equal(await swatch.evaluate((el) => getComputedStyle(el).backgroundColor), "rgb(9, 35, 87)");
    const migratedDraft = await legacy.evaluate(() => JSON.parse(localStorage.getItem("ds-palette-draft-v2")));
    assert.equal(migratedDraft.colors.length, 2);
    assert.equal(migratedDraft.colors[1].locked, false);
    assert.equal(migratedDraft.selected, 1);
    assert.equal(migratedDraft.generation, 7);
    await legacy.close();
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base + "?scope=compare&brand=%231d4ed8#color-selection");
    await page.locator("[data-color-comparison]").waitFor();
    assert.equal(await page.locator('.docs-toolbar input[type="color"]').count(), 0);
    assert.equal(
      await page.locator('.docs-toolbar [role="status"]').count(),
      0,
      "Diagnostics belong to Palette",
    );
    assert.equal(await page.locator("[data-apply-palette]").isEnabled(), true);
    assert.equal(await page.locator("[data-reset-palette]").isEnabled(), true);
    // 적용된 테마와 저장값 조회
    const applied = () =>
      page.evaluate(() => ({
        primary: getComputedStyle(document.documentElement).getPropertyValue("--ds-color-primary"),
        palette: document.getElementById("ds-selected-palette").textContent,
        prefs: localStorage.getItem("ds-docs-preferences"),
        header: document.querySelector("[data-docs-brand-label]").textContent,
        gray: getComputedStyle(document.documentElement).getPropertyValue("--ds-gray-100"),
      }));
    const initial = await applied();
    // 테스트용 HEX 값 변경
    const change = async (index, color) => {
      const input = page.locator(`[data-seed-hex="${index}"]`);
      await input.fill(color);
      await input.press("Tab");
    };
    await change(0, "#ffff00");
    await change(1, "#7c3aed");
    assert.deepEqual(
      await applied(),
      initial,
      "Draft must not mutate root, applied scales, saved theme or header",
    );
    const draft = await page
      .locator("[data-color-comparison]")
      .evaluate((node) => getComputedStyle(node).getPropertyValue("--ds-color-primary"));
    assert.equal(draft, "#FFFF00");
    const css = await page.locator("[data-studio-css]").textContent();
    assert.match(css, /--ds-color-primary: #FFFF00;/);
    assert.match(css, /--ds-color-secondary: #7C3AED;/);
    assert.doesNotMatch(css, /--ds-ui-(?:surface|text|border):|--ds-status-/);
    await page.locator("[data-docs-mode]").selectOption("dark");
    assert.equal((await applied()).primary, initial.primary);
    assert.equal(
      await page.locator("[data-color-comparison]").getAttribute("data-color-mode"),
      "dark",
    );
    await page.locator("[data-reset-palette]").click();
    assert.equal(await page.locator("[data-apply-palette]").isEnabled(), true);
    assert.equal(await page.locator("[data-reset-palette]").isEnabled(), true);
    assert.equal((await applied()).primary, initial.primary);
    await page.locator('[data-lock="1"]').click();
    await page.locator('[data-template="1"]').click();
    assert.equal((await applied()).primary, initial.primary, "Recommendations are drafts");
    assert.equal((await applied()).palette, initial.palette);
    await page.locator("[data-reset-palette]").click();
    await change(0, "#ffff00");
    await change(1, "#7c3aed");
    await page.locator("[data-apply-palette]").click();
    const current = await applied();
    assert.equal(current.primary, "#ffff00");
    assert.equal(current.header, "#FFFF00");
    assert.equal(current.gray, initial.gray, "Brand cannot tint neutral primitives");
    const url = new URL(page.url());
    assert.equal(url.searchParams.get("brand"), "#ffff00");
    assert.equal(url.searchParams.get("palette").split(",")[1], "7c3aed");
    await change(0, "#ff00ff");
    await page.reload();
    assert.equal(
      (await applied()).primary,
      "#ffff00",
      "Reload keeps applied theme instead of draft",
    );
    assert.equal(
      await page.locator('[data-seed-hex="0"]').inputValue(),
      "#FF00FF",
      "Draft is saved separately",
    );
    await page.locator("[data-reset-palette]").click();
    assert.equal(await page.locator('[data-seed-hex="0"]').inputValue(), "#FFFF00");
    await page.locator('[data-seed-hex="0"]').fill("#nope");
    await page.locator('[data-seed-hex="0"]').press("Tab");
    assert.equal((await applied()).primary, "#ffff00", "Invalid HEX cannot alter theme");
    const fresh = await browser.newContext();
    const shared = await fresh.newPage();
    await shared.goto(url.href);
    await shared.locator("[data-color-comparison]").waitFor();
    assert.equal(await shared.locator('[data-seed-hex="0"]').inputValue(), "#FFFF00");
    assert.equal(
      await shared.locator('[data-seed-hex="1"]').inputValue(),
      "#7C3AED",
      "Share restores full palette",
    );
    await shared.evaluate(() => {
      location.hash = "component-stack";
    });
    await shared.locator("#component-stack").waitFor();
    assert.match(await readStandaloneHtml(shared, "stack"), /--ds-color-secondary: #7c3aed;/);
    await fresh.close();
    const remove = page.locator("[data-remove]");
    while ((await remove.count()) > 1) await remove.nth(1).click();
    assert.equal(await remove.first().isDisabled(), true);
    await page.locator("[data-apply-palette]").click();
    const primaryOnlyUrl = new URL(page.url());
    assert.equal(primaryOnlyUrl.searchParams.get("palette"), "ffff00");
    assert.match((await applied()).palette, /--ds-gray-100:/);
    await page.reload();
    assert.equal(await remove.count(), 1, "Reload keeps a one-color draft");
    const singleColorContext = await browser.newContext();
    const singleColorPage = await singleColorContext.newPage();
    await singleColorPage.goto(primaryOnlyUrl.href);
    assert.equal(
      await singleColorPage.locator("[data-remove]").count(),
      1,
      "Shared URL restores a one-color palette",
    );
    await singleColorPage.evaluate(() => {
      location.hash = "component-stack";
    });
    await singleColorPage.locator("#component-stack").waitFor();
    assert.match(
      await readStandaloneHtml(singleColorPage, "stack"),
      /--ds-color-secondary: #ffff00; --ds-color-accent: #ffff00;/,
    );
    await singleColorContext.close();
    await page.goto(base + "?scope=client&brand=%231d4ed8#component-stack");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator(".docs-applied-theme").click();
    await page.waitForFunction(() => document.documentElement.dataset.activePage === "color");
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    assert.equal(await page.locator(".docs-theme-edit").isVisible(), true);
    assert.deepEqual(errors, []);
    console.log(
      "PASS: Single Palette editor, draft isolation, full-theme apply/reset, recommendations, preview tokens, URL/share, separate draft storage, invalid HEX, code export and mobile header.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
