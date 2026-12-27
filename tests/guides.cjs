const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 가이드 페이지와 실행 예제 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "#getting-started");
    await page.locator("#getting-started").waitFor();
    assert.ok(
      (await page.locator("#getting-started code").allTextContents())
        .join("")
        .includes("tokens.css"),
    );
    async function launch(scope, device, mode) {
      await page.locator(".pt-launch").click();
      const dialog = page.locator(".pt-settings[open]");
      for (const [key, value] of Object.entries({ scope, device, mode })) {
        await dialog.locator('input[name="' + key + '"][value="' + value + '"]').check();
      }
      const [win] = await Promise.all([
        page.waitForEvent("popup"),
        dialog.locator('[type="submit"]').click(),
      ]);
      win.setDefaultTimeout(4500);
      win.on("pageerror", (e) => errors.push(e.message));
      await win
        .locator('[data-color-mode="' + mode + '"] .pattern-screen.' + scope + "-theme")
        .waitFor();
      assert.equal(await win.locator(".docs-toolbar").count(), 0);
      assert.equal(await win.locator("footer").count(), 1);
      assert.equal(
        new URL(win.url()).searchParams.get("brand"),
        await page.evaluate(() => window.DS_DOCS.state.brand),
      );
      assert.ok(page.url().endsWith("#getting-started"));
      return win;
    }
    const desktop = await launch("client", "desktop", "light");
    const group = desktop.getByRole("button", { name: "소식·정보" });
    await group.hover();
    assert.equal(
      await group.evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgba(0, 0, 0, 0)",
    );
    const panel = desktop.locator(".pt-sub").first();
    assert.equal(
      await panel.evaluate((el) => getComputedStyle(el).transitionDuration.split(",")[0]),
      "0.2s",
    );
    assert.equal(await desktop.locator(".pt-sub:visible").count(), 3);
    assert.equal(await desktop.locator(".pt-sub button:visible").count(), 6);
    assert.equal(await group.evaluate((el) => getComputedStyle(el).fontSize), "20px");
    assert.equal(await group.evaluate((el) => getComputedStyle(el, "::after").content), "none");
    const sub = desktop.locator(".pt-sub button").first();
    await sub.hover();
    assert.equal(
      await sub.evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgba(0, 0, 0, 0)",
    );
    assert.equal(await sub.evaluate((el) => getComputedStyle(el).fontSize), "18px");
    assert.equal(await sub.evaluate((el) => getComputedStyle(el).textDecorationLine), "none");
    await desktop.getByRole("button", { name: "갤러리" }).click();
    await desktop.locator("[data-screen=gallery]").waitFor();
    assert.equal(await desktop.locator(".ds-card-list__item").count(), 6);
    await desktop.getByLabel("다음 페이지").click();
    await desktop.getByText("안개 낀 능선을 따라 걷기").waitFor();
    await desktop.getByRole("button", { name: "독서 모임", exact: true }).click();
    assert.equal(await desktop.locator(".ds-card-list__item").count(), 4);
    await desktop.getByLabel("제목 검색").fill("이달");
    await desktop.getByRole("button", { name: "검색", exact: true }).click();
    assert.equal(await desktop.locator(".ds-card-list__item").count(), 1);
    await desktop.evaluate(() => window.scrollTo(0, 0));
    await group.focus();
    await group.press("Enter");
    assert.equal(await group.getAttribute("aria-expanded"), "true");
    await desktop.keyboard.press("Escape");
    assert.equal(await group.getAttribute("aria-expanded"), "false");
    await panel.waitFor({ state: "hidden" });
    await desktop.emulateMedia({ reducedMotion: "reduce" });
    await group.press("Enter");
    assert.ok(
      await panel.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration) < 0.001),
    );
    await desktop.close();
    let preview = await launch("client", "mobile", "dark");
    const click = (name) => preview.getByRole("button", { name, exact: true }).click();
    async function navigate(name) {
      if (!(await preview.locator("#pt-menu").isVisible())) await click("메뉴");
      const parent = {
        공지사항: "소식·정보",
        갤러리: "소식·정보",
        FAQ: "고객지원",
        예약: "예약 서비스",
        "예약 캘린더": "예약 서비스",
      }[name];
      if (parent) await click(parent);
      await preview.locator("#pt-menu").getByRole("button", { name, exact: true }).click();
    }
    await preview.getByText("메인 화면 준비 중입니다.").waitFor();
    assert.equal(await preview.evaluate(() => innerWidth), 375);
    for (const name of [
      "공지사항",
      "갤러리",
      "FAQ",
      "로그인",
      "회원가입",
      "개인정보처리방침",
      "예약",
      "예약 캘린더",
    ]) {
      if (name === "개인정보처리방침") await preview.locator("footer button").click();
      else await navigate(name);
      assert.equal(await preview.locator("article h2").textContent(), name);
      if (name === "공지사항") {
        await click("다음 페이지");
        await preview.locator(".ds-board-list__item").first().click();
        const title = await preview.locator(".ds-detail-header h3").textContent();
        await preview.locator(".ds-detail-navigation button").last().click();
        assert.notEqual(await preview.locator(".ds-detail-header h3").textContent(), title);
        await preview.locator(".ds-detail-navigation button").first().click();
        assert.equal(await preview.locator(".ds-detail-header h3").textContent(), title);
        await click("목록으로");
        assert.equal(await preview.locator(".ds-pagination [aria-current]").textContent(), "2");
      }
      assert.ok(
        await preview.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        name,
      );
    }
    await preview.locator(".pt-month button").last().click();
    await click("독서 모임");
    assert.equal(await preview.locator('.schedule-day button:not([data-tone="books"])').count(), 0);
    await preview.locator(".pt-calendar button:enabled").first().click();
    await preview.locator('.pt-calendar [aria-pressed="true"]').waitFor();
    assert.equal(
      await preview.locator('.reservation-courses [aria-pressed="true"] strong').textContent(),
      "독서 모임",
    );
    await click("10:00 · 6석");
    await preview.locator("form input").first().fill("테스트");
    await preview.locator('[name="count"]').fill("3");
    assert.equal(await preview.locator(".reservation-total output").textContent(), "45,000원");
    await preview.locator("form input[type=checkbox]").check();
    await click("예약 신청");
    await preview.getByText("예약 체험 완료").waitFor();
    await preview.close();
    preview = await launch("admin", "tablet", "light");
    await preview.locator("[data-screen=dashboard]").waitFor();
    assert.equal(await preview.evaluate(() => innerWidth), 768);
    await navigate("예약 관리");
    await preview.locator('[name="query"]').fill("김하늘");
    await click("검색");
    assert.equal(await preview.locator("tbody tr").count(), 1);
    await preview.getByLabel("전체 선택").check();
    await click("선택 확정");
    await click("김하늘");
    await click("수정");
    await preview.locator('dialog input[name="name"]').fill("홍길동");
    await click("저장");
    await preview.getByText("홍길동").waitFor();
    await navigate("예약 등록");
    await preview.locator("dialog[open]").waitFor();
    await preview.locator('dialog [name="name"]').fill("신규 신청자");
    await preview.locator('dialog [name="program"]').fill("독서 모임");
    await preview.locator('dialog [name="date"]').fill("2026-12-27");
    await preview.locator('dialog [name="status"]').selectOption("확정");
    await click("저장");
    await preview.getByText("신규 신청자").waitFor();
    await navigate("대시보드");
    await preview.locator(".pt-grid button").first().click();
    assert.equal(await preview.locator("tbody tr").count(), 1);
    assert.ok(await preview.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await preview.close();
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
