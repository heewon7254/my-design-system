const assert = require("node:assert/strict");
const readStandaloneHtml = require("./read-standalone-html.cjs");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 레이어와 탐색 동작 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "?scope=compare&brand=%2300cddd#component-modal");
    const keys = [
      "modal",
      "bottom-sheet",
      "drawer",
      "dropdown",
      "context-menu",
      "tabs",
      "accordion",
      "breadcrumb",
      "pagination",
    ];
    // 문서 예제 열기
    const open = async (key) => {
      await page.evaluate((k) => (location.hash = "component-" + k), key);
      await page.locator(`#component-${key} [data-layout-preview] .admin-theme`).waitFor();
      return page.locator(`#component-${key} [data-layout-preview] .client-theme`);
    };
    for (const key of keys) {
      await open(key);
      assert.equal(await page.locator(`#component-${key} .docs-block`).count(), 10);
      const invalid = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map((n) => n.id);
        const missing = [
          ...document.querySelectorAll("[aria-controls],[aria-labelledby],[aria-describedby]"),
        ]
          .flatMap((n) =>
            ["aria-controls", "aria-labelledby", "aria-describedby"].flatMap((a) =>
              (n.getAttribute(a) || "").split(/\s+/).filter(Boolean),
            ),
          )
          .filter((id) => !document.getElementById(id));
        return { duplicate: ids.length - new Set(ids).size, missing };
      });
      assert.deepEqual(invalid, { duplicate: 0, missing: [] }, key);
    }
    let host = await open("modal");
    let trigger = host.locator("[data-ui-layer-open]");
    let dialog = host.locator("dialog");
    await trigger.click();
    assert.equal(await dialog.evaluate((d) => d.matches(":modal")), true);
    assert.equal(await dialog.locator("input").evaluate((n) => n === document.activeElement), true);
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      assert.equal(await dialog.evaluate((d) => d.contains(document.activeElement)), true);
    }
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await trigger.evaluate((n) => n === document.activeElement), true);
    await trigger.click();
    await dialog.locator("input").fill("");
    await dialog.locator("[type=submit]").click();
    assert.equal(await dialog.locator("input").getAttribute("aria-invalid"), "true");
    assert.equal(await dialog.isVisible(), true);
    await dialog.locator("input").fill("New project");
    await dialog.locator("[type=submit]").click();
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await dialog.evaluate((d) => d.returnValue), "confirm");
    for (const key of ["bottom-sheet", "drawer"]) {
      host = await open(key);
      await host.locator("[data-ui-layer-open]").click();
      dialog = host.locator("dialog");
      const rect = await dialog.boundingBox();
      if (key === "bottom-sheet") assert.ok(Math.abs(rect.y + rect.height - 1000) < 2);
      else assert.ok(Math.abs(rect.x + rect.width - 1440) < 2);
      await page.mouse.click(5, 5);
      await dialog.waitFor({ state: "hidden" });
    }
    host = await open("dropdown");
    trigger = host.locator("[data-ui-menu-trigger]");
    const menu = host.locator("[data-ui-menu]");
    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(
      await menu
        .locator("[role=menuitem]")
        .first()
        .evaluate((n) => n === document.activeElement),
      true,
    );
    await page.keyboard.press("End");
    assert.equal(
      await menu
        .locator("[data-ui-menu-action=archive]")
        .evaluate((n) => n === document.activeElement),
      true,
    );
    await page.keyboard.press("ArrowUp");
    assert.equal(
      await menu
        .locator("[data-ui-menu-action=rename]")
        .evaluate((n) => n === document.activeElement),
      true,
    );
    await page.keyboard.press("Enter");
    assert.equal(await menu.isVisible(), false);
    assert.ok((await host.locator("[data-ui-result]").textContent()).length > 0);
    await trigger.click();
    await page.keyboard.press("Escape");
    assert.equal(await trigger.evaluate((n) => n === document.activeElement), true);
    await trigger.click();
    await page.mouse.click(5, 5);
    assert.equal(await menu.isVisible(), false);
    await trigger.click();
    await page.keyboard.press("Tab");
    await menu.waitFor({ state: "hidden" });
    const info = page.locator("#component-dropdown [data-layout-variants] .client-theme");
    await info.locator("[data-ui-popover-trigger]").click();
    assert.equal(await info.locator(".ds-content-popover").isVisible(), true);
    await info.locator(".ds-content-popover a").focus();
    await page.keyboard.press("Escape");
    assert.equal(
      await info.locator("[data-ui-popover-trigger]").evaluate((n) => n === document.activeElement),
      true,
    );
    host = await open("context-menu");
    const zone = host.locator("[data-ui-context]");
    await zone.focus();
    await page.keyboard.press("Shift+F10");
    assert.equal(await host.locator("[data-ui-menu]").isVisible(), true);
    await page.keyboard.press("Escape");
    assert.equal(await zone.evaluate((n) => n === document.activeElement), true);
    await zone.click({ button: "right" });
    assert.equal(await host.locator("[data-ui-menu]").isVisible(), true);
    await page.keyboard.press("Escape");
    host = await open("tabs");
    let tabs = host.locator("[role=tab]");
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await tabs.nth(1).getAttribute("aria-selected"), "true");
    assert.equal(await host.locator("[role=tabpanel]:visible").count(), 1);
    await page.keyboard.press("End");
    assert.equal(await tabs.nth(2).getAttribute("aria-selected"), "true");
    const manual = page.locator("#component-tabs [data-core-states] .client-theme");
    tabs = manual.locator("[role=tab]");
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await tabs.first().getAttribute("aria-selected"), "true");
    await page.keyboard.press("Space");
    assert.equal(await tabs.nth(1).getAttribute("aria-selected"), "true");
    const vertical = page.locator("#component-tabs [data-layout-variants] .client-theme");
    await vertical.locator("[role=tab]").first().focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await vertical.locator("[role=tab]").nth(1).getAttribute("aria-selected"), "true");
    host = await open("accordion");
    await host.locator("summary").nth(1).click();
    assert.equal(await host.locator("details[open]").count(), 2);
    const single = page.locator("#component-accordion [data-layout-variants] .client-theme");
    await single.locator("summary").nth(1).click();
    await page.waitForFunction(
      () =>
        document.querySelectorAll(
          "#component-accordion [data-layout-variants] .client-theme details[open]",
        ).length === 1,
    );
    host = await open("breadcrumb");
    assert.equal(await host.locator("[aria-current=page]").count(), 1);
    assert.equal(await host.locator("[aria-current=page]").evaluate((n) => n.tagName), "SPAN");
    host = await open("pagination");
    assert.equal(await host.locator("[data-ui-page-output] li").count(), 5);
    await host.locator("[data-ui-page-buttons] button").last().click();
    assert.match(await host.locator("[data-ui-page-status]").textContent(), /6–10/);
    assert.equal(await host.locator("[aria-current=page]").textContent(), "2");
    assert.equal(
      await host.locator("[aria-current=page]").evaluate((n) => n === document.activeElement),
      true,
    );
    await host.locator("[data-ui-page-size]").selectOption("10");
    assert.match(await host.locator("[data-ui-page-status]").textContent(), /1–10/);
    await host.locator("[data-ui-pager]").evaluate((h) => DSLayers.setItems(h, ["Only item"]));
    assert.equal(await host.locator("[data-ui-page-output] li").count(), 1);
    await host.locator("[data-ui-pager]").evaluate((h) => DSLayers.setItems(h, []));
    assert.match(await host.locator("[data-ui-page-status]").textContent(), /0/);
    assert.equal(await host.locator("[data-ui-page-buttons] button:enabled").count(), 0);
    // 독립 실행 예제에서 같은 컴포넌트가 동작하는지 확인합니다.
    for (const key of ["modal", "dropdown", "tabs", "pagination"]) {
      await open(key);
      const html = await readStandaloneHtml(page, key);
      assert.ok(html.includes("./layers.js"));
      const exported = await browser.newPage();
      await exported.route("**/stage4-preview.html", (route) =>
        route.fulfill({ contentType: "text/html", body: html }),
      );
      await exported.goto(new URL("stage4-preview.html", base).href);
      if (key === "modal") {
        await exported.locator("[data-ui-layer-open]").click();
        assert.equal(await exported.locator("dialog").isVisible(), true);
      }
      if (key === "dropdown") {
        await exported.locator("[data-ui-menu-trigger]").click();
        assert.equal(await exported.locator("[data-ui-menu]").isVisible(), true);
      }
      if (key === "tabs") {
        await exported.locator("[role=tab]").nth(1).click();
        assert.equal(await exported.locator("[role=tabpanel]:visible").count(), 1);
      }
      if (key === "pagination")
        assert.equal(await exported.locator("[data-ui-page-output] li").count(), 5);
      await exported.close();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    for (const mode of ["light", "dark"])
      for (const key of ["modal", "bottom-sheet", "drawer", "dropdown", "tabs", "pagination"]) {
        host = await open(key);
        await host.evaluate((h, mode) => (h.dataset.colorMode = mode), mode);
        if (await host.locator("[data-ui-layer-open]").count()) {
          await host.locator("[data-ui-layer-open]").click();
          dialog = host.locator("dialog");
          const r = await dialog.boundingBox();
          assert.ok(r.x >= 0 && r.x + r.width <= 391 && r.height <= 844, `${key} mobile geometry`);
          await page.keyboard.press("Escape");
        }
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          key + " mobile overflow",
        );
      }
    assert.deepEqual(errors, []);
    console.log(
      "Overlay/navigation: 9 documents, native layers, keyboard navigation, pagination, standalone and mobile checks passed.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
