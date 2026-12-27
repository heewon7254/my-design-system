const readStandaloneHtml = require("./read-standalone-html.cjs");
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 데이터 표시와 피드백 동작 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.clock.install();
    await page.goto(base + "?scope=compare&brand=%2300cddd#component-card");
    const keys = [
      "card",
      "table",
      "badge",
      "avatar",
      "list",
      "alert",
      "toast",
      "progress",
      "empty",
      "tooltip",
    ];
    // 문서 예제 열기
    const open = async (key) => {
      await page.evaluate((key) => (location.hash = "component-" + key), key);
      await page.locator(`#component-${key} [data-layout-preview] .admin-theme`).waitFor();
    };
    for (const key of keys) {
      await open(key);
      const display = ["card", "table", "badge", "avatar", "list"].includes(key);
      const blocks = page.locator(`#component-${key} .docs-block`);
      assert.equal(await blocks.count(), display ? 8 : 10);
      if (display) assert.equal(await blocks.last().locator("h2").textContent(), "8. Related Components");
      if (key === "table" || key === "badge") {
        const icons = page.locator(`#component-${key} [data-layout-preview] .client-theme .ds-badge svg.ds-icon`);
        assert.equal(await icons.count(), key === "table" ? 3 : 4);
      }
      assert.equal(
        await page.locator(`.sidebar [href="#component-${key}"] .docs-planned`).count(),
        0,
      );
      const invalid = await page.evaluate(() => {
        const all = [...document.querySelectorAll("[id]")].map((n) => n.id);
        const missing = [...document.querySelectorAll("[aria-describedby]")]
          .flatMap((n) => n.getAttribute("aria-describedby").split(/\s+/))
          .filter((id) => !document.getElementById(id));
        return { duplicates: all.length - new Set(all).size, missing };
      });
      assert.deepEqual(invalid, { duplicates: 0, missing: [] });
    }
    await open("avatar");
    const failed = page.locator(
      "#component-avatar [data-layout-preview] .client-theme [data-ds-avatar]",
    );
    await page.waitForFunction(
      () =>
        document.querySelector(
          "#component-avatar [data-layout-preview] .client-theme [data-ds-avatar] img",
        ).hidden,
    );
    assert.equal(await failed.locator("[data-ds-avatar-fallback]").isVisible(), true);
    assert.equal(await failed.getAttribute("aria-label"), "이지원");
    await open("alert");
    const dismiss = page.locator(
      "#component-alert [data-core-states] .client-theme [data-ds-alert-close]",
    );
    await dismiss.click();
    assert.equal(
      await page
        .locator("#component-alert [data-core-states] .client-theme [data-ds-inline-alert]")
        .isVisible(),
      false,
    );
    assert.equal(
      await page
        .locator("#component-alert [data-core-states] .client-theme [data-ds-alert-result]")
        .evaluate((n) => n === document.activeElement),
      true,
    );
    // 상태 색상이 두 모드에서 읽기 쉽고 브랜드 색에 영향을 받지 않는지 확인합니다.
    await open("badge");
    const colors = await page.evaluate(() => {
      const context = document
        .createElement("canvas")
        .getContext("2d", { willReadFrequently: true });
      // 색상의 상대 휘도 계산
      const lum = (color) => {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data]
          .slice(0, 3)
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      };
      const result = [];
      for (const mode of ["light", "dark"])
        for (const canvas of document.querySelectorAll(
          "#component-badge [data-layout-preview] .docs-preview-canvas",
        )) {
          canvas.dataset.colorMode = mode;
          for (const badge of canvas.querySelectorAll(".ds-badge")) {
            const s = getComputedStyle(badge);
            const a = lum(s.color);
            const b = lum(s.backgroundColor);
            result.push({
              mode,
              text: badge.textContent,
              ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
            });
          }
        }
      return result;
    });
    assert.deepEqual(
      colors.filter((x) => x.ratio < 4.5),
      [],
    );
    await open("toast");
    const host = page.locator("#component-toast [data-layout-preview] .client-theme");
    const trigger = host.locator("[data-tone=success]");
    await trigger.click();
    assert.equal(
      await trigger.evaluate((n) => n === document.activeElement),
      true,
      "Toast does not steal focus",
    );
    const toast = host.locator(".ds-toast");
    await toast.hover();
    await page.clock.runFor(6000);
    assert.equal(await toast.count(), 1, "Hover pauses timeout");
    await toast.locator("button").focus();
    await page.mouse.move(1, 1);
    await page.clock.runFor(6000);
    assert.equal(await toast.count(), 1, "Focus pauses timeout");
    await toast.locator("button").click();
    assert.equal(await toast.count(), 0);
    assert.equal(await trigger.evaluate((n) => n === document.activeElement), true);
    await trigger.click();
    await page.mouse.move(1, 1);
    await page.clock.runFor(5100);
    assert.equal(await toast.count(), 0, "Normal toast expires");
    await host.locator("[data-tone=danger]").click();
    await page.mouse.move(1, 1);
    await page.clock.runFor(10000);
    assert.equal(await toast.count(), 1, "Errors persist");
    await toast.locator("button").click();
    for (let i = 0; i < 5; i++) await trigger.click();
    assert.equal(await toast.count(), 3, "Queue is bounded");
    const admin = page.locator("#component-toast [data-layout-preview] .admin-theme");
    await admin.locator("[data-tone=success]").click();
    const positions = await page
      .locator("#component-toast [data-layout-preview] .ds-toast-region")
      .evaluateAll((nodes) =>
        nodes.map((n) => {
          const s = getComputedStyle(n);
          return { top: s.top, bottom: s.bottom, transform: s.transform };
        }),
      );
    assert.notDeepEqual(positions[0], positions[1], "Scope changes toast placement");
    await open("progress");
    const progress = page.locator("#component-progress [data-layout-preview] .client-theme");
    await progress.locator("[data-ds-progress-start]").click();
    await page.clock.runFor(1500);
    assert.equal(await progress.locator("progress").evaluate((n) => n.value), 100);
    assert.match(await progress.locator("[data-ds-progress-result]").textContent(), /완료/);
    await progress.locator("[data-ds-progress-reset]").click();
    assert.equal(await progress.locator("progress").evaluate((n) => n.value), 35);
    await open("empty");
    const retry = page.locator(
      "#component-empty [data-layout-variants] .client-theme [data-ds-empty-retry]",
    );
    await retry.click();
    assert.equal(await retry.getAttribute("aria-busy"), "true");
    await page.clock.runFor(900);
    assert.equal(await retry.getAttribute("aria-busy"), null);
    await open("tooltip");
    const tipTrigger = page.locator(
      "#component-tooltip [data-layout-preview] .client-theme button",
    );
    const tip = page.locator(
      "#component-tooltip [data-layout-preview] .client-theme [role=tooltip]",
    );
    await tipTrigger.focus();
    assert.equal(await tip.evaluate((n) => n.matches(":popover-open")), true);
    assert.equal(await tipTrigger.evaluate((n) => n === document.activeElement), true);
    await page.keyboard.press("Escape");
    assert.equal(await tip.evaluate((n) => n.matches(":popover-open")), false);
    await tipTrigger.hover();
    await page.clock.runFor(300);
    assert.equal(
      await tip.evaluate((n) => n.matches(":popover-open")),
      false,
      "Escape suppresses reopening until exit",
    );
    await page.mouse.move(1, 1);
    await tipTrigger.evaluate((n) => n.blur());
    await page.clock.runFor(200);
    await tipTrigger.focus();
    assert.equal(await tip.evaluate((n) => n.matches(":popover-open")), true);
    await tip.hover();
    await page.clock.runFor(300);
    assert.equal(
      await tip.evaluate((n) => n.matches(":popover-open")),
      true,
      "Pointer may enter tooltip",
    );
    const box = await tip.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 1440);
    await page.locator("[data-docs-mode]").selectOption("dark");
    await page.locator("[data-docs-device]").selectOption("mobile");
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    await open("table");
    const scroll = page.locator(
      "#component-table [data-layout-preview] .client-theme .ds-table-wrap",
    );
    assert.equal(await scroll.evaluate((n) => n.scrollWidth > n.clientWidth), true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open("progress");
    assert.equal(
      await page
        .locator("#component-progress [data-layout-variants] .client-theme .ds-spinner")
        .evaluate((n) => getComputedStyle(n).animationName),
      "none",
    );
    // 내보낸 토스트가 제품 파일로 동작하는지 확인합니다.
    await open("toast");
    const code = await readStandaloneHtml(page, "toast");
    assert.match(code, /feedback\.js/);
    assert.doesNotMatch(code, /\{\{id\}\}/);
    const standalone = new URL("feedback-preview.html", base).href;
    await page.route(standalone, (route) =>
      route.fulfill({ contentType: "text/html", body: code }),
    );
    await page.goto(standalone);
    await page.locator("[data-tone=success]").click();
    assert.equal(await page.locator(".ds-toast").count(), 1);
    assert.deepEqual(errors, []);
    console.log(
      "PASS: 10 pages, unique references, avatar fallback, semantic contrast, alert focus, Toast timing/queue/scopes, progress/retry, Tooltip keyboard/Escape/hover, mobile scroll, reduced motion and exported runtime.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
