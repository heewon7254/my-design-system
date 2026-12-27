/* 로컬 서버에서 실행합니다. 기존 Playwright 설치는 PLAYWRIGHT_MODULE로 지정합니다. */
const assert = require("node:assert/strict");
const readStandaloneHtml = require("./read-standalone-html.cjs");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 문서 탐색과 내보내기 기본 동작 확인
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base + "?scope=compare#component-stack");
    await page.locator("#component-stack [data-layout-preview]").waitFor();
    assert.equal(await page.locator("[data-docs-brand-label]").textContent(), "#092357");
    await page.goto(base + "?scope=compare&brand=%236750a4&palette=6750a4,d8a71d,10b981#component-stack");
    const panel = "#component-stack [data-layout-preview]";
    await page
      .locator(panel + " .docs-preview-content")
      .last()
      .waitFor();
    assert.equal(await page.locator("[data-docs-brand-label]").textContent(), "#092357");
    const scales = await page.locator(panel + " .docs-preview-content").evaluateAll((nodes) =>
      nodes.map((node) => ({
        font: getComputedStyle(node).fontSize,
        gap: getComputedStyle(node.querySelector(".ds-stack")).gap,
        html: node.innerHTML,
      })),
    );
    assert.deepEqual(
      scales.map((x) => [x.font, x.gap]),
      [
        ["16px", "16px"],
        ["14px", "8px"],
      ],
    );
    assert.equal(scales[0].html, scales[1].html, "Compare must use the same markup");
    const stackGaps = await page
      .locator(panel + " .docs-preview-content")
      .evaluateAll((nodes) =>
        nodes.map((node) =>
          Array.from(node.querySelectorAll(".ds-stack"), (stack) => getComputedStyle(stack).gap),
        ),
      );
    assert.deepEqual(stackGaps, [
      ["16px", "8px", "32px"],
      ["8px", "4px", "16px"],
    ]);
    // 미리보기의 계산된 색상 조회
    const readColors = () =>
      page
        .locator(panel + " .docs-preview-content")
        .first()
        .evaluate((node) => {
          const style = getComputedStyle(node);
          return {
            text: style.color,
            semantic: style.getPropertyValue("--ds-status-danger"),
            primary: style.getPropertyValue("--ds-color-primary"),
          };
        });
    const neutralBefore = await page
      .locator(".sidebar")
      .evaluate((node) => getComputedStyle(node).fontSize);
    const before = await readColors();
    assert.equal(await page.locator('.docs-toolbar input[type="color"]').count(), 0);
    await page.locator(".docs-applied-theme").click();
    await page.locator('[data-seed-hex="0"]').fill("#ffff00");
    await page.locator('[data-seed-hex="0"]').press("Tab");
    assert.equal(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--ds-color-primary").trim(),
      ),
      before.primary.trim(),
      "Draft cannot change applied theme",
    );
    await page.locator("[data-apply-palette]").click();
    await page.evaluate(() => {
      location.hash = "component-stack";
    });
    await page
      .locator(panel + " .docs-preview-content")
      .last()
      .waitFor();
    const after = await readColors();
    assert.equal(before.semantic, after.semantic, "Brand cannot alter semantic colors");
    assert.notEqual(before.primary, after.primary);
    assert.equal(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--ds-on-primary").trim(),
      ),
      "#000000",
    );
    assert.ok(new URL(page.url()).searchParams.has("brand"));
    await page.locator("[data-docs-mode]").selectOption("dark");
    const dark = await readColors();
    assert.notEqual(after.text, dark.text);
    assert.equal(after.primary, dark.primary, "Mode cannot alter brand");
    assert.equal(
      await page.locator(".sidebar").evaluate((node) => getComputedStyle(node).fontSize),
      neutralBefore,
    );
    await page.locator("[data-docs-device]").selectOption("mobile");
    assert.equal(
      await page
        .locator(panel + " .docs-preview-canvas")
        .first()
        .evaluate((node) => node.getBoundingClientRect().width),
      375,
    );
    await page.reload();
    await page
      .locator(panel + " .docs-preview-content")
      .last()
      .waitFor();
    assert.equal(await page.locator("[data-docs-mode]").inputValue(), "dark");
    assert.equal(await page.locator("[data-docs-device]").inputValue(), "mobile");
    await page.goto(base + "#component-stack");
    await page
      .locator(panel + " .docs-preview-content")
      .last()
      .waitFor();
    assert.equal(
      await page.locator('.docs-toolbar [data-docs-scope="compare"]').getAttribute("aria-pressed"),
      "true",
      "Restore scope without query",
    );
    assert.equal(await page.locator("[data-docs-mode]").inputValue(), "dark", "Restore saved mode");
    assert.equal(
      await page.locator("[data-docs-brand-label]").textContent(),
      "#FFFF00",
      "Restore saved brand",
    );
    assert.match(await readStandaloneHtml(page, "stack"), /--ds-color-primary: #ffff00;/);
    await page.evaluate(() => document.querySelector(".skip-link").click());
    assert.equal(
      await page.evaluate(() => document.documentElement.dataset.activePage),
      "component-stack",
      "Skip link preserves active page",
    );
    await page.locator('.docs-toolbar [data-docs-scope="client"]').click();
    await page.evaluate(() => {
      location.hash = "component-split-layout";
    });
    const layoutCode = page.locator("#component-split-layout [data-code-language=React]:visible");
    const jsx = await layoutCode.locator("code").textContent();
    assert.match(jsx, /<SplitLayout ratio=\{40\}>/);
    assert.match(jsx, /<SplitLayout ratio=\{60\}>/);
    await layoutCode.locator("[data-docs-copy]").click();
    const copiedJsx = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(copiedJsx.replaceAll("\r\n", "\n"), jsx);
    await page.evaluate(() => {
      location.hash = "component-split-pane";
    });
    await page.locator("#component-split-pane [data-scope-notice]").waitFor();
    assert.equal(
      await page.locator("#component-split-pane [data-layout-preview]").isVisible(),
      false,
    );
    await page.locator('#component-split-pane [data-docs-scope="admin"]').click();
    const panes = page.locator("#component-split-pane .ds-split-pane");
    await panes.locator("[data-panel]").first().waitFor();
    await page.locator('.ds-split-pane[data-stacked="true"]').waitFor();
    assert.ok(
      await panes.evaluate((node) => {
        const [first, last] = node.querySelectorAll("[data-panel]");
        return last.offsetTop >= first.offsetTop + first.offsetHeight;
      }),
    );
    await page.locator("[data-docs-device]").selectOption("desktop");
    const separator = panes.getByRole("separator", { name: "목록 너비" });
    await separator.waitFor();
    await page.waitForFunction(
      () =>
        document.querySelector(".ds-split-pane__handle")?.getAttribute("aria-valuenow") === "40",
    );
    const firstPane = panes.locator("[data-panel]").first();
    const width = async () => firstPane.evaluate((el) => el.offsetWidth);
    const initial = await width();
    await separator.press("ArrowRight");
    assert.ok((await width()) > initial);
    async function drag(distance) {
      const box = await separator.boundingBox();
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + distance, y, { steps: 8 });
      await page.mouse.up();
      return Number(await separator.getAttribute("aria-valuenow"));
    }
    assert.equal(await drag(400), 65);
    assert.equal(await drag(-600), 25);
    const standaloneSplit = await readStandaloneHtml(page, "split-pane");
    const exportedSplit = await browser.newPage();
    await exportedSplit.route("**/split-test.html", (route) =>
      route.fulfill({ contentType: "text/html", body: standaloneSplit }),
    );
    await exportedSplit.goto(new URL("split-test.html", base).href);
    const handle = exportedSplit.getByRole("separator");
    await handle.press("ArrowRight", { timeout: 6000 });
    assert.ok(Number(await handle.getAttribute("aria-valuenow")) > 40);
    await exportedSplit.close();
    const reactTab = page.locator("#component-split-pane [data-code-tab]").first();
    assert.equal(await reactTab.textContent(), "React");
    assert.equal(await reactTab.getAttribute("aria-selected"), "true");
    await reactTab.focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(
      await page
        .locator('#component-split-pane [data-code-tab][aria-selected="true"]')
        .textContent(),
      "HTML",
    );
    await page
      .locator("#component-split-pane .docs-code-panel:not([hidden]) [data-docs-copy]")
      .click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(
      copied.replaceAll("\r\n", "\n"),
      await page.locator("#component-split-pane [data-code-language=HTML] code").textContent(),
    );
    assert.match(copied, /data-ds-split-pane/);
    assert.match(
      copied.replaceAll("\r\n", "\n"),
      /\n  <div class="ds-card">목록<\/div>\n  <div class="ds-card">상세 내용<\/div>/,
    );
    assert.match(
      await page.locator("#component-split-pane [data-code-language=React] code").textContent(),
      /<SplitPane defaultSize=/,
    );
    assert.doesNotMatch(copied, /<!doctype|<html/i);
    await page.locator("[data-docs-search]").fill("Toast");
    assert.equal(await page.locator("[data-catalogue-entry]:visible").count(), 1);
    assert.match(await page.locator("[data-catalogue-entry]:visible").textContent(), /공통/);
    await page.locator("[data-docs-search]").fill("nothing-matches-this");
    assert.match(await page.locator("[data-search-result]").textContent(), /0개/);
    await page.locator("[data-docs-search]").fill("");
    for (const hash of [
      "component-container",
      "component-grid",
      "component-stack",
      "component-cluster",
      "component-section",
      "component-divider",
      "component-split-layout",
      "font-size",
      "semantic",
      "font-weight",
      "code",
      "color-selection",
      "status-colors",
      "spacing",
      "elevation",
      "border",
      "layout",
      "iconography",
      "motion",
      "z-index",
      "focus-ring",
      "disabled-rules",
      "theme-bridge",
    ]) {
      await page.evaluate((hash) => {
        location.hash = hash;
      }, hash);
      await page.waitForFunction((hash) => document.getElementById(hash)?.checkVisibility(), hash);
      if (hash.startsWith("component-")) {
        const layout = page.locator("#" + hash);
        assert.equal(await layout.locator(".docs-block").count(), 4);
        assert.ok((await layout.locator(".docs-layout-row").count()) >= 2);
        if (hash === "component-container") {
          const cells = await layout
            .locator(".docs-layout-cell")
            .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).borderRadius));
          assert.ok(cells.every((radius) => radius === "0px"));
        }
      }
    }
    await page.evaluate(() => {
      location.hash = "component-hero";
    });
    await page.locator("#component-hero").waitFor();
    assert.match(
      await page.locator("#component-hero [data-scope-notice]").textContent(),
      /Client 전용/,
    );
    assert.equal(
      await page.locator("#component-hero .docs-empty").count(),
      0,
      "Hero is implemented",
    );
    await page.locator('#component-hero [data-docs-scope="client"]').click();
    await page.evaluate(() => {
      location.hash = "component-auth";
    });
    await page.locator("#component-auth").waitFor();
    assert.match(await page.locator("#component-auth").textContent(), /준비 중/);
    await page.goto(base + "?scope=compare#component-grid");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#component-grid [data-layout-preview]").waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
      "Mobile page cannot overflow horizontally",
    );
    await page.locator(".menu-button").click();
    assert.equal(await page.locator(".menu-button").getAttribute("aria-expanded"), "true");
    await page.locator('.sidebar [href="#component-stack"]').click();
    assert.equal(await page.locator(".menu-button").getAttribute("aria-expanded"), "false");
    const problems = await page.evaluate(() => {
      const ids = Array.from(document.querySelectorAll("[id]"), (node) => node.id);
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      const missing = Array.from(document.querySelectorAll('.sidebar a[href^="#"]'))
        .filter((a) => !document.getElementById(a.hash.slice(1)))
        .map((a) => a.hash);
      return { duplicates, missing };
    });
    assert.deepEqual(problems, { duplicates: [], missing: [] });
    // 내보낸 코드를 독립 제품 페이지에서 확인합니다.
    await page.goto(base + "?scope=client&brand=%23ffff00#component-stack");
    const exported = await readStandaloneHtml(page, "stack");
    const standalone = new URL("stage1-preview.html", base).href;
    await page.route(standalone, (route) =>
      route.fulfill({ contentType: "text/html", body: exported }),
    );
    await page.goto(standalone);
    assert.deepEqual(
      await page
        .locator("main .ds-stack")
        .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).gap)),
      ["16px", "8px", "32px"],
    );
    assert.equal(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--ds-on-primary").trim(),
      ),
      "#000000",
    );
    await page.evaluate(() =>
      document.documentElement.style.setProperty("--ds-color-primary", "#111111"),
    );
    await page.waitForFunction(
      () =>
        getComputedStyle(document.documentElement).getPropertyValue("--ds-on-primary").trim() ===
        "#ffffff",
    );
    await page.evaluate(() => {
      const outer = document.createElement("div");
      outer.className = "admin-theme";
      outer.innerHTML =
        '<div class="client-theme"><div class="ds-stack"><span>A</span><span>B</span></div></div>';
      document.body.append(outer);
    });
    assert.equal(
      await page
        .locator(".admin-theme .client-theme .ds-stack")
        .evaluate((node) => getComputedStyle(node).gap),
      "16px",
      "Nested Client resets Admin density",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS: Compare, independent theme axes, URL/storage, scope notices, keyboard, clipboard, search, 22 routes, mobile navigation, skip link, IDs, exported HTML, automatic foreground and nested scopes.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
