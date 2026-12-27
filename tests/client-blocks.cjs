const readStandaloneHtml = require("./read-standalone-html.cjs");
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 사용자 화면 동작 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.clock.install();
    await page.goto(base + "?scope=client&mode=light&brand=%2300cddd#component-hero");
    // 문서 예제 열기
    const open = async (key) => {
      await page.evaluate((k) => (location.hash = "component-" + k), key);
      const host = page.locator(`#component-${key} [data-layout-preview] .client-theme`);
      await host.waitFor();
      return host;
    };
    const keys = await page.evaluate(() =>
      window.DS_DOCS.entries.filter((item) => item.catalogue === "client").map((item) => item.key),
    );
    assert.equal(keys.length, 17);
    assert.ok(!keys.includes("cart"));
    for (const key of keys) {
      await open(key);
      assert.equal(
        await page.locator(`#component-${key} .docs-block`).count(),
        ["fab", "share", "back-to-top"].includes(key) ? 4 : ["quantity", "identity", "product-card", "review"].includes(key) ? 8 : 10,
        key,
      );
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
    const fab = await open("fab");
    const fabMarkup = await page.locator("#component-fab [data-code-language=HTML] code").textContent();
    assert.match(fabMarkup, /\n {2}<a[\s\S]*\n {2}<p[^>]+role="status"/);
    const fabTokens = page.locator("#component-fab [data-token-usage] .token-table");
    assert.deepEqual(await fabTokens.locator("th").allTextContents(), ["토큰", "Client 현재값"]);
    assert.equal(await fabTokens.locator("tbody tr").count(), 7);
    assert.ok((await fabTokens.locator(".docs-token-swatch").count()) > 0);
    await fab.getByRole("link", { name: "상품 검색" }).click();
    await page.locator("#component-search-overlay [data-layout-preview] .client-theme").waitFor();
    let hero = await open("hero");
    assert.equal(
      await hero
        .locator("a.ds-button")
        .first()
        .evaluate((a) => {
          const probe = document.createElement("span");
          probe.style.color = "var(--ds-on-action)";
          a.parentElement.append(probe);
          const same = getComputedStyle(a).color === getComputedStyle(probe).color;
          probe.remove();
          return same;
        }),
      true,
      "Documentation links preserve button foreground",
    );
    let host = await open("product-card");
    const favorite = host.locator("[data-client-favorite]");
    await favorite.click();
    assert.equal(await favorite.getAttribute("aria-pressed"), "true");
    await favorite.click();
    assert.equal(await favorite.getAttribute("aria-pressed"), "false");
    await host.locator("[data-client-add]").click();
    await host.locator("[data-client-add]").click();
    assert.match(await host.locator("[data-client-shop-status]").textContent(), /2/);
    assert.equal(
      await page
        .locator("#component-product-card [data-layout-variants] [data-client-add]")
        .count(),
      0,
    );
    host = await open("quantity");
    const quantity = host.locator("[data-client-quantity] input");
    assert.equal(await host.locator('[data-quantity-step="-1"]').isDisabled(), true);
    await host.locator('[data-quantity-step="1"]').click();
    assert.equal(await quantity.inputValue(), "2");
    assert.match(await host.locator("[data-client-total]").first().textContent(), /64,000/);
    await quantity.fill("99");
    await quantity.press("Tab");
    assert.equal(await quantity.inputValue(), "5");
    assert.equal(await host.locator('[data-quantity-step="1"]').isDisabled(), true);
    await quantity.fill("1.6");
    await quantity.press("Tab");
    assert.equal(await quantity.inputValue(), "2");
    host = await open("carousel");
    const slides = host.locator("[data-client-slides] > div");
    assert.equal(await slides.nth(0).isVisible(), true);
    await host.locator('[data-client-slide-step="1"]').click();
    assert.equal(await slides.nth(1).isVisible(), true);
    await page.clock.runFor(6500);
    assert.equal(await slides.nth(1).isVisible(), true, "No default autoplay");
    await host.locator("[data-client-play]").click();
    await page.mouse.move(1, 1);
    await page.clock.runFor(6100);
    assert.equal(await slides.nth(2).isVisible(), true);
    await host.locator('[data-client-slide-step="-1"]').focus();
    assert.equal(await host.locator("[data-client-play]").getAttribute("aria-pressed"), "false");
    await page.clock.runFor(6100);
    assert.equal(await slides.nth(2).isVisible(), true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.runFor(100);
    await page.waitForFunction(
      () =>
        document.querySelector("#component-carousel [data-layout-preview] [data-client-play]")
          .disabled,
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
    host = await open("search-overlay");
    await host.locator("[data-ui-layer-open]").click();
    let dialog = host.locator("dialog");
    let query = dialog.locator("[name=query]");
    assert.equal(await dialog.locator("[data-client-search-results] a").count(), 3);
    await query.fill("가방");
    await query.press("Enter");
    assert.equal(await dialog.locator("[data-client-search-results] a").count(), 1);
    assert.equal(await dialog.locator("[data-client-recent] button").count(), 1);
    await query.fill("없는상품");
    await query.press("Enter");
    assert.equal(await dialog.locator("[data-client-search-results] a").count(), 0);
    assert.match(await dialog.locator("[data-client-search-status]").textContent(), /0개/);
    await dialog.locator("[data-client-clear-recent]").click();
    assert.equal(await dialog.locator("[data-client-recent] button").count(), 0);
    await page.keyboard.press("Escape");
    host = await open("user-menu");
    await host.locator("[data-ui-menu-trigger]").focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    assert.match(await host.locator("[data-ui-result]").textContent(), /로그아웃/);
    host = await open("review");
    const helpful = host.locator("[data-client-review-helpful]").first();
    await helpful.click();
    assert.equal(await helpful.locator("[data-review-count]").textContent(), "3");
    await helpful.click();
    assert.equal(await helpful.locator("[data-review-count]").textContent(), "2");
    await host.locator("[data-client-review-sort]").selectOption("helpful");
    assert.equal(
      await host.locator("[data-review-date]").first().getAttribute("data-review-votes"),
      "7",
    );
    host = await open("coachmark");
    await host.locator("[data-client-tour-start]").click();
    assert.equal(await host.locator("[data-client-tour-prev]").isDisabled(), true);
    for (let i = 0; i < 3; i++) await host.locator("[data-client-tour-next]").click();
    assert.equal(await host.locator("dialog").isVisible(), false);
    assert.match(await host.locator("[data-client-tour-result]").textContent(), /완료/);
    await host.locator("[data-client-tour-start]").click();
    assert.match(await host.locator("[data-client-tour-count]").textContent(), /1 \/ 3/);
    await page.keyboard.press("Escape");
    host = await open("stepper");
    await host.locator("[type=submit]").click();
    assert.equal(await host.locator("[name=nickname]").getAttribute("aria-invalid"), "true");
    await host.locator("[name=nickname]").fill("민수");
    await host.locator("[type=submit]").click();
    assert.equal(await host.locator("[data-client-wizard-panel]").nth(1).isVisible(), true);
    assert.equal(await host.locator("[name=nickname]").isDisabled(), true);
    await host.locator("[data-client-wizard-prev]").click();
    assert.equal(await host.locator("[name=nickname]").inputValue(), "민수");
    await host.locator("[type=submit]").click();
    await host.locator("[type=submit]").click();
    assert.match(await host.locator("[data-client-wizard-welcome]").textContent(), /민수/);
    await host.locator("[type=submit]").click();
    assert.equal(await host.locator("[name=nickname]").inputValue(), "");
    host = await open("mobile-filter");
    await host.locator("[data-ui-layer-open]").click();
    await host.locator("[value=bag]").check();
    await host.locator("[type=submit]").click();
    assert.equal(await host.locator("[data-client-filter-results] li").count(), 1);
    await host.locator("[data-ui-layer-open]").click();
    await host.locator("[value=home]").check();
    await page.keyboard.press("Escape");
    assert.equal(await host.locator("[data-client-filter-results] li").count(), 1);
    await host.locator("[data-ui-layer-open]").click();
    assert.equal(await host.locator("[value=bag]").isChecked(), true);
    await host.locator("[type=reset]").click();
    await host.locator("[name=sort]").selectOption("price");
    await host.locator("[type=submit]").click();
    assert.match(
      await host.locator("[data-client-filter-results] li").first().textContent(),
      /노트/,
    );
    host = await open("cookie");
    await host.locator("[data-client-consent=essential]").click();
    assert.equal(await host.locator("[data-client-consent-analytics]").isChecked(), false);
    await host.locator("[data-client-consent=all]").click();
    assert.equal(await host.locator("[data-client-consent-analytics]").isChecked(), true);
    await host.locator("[data-ui-layer-open]").click();
    await host.locator("[data-client-consent-analytics]").uncheck();
    await host.locator("[data-client-consent=selected]").click();
    assert.equal(await host.locator("dialog").isVisible(), false);
    assert.match(await host.locator("[data-client-consent-status]").textContent(), /필수 기능만/);
    host = await open("share");
    await page.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          /* 테스트용 클립보드 기록 */ writeText: async (text) => (window.copiedLink = text),
        },
      }),
    );
    await host.locator("[data-client-copy]").click();
    assert.equal(await page.evaluate(() => window.copiedLink), page.url());
    await page.evaluate(() => Object.defineProperty(navigator, "share", { configurable: true, value: undefined }));
    await host.getByRole("button", { name: "FAB 사용 가이드 공유" }).click();
    assert.equal(await page.evaluate(() => window.copiedLink), page.url().replace("#component-share", "#component-fab"));
    const floating = host.getByRole("button", { name: "현재 페이지 공유" });
    const beforeScroll = await floating.boundingBox();
    await host.locator(".docs-share-scroll").evaluate((node) => { node.scrollTop = 120; });
    assert.deepEqual(await floating.boundingBox(), beforeScroll);
    await floating.click();
    assert.equal(await page.evaluate(() => window.copiedLink), page.url());
    await page.locator('.docs-toolbar [data-docs-scope="compare"]').click();
    const adminShare = page.locator("#component-share [data-layout-preview] .admin-theme");
    const rowCopy = adminShare.getByRole("button", { name: "대시보드 링크 복사" });
    assert.deepEqual(await rowCopy.evaluate((button) => {
      const icon = button.querySelector("svg");
      return [button.offsetWidth, button.offsetHeight, icon.clientWidth, icon.clientHeight];
    }), [28, 28, 16, 16]);
    await rowCopy.click();
    assert.equal(await page.evaluate(() => window.copiedLink), page.url().replace("#component-share", "#component-dashboard"));
    assert.equal(await adminShare.locator(".ds-share--fixed").count(), 0);
    assert.equal(await host.locator(".ds-share--fixed").count(), 1);
    await page.locator('.docs-toolbar [data-docs-scope="admin"]').click();
    await adminShare.getByRole("button", { name: "링크 복사", exact: true }).click();
    assert.equal(await page.evaluate(() => window.copiedLink), page.url());
    const adminCode = await page.locator("#component-share [data-code-language=React] code").textContent();
    assert.match(adminCode, /scope="admin"/);
    assert.doesNotMatch(adminCode, /ds-share--fixed/);
    await page.locator('.docs-toolbar [data-docs-scope="client"]').click();
    host = await open("back-to-top");
    const topButton = host.getByRole("button", { name: "맨 위로" });
    const initialPosition = await topButton.boundingBox();
    await host.locator("[data-client-scroll]").evaluate((node) => {
      node.scrollTop = node.scrollHeight;
    });
    assert.deepEqual(await topButton.boundingBox(), initialPosition);
    await topButton.click();
    assert.equal(
      await host.locator("[data-client-scroll-top]").evaluate((n) => n === document.activeElement),
      true,
    );
    assert.match(await host.locator("[data-client-top-status]").textContent(), /콘텐츠 시작점/);
    assert.match(
      await page.locator("#component-back-to-top [data-code-language=HTML] code").textContent(),
      /\n {4}<h3/,
    );
    // 내보낸 예제가 레이어 의존 파일과 함께 독립적으로 동작하는지 확인합니다.
    for (const key of ["quantity", "search-overlay", "stepper", "carousel"]) {
      await open(key);
      const html = await readStandaloneHtml(page, key);
      assert.ok(html.includes("./layers.js"));
      assert.ok(html.includes("./client.js"));
      const exported = await browser.newPage();
      await exported.route("**/client-preview.html", (route) =>
        route.fulfill({ contentType: "text/html", body: html }),
      );
      await exported.goto(new URL("client-preview.html", base).href);
      if (key === "quantity") {
        await exported.locator('[data-quantity-step="1"]').click();
        assert.match(await exported.locator("[data-client-total]").first().textContent(), /64,000/);
      }
      if (key === "search-overlay") {
        await exported.locator("[data-ui-layer-open]").click();
        assert.equal(await exported.locator("[data-client-search-results] a").count(), 3);
      }
      if (key === "stepper") {
        await exported.locator("[type=submit]").click();
        assert.equal(await exported.locator("[aria-invalid=true]").count(), 1);
      }
      if (key === "carousel") {
        await exported.locator('[data-client-slide-step="1"]').click();
        assert.equal(await exported.locator("[data-client-slides] > div").nth(1).isVisible(), true);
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
    await page.goto(base + "?scope=compare#component-hero");
    assert.equal(
      await page.locator("#component-hero [data-layout-preview] .admin-theme").count(),
      0,
    );
    assert.equal(
      await page.locator("#component-hero [data-layout-preview] .docs-preview-unavailable").count(),
      1,
    );
    await page.goto(base + "?scope=admin#component-hero");
    assert.equal(await page.locator("#component-hero [data-scope-notice]").isVisible(), true);
    assert.equal(await page.locator("#component-hero [data-scope-notice] ~ *").count(), 0);
    await page.locator('#component-hero [data-docs-scope="client"]').click();
    assert.ok(
      (await readStandaloneHtml(page, "hero")).includes('<main class="client-theme">'),
      "Client-only export keeps its scope",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS: 17 Client documents; commerce, carousel timing, search, account menu, reviews, onboarding, filters, consent, sharing, standalone examples, scope boundaries and mobile modes.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
