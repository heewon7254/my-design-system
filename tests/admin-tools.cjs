const readStandaloneHtml = require("./read-standalone-html.cjs");
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 관리자 도구 동작 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "?scope=admin&brand=%2300cddd#component-dashboard");
    // 문서 예제 열기
    const open = async (key) => {
      await page.evaluate((k) => (location.hash = "component-" + k), key);
      const host = page.locator(`#component-${key} [data-layout-preview] .admin-theme`);
      await host.waitFor();
      return host;
    };
    const keys = await page.evaluate(() =>
      window.DS_DOCS.entries.filter((item) => item.catalogue === "admin").map((item) => item.key),
    );
    assert.equal(keys.length, 19);
    for (const key of keys) {
      await open(key);
      assert.equal(await page.locator(`#component-${key} .docs-block`).count(),
        ["metric-card", "chart-card", "tree", "code-viewer"].includes(key) ? 8 : 10, key);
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
        return { duplicates: ids.length - new Set(ids).size, missing };
      });
      assert.deepEqual(invalid, { duplicates: 0, missing: [] }, key);
    }
    let host = await open("table-advanced");
    const table = host.locator("[data-admin-table]");
    const rows = ["Alpha", "Bravo", "Charlie", "Delta", "Echo"].map((name, i) => ({
      id: `t${i}`,
      name,
      owner: i % 2 ? "서연" : "민수",
      status: i % 2 ? "done" : "active",
      date: `2026-10-${10 + i}`,
    }));
    assert.equal(await table.evaluate((h, rows) => DSAdmin.setRows(h, rows), rows), true);
    assert.equal(
      await table.evaluate((h, rows) => DSAdmin.setRows(h, [rows[0], rows[0]]), rows),
      false,
    );
    assert.equal(await table.locator("[data-admin-row]").count(), 3);
    assert.match(await table.locator("[data-admin-table-range]").textContent(), /5개/);
    await table.locator("[data-admin-select]").first().check();
    assert.equal(
      await table.locator("[data-admin-select-page]").evaluate((n) => n.indeterminate),
      true,
    );
    await table.locator("[data-admin-select-page]").check();
    assert.match(await table.locator("[data-admin-selection-count]").textContent(), /3개/);
    await table.locator('[data-admin-page="1"]').click();
    await table.locator("[data-admin-select]").first().check();
    assert.match(await table.locator("[data-admin-selection-count]").textContent(), /4개/);
    await table.locator("[name=query]").fill("Bravo");
    await table.locator("[data-admin-filter] [type=submit]").click();
    assert.equal(await table.locator("[data-admin-row]").count(), 1);
    assert.match(await table.locator("[data-admin-selection-count]").textContent(), /0개/);
    await table.locator("[data-admin-filter] [type=reset]").click();
    await page.waitForFunction(
      () =>
        document.querySelector("#component-table-advanced [data-layout-preview] [data-admin-rows]")
          .children.length === 3,
    );
    await table.locator("[data-admin-sort=name]").click();
    assert.equal(
      await table.locator("[data-admin-row]").first().locator("strong").textContent(),
      "Echo",
    );
    assert.equal(await table.locator("th[aria-sort]").getAttribute("aria-sort"), "descending");
    await table.locator("[data-admin-page-size]").selectOption("5");
    assert.equal(await table.locator("[data-admin-row]").count(), 5);
    await table.locator("[data-admin-edit]").first().click();
    assert.equal(await table.locator("[data-admin-sort=name]").isDisabled(), true);
    assert.equal(await table.locator("[data-admin-filter] [type=submit]").isDisabled(), true);
    let edit = table.locator("[data-admin-inline-form]");
    await edit.locator("input").fill("");
    await edit.locator("[type=submit]").click();
    assert.equal(await edit.locator("[aria-invalid=true]").count(), 1);
    await edit.locator("input").fill("Zulu");
    await edit.locator("[type=submit]").click();
    assert.equal(await table.locator("[data-admin-inline-form]").count(), 0);
    assert.equal(
      await table.locator("[data-admin-row]").first().locator("strong").textContent(),
      "Zulu",
    );
    assert.equal(
      await table
        .locator("[data-admin-edit]")
        .first()
        .evaluate((n) => n === document.activeElement),
      true,
    );
    assert.equal(await table.locator("[data-admin-sort=name]").isDisabled(), false);
    await table.locator("[data-admin-edit]").first().click();
    await table.locator("[data-admin-inline-form] input").fill("Discard");
    await page.keyboard.press("Escape");
    assert.equal(
      await table.locator("[data-admin-row]").first().locator("strong").textContent(),
      "Zulu",
    );
    await table.locator("[data-admin-columns],.ds-admin-columns summary").first().click();
    await table.locator("[data-admin-column=owner]").uncheck();
    assert.equal(await table.locator("thead [data-admin-col=owner]").isVisible(), false);
    assert.equal(await table.locator("tbody [data-admin-col=owner]:visible").count(), 0);
    await table.locator("[data-admin-column=owner]").check();
    await table.locator("[data-admin-select]").first().check();
    await table.locator("[data-admin-archive]").click();
    assert.match(await table.locator("[data-admin-row]").first().textContent(), /보관됨/);
    await table.locator("[data-admin-undo]").click();
    assert.match(await table.locator("[data-admin-row]").first().textContent(), /진행 중/);
    await table.locator("[name=status]").selectOption("active");
    await table.locator("[data-admin-filter] [type=submit]").click();
    assert.equal(await table.locator("[data-admin-row]").count(), 3);
    await table.locator("[name=viewName]").fill("진행 보기");
    await table.locator("[data-admin-save-view] [type=submit]").click();
    await table.locator("[name=status]").selectOption("done");
    await table.locator("[data-admin-filter] [type=submit]").click();
    assert.equal(await table.locator("[data-admin-row]").count(), 2);
    await table.locator("[data-admin-saved-views]").selectOption("진행 보기");
    assert.equal(await table.locator("[data-admin-row]").count(), 3);
    assert.equal(await table.locator("[name=status]").inputValue(), "active");
    await table.locator("[data-admin-delete-view]").click();
    assert.equal(await table.locator("[data-admin-saved-views] option").count(), 1);
    await table.locator("[name=query]").fill("no-matches");
    await table.locator("[data-admin-filter] [type=submit]").click();
    assert.equal(await table.locator("[data-admin-row]").count(), 0);
    assert.equal(await table.locator("[data-admin-select-page]").isDisabled(), true);
    assert.match(await table.locator("[data-admin-table-range]").textContent(), /0개/);
    host = await open("chart-card");
    await host.locator("[data-admin-chart-period]").selectOption("3");
    assert.equal(await host.locator("[data-admin-bar-column],.ds-admin-bar-column").count(), 3);
    assert.equal(await host.locator("[data-admin-chart-data] tr").count(), 3);
    assert.match(await host.locator("[data-admin-chart-summary]").textContent(), /73개/);
    host = await open("sidebar");
    await host.locator("[data-admin-nav-toggle]").click();
    assert.equal(await host.locator("nav").isVisible(), false);
    assert.equal(
      await host.locator("[data-admin-nav-toggle]").getAttribute("aria-expanded"),
      "false",
    );
    await host.locator("[data-admin-nav-toggle]").click();
    assert.equal(await host.locator("nav").isVisible(), true);
    host = await open("permissions");
    assert.equal(
      await host.locator('[data-admin-permission-all="1"]').evaluate((n) => n.indeterminate),
      true,
    );
    await host.locator('[data-admin-permission-all="1"]').check();
    assert.equal(await host.locator('[data-admin-permission="1"]:checked').count(), 4);
    assert.equal(await host.locator('[data-admin-permission="0"]:disabled').count(), 4);
    host = await open("transfer");
    await host.locator("[data-admin-transfer-from] input").nth(1).check();
    await host.locator("[data-admin-transfer-move=add]").click();
    assert.equal(await host.locator("[data-admin-transfer-to] input").count(), 1);
    assert.equal(await host.locator("[data-admin-assigned-count]").textContent(), "1");
    await host.locator("[data-admin-transfer-to] input").check();
    await host.locator("[data-admin-transfer-move=remove]").click();
    assert.equal(await host.locator("[data-admin-transfer-to] input").count(), 0);
    host = await open("sortable");
    const original = await host.locator("li strong").allTextContents();
    await host.locator("li").nth(1).locator('[data-admin-move="-1"]').click();
    assert.equal(await host.locator("li strong").first().textContent(), original[1]);
    assert.equal(
      await host
        .locator("li")
        .first()
        .locator('[data-admin-move="1"]')
        .evaluate((n) => n === document.activeElement),
      true,
    );
    host = await open("edit-layout");
    await host.locator("[type=submit]").click();
    assert.equal(await host.locator("[aria-invalid=true]").count(), 2);
    await host.locator("[name=project]").fill("<b>Safe</b>");
    await host.locator("[name=owner]").fill("민수");
    await host.locator("[type=submit]").click();
    assert.match(await host.locator("[data-admin-editor-preview]").textContent(), /<b>Safe<\/b>/);
    assert.equal(await host.locator("[data-admin-editor-preview] b").count(), 0);
    host = await open("tree");
    await host.locator("[data-admin-tree-item]").first().click();
    assert.equal(await host.locator("[data-admin-tree-item][aria-pressed=true]").count(), 1);
    host = await open("code-viewer");
    assert.equal(JSON.parse(await host.locator("code").textContent()).name, "디자인 시스템");
    await host.locator("[data-admin-json-format]").click();
    assert.equal((await host.locator("code").textContent()).includes("\n"), false);
    await page.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          /* 테스트용 클립보드 기록 */ writeText: async (text) => (window.copiedAdmin = text),
        },
      }),
    );
    await host.locator("[data-admin-json-copy]").click();
    assert.equal(JSON.parse(await page.evaluate(() => window.copiedAdmin)).id, "project-128");
    host = await open("command");
    const trigger = host.locator("[data-ui-layer-open]");
    await trigger.focus();
    await page.keyboard.press("Control+k");
    assert.equal(await host.locator("dialog").isVisible(), true);
    await host.locator("[data-admin-command-query]").fill("권한");
    assert.equal(await host.locator("[data-admin-command-link]:visible").count(), 1);
    await page.keyboard.press("ArrowDown");
    assert.equal(
      await host
        .locator("[data-admin-command-link]:visible")
        .evaluate((n) => n === document.activeElement),
      true,
    );
    await page.keyboard.press("Escape");
    assert.equal(await trigger.evaluate((n) => n === document.activeElement), true);
    host = await open("notification");
    await host.locator("[data-admin-read]").first().click();
    assert.equal(await host.locator("[data-admin-unread-count]").textContent(), "2");
    await host.locator("[data-admin-read-all]").click();
    assert.equal(await host.locator("[data-admin-unread-count]").textContent(), "0");
    assert.equal(await host.locator("[data-admin-read-all]").isDisabled(), true);
    await host.locator("[data-ui-menu-trigger]").click();
    assert.equal(await host.locator("[data-ui-menu]").isVisible(), true);
    await page.keyboard.press("Escape");
    for (const key of ["table-advanced", "command", "permissions", "edit-layout"]) {
      await open(key);
      const html = await readStandaloneHtml(page, key);
      assert.ok(html.includes("./admin.js"));
      assert.ok(html.includes('<main class="admin-theme">'));
      const exported = await browser.newPage();
      await exported.route("**/admin-preview.html", (route) =>
        route.fulfill({ contentType: "text/html", body: html }),
      );
      await exported.goto(new URL("admin-preview.html", base).href);
      if (key === "table-advanced") {
        assert.equal(await exported.locator("[data-admin-row]").count(), 3);
        await exported.locator("[data-admin-edit]").first().click();
        await exported.locator("[data-admin-inline-form] input").fill("Standalone");
        await exported.locator("[data-admin-inline-form] [type=submit]").click();
        assert.match(await exported.locator("[data-admin-status]").textContent(), /저장/);
      }
      if (key === "command") {
        await exported.locator("[data-ui-layer-open]").click();
        assert.equal(await exported.locator("dialog").isVisible(), true);
      }
      if (key === "permissions")
        assert.equal(
          await exported
            .locator('[data-admin-permission-all="1"]')
            .evaluate((n) => n.indeterminate),
          true,
        );
      if (key === "edit-layout") {
        await exported.locator("[type=submit]").click();
        assert.equal(await exported.locator("[aria-invalid=true]").count(), 2);
      }
      await exported.close();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    for (const mode of ["light", "dark"])
      for (const key of keys) {
        host = await open(key);
        await host.evaluate((h, m) => (h.closest("[data-color-mode]").dataset.colorMode = m), mode);
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          key + " mobile overflow",
        );
      }
    await page.goto(base + "?scope=compare#component-dashboard");
    assert.equal(
      await page.locator("#component-dashboard [data-layout-preview] .client-theme").count(),
      0,
    );
    assert.equal(
      await page
        .locator("#component-dashboard [data-layout-preview] .docs-preview-unavailable")
        .count(),
      1,
    );
    await page.goto(base + "?scope=client#component-dashboard");
    assert.equal(await page.locator("#component-dashboard [data-scope-notice]").isVisible(), true);
    assert.equal(await page.locator("#component-dashboard [data-scope-notice] ~ *").count(), 0);
    await page.locator('#component-dashboard [data-docs-scope="admin"]').click();
    assert.ok((await readStandaloneHtml(page, "dashboard")).includes('<main class="admin-theme">'));
    assert.deepEqual(errors, []);
    console.log(
      "PASS: 19 Admin pages; table filter/sort/page/selection/edit/columns/undo/saved views, chart data, shell, permissions, transfer, reorder, safe forms/JSON, commands, notifications, standalone exports, mobile and scope boundaries.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
