const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 가이드 페이지와 실행 예제 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "#getting-started");
    await page.locator("#getting-started").waitFor();
    assert.ok(
      (await page.locator("#getting-started code").allTextContents())
        .join("")
        .includes("tokens.css"),
    );
    await page.evaluate(() => (location.hash = "patterns"));
    await page.locator("#patterns").waitFor();
    const reservation = page.locator("#pattern-reservation");
    assert.equal(await reservation.locator("li").count(), 4);
    assert.match(await reservation.textContent(), /Sticky CTA/);
    assert.equal(await page.locator('.sidebar [href="#component-sticky-cta"]').count(), 0);
    const login = page.locator("[data-pattern=login]").first();
    await login.locator("[type=submit]").click();
    assert.equal(await login.locator("[name=email]").getAttribute("aria-invalid"), "true");
    await login.locator("[name=email]").fill("user@example.com");
    await login.locator("[name=password]").fill("sample-password");
    await login.locator("[type=submit]").click();
    assert.match(await login.locator("[data-pattern-result]").textContent(), /실제 인증/);
    const search = page.locator("[data-pattern=search]").first();
    await search.locator("[name=query]").fill("없는 글");
    await search.locator("[type=submit]").click();
    assert.equal(await search.locator("li").count(), 0);
    assert.match(await search.locator("[data-pattern-result]").textContent(), /없습니다/);
    const order = page.locator("[data-pattern=checkout]").first();
    await order.locator("[name=quantity]").fill("3");
    assert.match(await order.locator("output").textContent(), /36,000/);
    await order.locator("[name=terms]").check();
    await order.locator("[type=submit]").click();
    assert.match(await order.locator("[data-pattern-result]").textContent(), /36,000/);
    await page.locator("[data-docs-scope=compare]").click();
    assert.equal(await page.locator("#patterns [data-guide-scope].admin-theme").count(), 6);
    assert.equal(await page.locator("#patterns [data-guide-scope].client-theme").count(), 6);
    await page.evaluate(() => (location.hash = "validation-tools"));
    await page.locator("#validation-tools").waitFor();
    const contrast = page.locator("[data-contrast-form]");
    await contrast.locator("[name=foreground]").fill("#000000");
    await contrast.locator("[type=submit]").click();
    assert.match(await page.locator("[data-contrast-result]").textContent(), /^21.00:1/);
    await contrast.locator("[name=background]").fill("#000000");
    await contrast.locator("[type=submit]").click();
    assert.match(await page.locator("[data-contrast-result]").textContent(), /^1.00:1.*미달/);
    await page.locator("[data-focus-lab] button").focus();
    await page.keyboard.press("Tab");
    assert.equal(
      await page.locator("[data-focus-lab] input").evaluate((n) => n === document.activeElement),
      true,
    );
    await page.locator("[data-review-check]").first().check();
    assert.match(await page.locator("[data-review-result]").textContent(), /1 \/ 5/);
    for (const width of [390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of [
        "getting-started",
        "patterns",
        "guidelines",
        "validation-tools",
        "changelog",
      ]) {
        await page.evaluate((r) => (location.hash = r), route);
        await page.locator("#" + route).waitFor();
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          true,
          route + " overflow",
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "PASS: guides, pattern validation/search/order, Compare, contrast thresholds, keyboard checklist and mobile/tablet routes.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
