const assert = require("node:assert/strict");
const readStandaloneHtml = require("./read-standalone-html.cjs");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 공용 입력과 폼 검증 동작 확인
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "?scope=compare#component-button");
    const core = ["button", "link", "form-layout", "input", "textarea", "select", "selection", "switch"];
    // 문서 예제 열기
    async function open(key) {
      await page.evaluate((key) => {
        location.hash = "component-" + key;
      }, key);
      await page.locator(`#component-${key} [data-layout-preview] .admin-theme`).waitFor();
    }
    for (const key of core) {
      await open(key);
      assert.equal(
        await page.locator(`#component-${key} .docs-block`).count(),
        ["button", "link", "switch"].includes(key) ? 4 : 8,
      );
      const stateExample =
        key === "button"
          ? '[data-layout-preview] [data-demo-state="focus"]'
          : "[data-core-states] .docs-preview-content";
      assert.equal(await page.locator(`#component-${key} ${stateExample}`).count(), 2);
      assert.doesNotMatch(
        await page.locator(`#component-${key}`).textContent(),
        /준비 중인 컴포넌트/,
      );
      assert.equal(
        await page.locator(`.sidebar [href="#component-${key}"] .docs-planned`).count(),
        0,
      );
      assert.equal(
        await page.evaluate(() => {
          const ids = [...document.querySelectorAll("[id]")].map((n) => n.id);
          return ids.length - new Set(ids).size;
        }),
        0,
        "Unique IDs after preview creation",
      );
    }
    await open("button");
    assert.equal(
      await page.locator("#component-button .docs-block").last().locator("a").count(),
      0,
    );
    const actionTokens = page
      .locator("#component-button [data-token-usage] tr")
      .filter({ hasText: "--ds-color-action" });
    const actionSwatch = actionTokens.locator(".docs-token-swatch").first();
    const liveButton = page.locator(
      "#component-button [data-layout-preview] .client-theme [data-ds-demo-loading]",
    );
    assert.equal(
      await actionSwatch.evaluate((node) => getComputedStyle(node).backgroundColor),
      await liveButton.evaluate((node) => getComputedStyle(node).backgroundColor),
    );
    const variants = page.locator("#component-button [data-layout-variants] .docs-preview-content");
    const heights = await variants.evaluateAll((nodes) =>
      nodes.map((node) =>
        [...node.querySelectorAll(".ds-stack > .ds-stack > .ds-cluster")].map((row) =>
          [...row.querySelectorAll(".ds-button")].map(
            (button) => button.getBoundingClientRect().height,
          ),
        ),
      ),
    );
    assert.deepEqual(heights, [
      [
        [36, 36, 36, 36],
        [44, 44, 44, 44],
        [52, 52, 52, 52],
      ],
      [
        [28, 28, 28, 28],
        [36, 36, 36, 36],
        [44, 44, 44, 44],
      ],
    ]);
    assert.equal(await variants.first().locator(".ds-button > .ds-button__icon + span").count(), 3);
    assert.equal(await variants.first().locator(".ds-button > span + .ds-button__icon").count(), 3);
    assert.equal(
      await variants.first().locator('.ds-button--icon[aria-label="항목 추가"]').count(),
      3,
    );
    const save = page.locator(
      "#component-button [data-layout-preview] .client-theme [data-ds-demo-loading]",
    );
    await save.click();
    assert.equal(await save.getAttribute("aria-busy"), "true");
    assert.equal(await save.getAttribute("aria-disabled"), "true");
    await save.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(
      () =>
        !document
          .querySelector(
            "#component-button [data-layout-preview] .client-theme [data-ds-demo-loading]",
          )
          .hasAttribute("aria-busy"),
    );
    assert.equal(await save.getAttribute("aria-disabled"), null);
    await open("form-layout");
    const form = page.locator("#component-form-layout [data-layout-preview] .client-theme form");
    await form.locator("[type=submit]").click();
    assert.equal(await form.locator("[aria-invalid=true]").count(), 2);
    assert.equal(
      await form.getByRole("textbox", { name: "이름", exact: true }).count(),
      1,
      "Errors do not become part of the field name",
    );
    assert.equal(await form.locator("[data-ds-error-summary]").count(), 0);
    assert.equal(
      await page
        .locator("#component-form-layout [data-layout-preview] .admin-theme [aria-invalid=true]")
        .count(),
      0,
    );
    assert.equal(
      await form.locator("[name=name]").evaluate((n) => n === document.activeElement),
      true,
    );
    assert.equal(
      await page.evaluate(() => document.documentElement.dataset.activePage),
      "component-form-layout",
    );
    await form.locator("[name=name]").fill("홍길동");
    await form.locator("[name=email]").fill("name@example.com");
    await page.evaluate(() => {
      window.validEvents = 0;
      document.addEventListener("ds:form-valid", () => window.validEvents++);
    });
    await form.locator("[type=submit]").click();
    assert.equal(await page.evaluate(() => window.validEvents), 1);
    assert.match(await form.locator("[data-ds-form-result]").textContent(), /유효합니다/);
    await form.locator("[type=reset]").click();
    await page.waitForFunction(
      () =>
        !document
          .querySelector("#component-form-layout [data-layout-preview] .client-theme form")
          .hasAttribute("data-ds-validated"),
    );
    assert.equal(await form.locator("[name=name]").inputValue(), "");
    await open("search");
    const search = page.locator("#component-search [data-layout-preview]");
    const basic = search.locator(".ds-search-form--keyword");
    await basic.getByRole("searchbox").fill("예약");
    await basic.getByRole("searchbox").press("Enter");
    assert.match(await search.locator(".client-theme [role=status]").first().textContent(), /총 2건/);
    const combined = search.locator(".client-theme .ds-search-form--combined");
    await combined.locator("select").selectOption("owner");
    await combined.getByRole("searchbox").fill("예약");
    await combined.getByRole("button").click();
    assert.match(await search.locator(".client-theme [role=status]").last().textContent(), /총 0건/);
    assert.equal(await search.locator(".client-theme [data-search-empty]:visible").count(), 1);
    const panel = search.locator(".ds-search-form--panel");
    await panel.locator("[name=team]").selectOption("운영");
    await panel.locator("[name=status]").selectOption("완료");
    await panel.getByRole("button", { name: "검색" }).click();
    const summary = search.locator(".admin-theme [role=status]").last();
    const resultTitles = panel.locator("..").locator("[data-project]:visible td:first-child");
    assert.equal(await summary.textContent(), "총 1건");
    assert.deepEqual(await resultTitles.allTextContents(), ["예약 안내"]);
    const chips = panel.locator("..").locator("[data-chip-list] button");
    assert.equal(await chips.count(), 2);
    await panel.locator("[name=keyword]").fill("미적용");
    await chips.filter({ hasText: "완료" }).click();
    assert.equal(await chips.count(), 1);
    assert.equal(await summary.textContent(), "총 2건");
    await panel.locator("..").locator("[data-chip-clear]").click();
    assert.equal(await chips.count(), 0);
    assert.match(await summary.textContent(), /총 4건/);
    await panel.locator("[name=start]").fill("2026-05-01");
    await panel.locator("[name=priority]").selectOption("보통");
    const toggleFilters = panel.locator("[data-search-toggle]");
    await toggleFilters.click();
    assert.equal(await toggleFilters.getAttribute("aria-expanded"), "false");
    assert.equal(await panel.locator(".ds-search-filters").isVisible(), false);
    assert.match(await toggleFilters.textContent(), /필터 열기 \(2\)/);
    await panel.getByRole("button", { name: "검색" }).click();
    assert.equal(await summary.textContent(), "총 1건");
    assert.deepEqual(await resultTitles.allTextContents(), ["디자인 시스템"]);
    await panel.getByRole("button", { name: "초기화" }).click();
    assert.doesNotMatch(await toggleFilters.textContent(), /\(2\)/);
    await toggleFilters.click();
    assert.equal(await panel.locator("[name=start]").inputValue(), "");
    await panel.locator("[name=start]").fill("2026-05-01");
    await panel.locator("[name=end]").fill("2026-04-01");
    await panel.getByRole("button", { name: "검색" }).click();
    assert.match(await panel.getByRole("alert").textContent(), /종료일/);
    await panel.getByRole("button", { name: "초기화" }).click();
    await page.locator("[data-docs-device]").selectOption("mobile");
    assert.equal(await search.locator("form").evaluateAll((forms) =>
      forms.every((form) => form.scrollWidth <= form.clientWidth)), true);
    await page.locator("[data-docs-device]").selectOption("desktop");
    await open("input");
    assert.equal(await page.locator("#component-input [type=search]").count(), 0);
    for (const [scope, heights] of [["client", [36, 44, 52]], ["admin", [28, 36, 44]]]) {
      const sizes = page.locator(`#component-input [data-layout-variants] .${scope}-theme .ds-input`);
      assert.deepEqual(await sizes.evaluateAll((fields) => fields.map((field) => field.offsetHeight)), heights);
    }
    const inputForm = page.locator("#component-input [data-layout-preview] .client-theme form");
    const email = inputForm.locator("[name=email]");
    const helper = await email.getAttribute("aria-describedby");
    await inputForm.locator("[type=submit]").click();
    assert.ok((await email.getAttribute("aria-describedby")).includes(helper));
    const message = inputForm.locator(".ds-help--error");
    assert.doesNotMatch(await message.textContent(), /×/);
    const errorBorder = await email.evaluate((n) => getComputedStyle(n).borderColor);
    await email.hover();
    assert.equal(await email.evaluate((n) => getComputedStyle(n).borderColor), errorBorder);
    assert.equal(
      await page.locator("#component-input [data-core-states] .client-theme .ds-help--error").textContent(),
      "이메일 형식을 확인하세요.",
    );
    await email.fill("valid@example.com");
    assert.equal(await email.getAttribute("aria-describedby"), helper);
    assert.equal(await email.getAttribute("aria-invalid"), null);
    await open("textarea");
    const text = page.locator("#component-textarea [data-layout-preview] .client-theme textarea");
    await text.fill("한글 입력");
    assert.equal(
      await page
        .locator("#component-textarea [data-layout-preview] .client-theme [data-ds-count]")
        .textContent(),
      "5 / 200자",
    );
    await text.fill("x".repeat(210));
    assert.equal((await text.inputValue()).length, 200);
    await open("select");
    const selectForm = page.locator("#component-select [data-layout-preview] .client-theme form");
    await selectForm.locator("[type=submit]").click();
    assert.equal(await selectForm.locator("select").getAttribute("aria-invalid"), "true");
    await selectForm.locator("select").selectOption("design");
    await selectForm.locator("select").focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await selectForm.locator("select").inputValue(), "development");
    assert.equal(await selectForm.locator("select").getAttribute("aria-invalid"), null);
    await open("selection");
    const client = page.locator("#component-selection [data-layout-preview] .client-theme");
    const admin = page.locator("#component-selection [data-layout-preview] .admin-theme");
    await client.locator("input[type=radio]").last().check();
    assert.equal(await admin.locator("input[type=radio]").first().isChecked(), true);
    assert.notEqual(
      await client.locator("input[type=radio]").first().getAttribute("name"),
      await admin.locator("input[type=radio]").first().getAttribute("name"),
    );
    const partial = page.locator(
      "#component-selection [data-layout-variants] .client-theme [data-ds-indeterminate]",
    );
    assert.equal(await partial.evaluate((n) => n.indeterminate), true);
    await partial.click();
    assert.equal(await partial.evaluate((n) => n.indeterminate), false);
    await page.evaluate(() => window.DSForms.init(document.querySelector("#component-selection")));
    assert.equal(
      await partial.evaluate((n) => n.indeterminate),
      false,
      "Repeated init preserves user selection",
    );
    await open("switch");
    const switches = page.locator("#component-switch [data-layout-preview]");
    const toggle = switches.locator(".client-theme").getByRole("switch", { name: "푸시 알림" });
    await toggle.press("Space");
    assert.equal(await toggle.isChecked(), true);
    assert.equal(await switches.locator(".admin-theme [name=push]").isChecked(), false);
    await switches.locator(".client-theme").getByText("푸시 알림").click();
    assert.equal(await toggle.isChecked(), false);
    assert.equal(await page.locator("#component-switch [data-core-states] [role=switch]:disabled").count(), 4);
    await open("form-layout");
    await page.locator("[data-docs-device]").selectOption("mobile");
    assert.equal(
      await page
        .locator("#component-form-layout [data-layout-preview] .client-theme .ds-form-grid")
        .evaluate((n) => getComputedStyle(n).gridTemplateColumns.split(" ").length),
      1,
    );
    await page.locator("[data-docs-mode]").selectOption("dark");
    assert.equal(
      await page
        .locator("#component-form-layout [data-layout-preview] [data-color-mode=dark]")
        .count(),
      2,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    // 내보낸 기본 폼이 독립 페이지에서 동작하는지 확인합니다.
    const code = await readStandaloneHtml(page, "form-layout");
    assert.match(code, /forms\.js/);
    assert.doesNotMatch(code, /\{\{id\}\}/);
    const standalone = new URL("core-form-preview.html", base).href;
    await page.route(standalone, (route) =>
      route.fulfill({ contentType: "text/html", body: code }),
    );
    await page.goto(standalone);
    await page.locator("[type=submit]").click();
    assert.equal(await page.locator("[aria-invalid=true]").count(), 2);
    assert.equal(await page.locator("[data-ds-error-summary]").count(), 0);
    assert.equal(
      await page.locator("[name=name]").evaluate((n) => n === document.activeElement),
      true,
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS: 9 core pages, search filters and reset, sizes, state galleries, loading lock, validation/focus/reset, help references, counter, native Select/Switch, isolated Radio groups, mobile/Dark and exported form.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
