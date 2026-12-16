const readStandaloneHtml = require("./read-standalone-html.cjs");
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 날짜 선택기 동작 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "?scope=compare&mode=light&brand=%2320a07c#component-date-picker");
    let host = page.locator("#component-date-picker [data-layout-preview] .admin-theme");
    let input = host.locator("[data-af-datepicker]");
    let calendar = host.locator(".flatpickr-calendar");
    let trigger = host.locator(".ds-date-input__trigger");
    assert.equal(await input.getAttribute("type"), "text");
    assert.equal(await input.evaluate((n) => n._flatpickr.config.disableMobile), true);
    await host.locator("[type=submit]").click();
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    await trigger.click();
    assert.equal(await calendar.evaluate((n) => n.matches(":popover-open")), true);
    assert.equal(await input.getAttribute("aria-expanded"), "true");
    await input.evaluate((n) => n._flatpickr.jumpToDate("2026-10-01"));
    await calendar.locator('[aria-label="2026년 10월 22일"]').click();
    assert.equal(await input.inputValue(), "2026-10-22");
    assert.equal(await calendar.isVisible(), false);
    await host.locator("[type=submit]").click();
    assert.match(await host.locator("[data-af-form-result]").textContent(), /2026-10-22/);
    await trigger.click();
    await page.keyboard.press("Escape");
    assert.equal(await calendar.isVisible(), false);
    assert.equal(await input.evaluate((n) => n === document.activeElement), true);
    await input.press("ArrowDown");
    assert.equal(await calendar.isVisible(), true);
    assert.equal(
      await calendar
        .locator(".flatpickr-day.selected")
        .evaluate((n) => n === document.activeElement),
      true,
    );
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    assert.equal(await input.inputValue(), "2026-10-23");
    await input.fill("2026-11-31");
    await host.locator("[type=submit]").click();
    assert.equal(await input.inputValue(), "2026-11-31", "Invalid date remains editable");
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    await input.fill("2026-09-30");
    await host.locator("[type=submit]").click();
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    await input.fill("2026-12-01");
    await host.locator("[type=submit]").click();
    assert.match(await host.locator("[data-af-form-result]").textContent(), /2026-12-01/);
    await trigger.click();
    await calendar.locator("[data-datepicker-action=clear]").click();
    assert.equal(await input.inputValue(), "");
    assert.equal(await input.evaluate((n) => n === document.activeElement), true);
    const range = page.locator("#component-date-picker [data-layout-variants] .admin-theme");
    const start = range.locator("[data-af-date-start]");
    const end = range.locator("[data-af-date-end]");
    await start.fill("2026-11-01");
    await range.locator("[type=submit]").click();
    assert.equal(await end.getAttribute("aria-invalid"), "true");
    assert.equal(await end.inputValue(), "2026-10-23");
    assert.equal(
      await end.evaluate((n) => n._flatpickr.formatDate(n._flatpickr.config.minDate, "Y-m-d")),
      "2026-11-01",
    );
    await end.fill("2026-11-03");
    await range.locator("[type=submit]").click();
    assert.match(await range.locator("[data-af-form-result]").textContent(), /2026-11-03/);
    await range.locator("[type=reset]").click();
    await page.waitForFunction(() =>
      (() => {
        const n = document.querySelector(
          "#component-date-picker [data-layout-variants] .admin-theme [data-af-date-end]",
        );
        return (
          n.value === "2026-10-23" &&
          n._flatpickr.formatDate(n._flatpickr.config.minDate, "Y-m-d") === "2026-10-19"
        );
      })(),
    );
    assert.equal(
      await end.evaluate((n) => n._flatpickr.formatDate(n._flatpickr.config.minDate, "Y-m-d")),
      "2026-10-19",
    );
    for (const mode of ["light", "dark"]) {
      await host.evaluate(
        (h, mode) => (h.closest("[data-color-mode]").dataset.colorMode = mode),
        mode,
      );
      await trigger.click();
      const colors = await calendar.evaluate((n) => ({
        surface: getComputedStyle(n).backgroundColor,
        selected: getComputedStyle(n.querySelector(".selected") || n).color,
      }));
      assert.ok(colors.surface);
      await calendar.locator("[data-datepicker-action=close]").click();
    }
    const html = await readStandaloneHtml(page, "date-picker");
    assert.ok(html.includes("vendor/flatpickr/flatpickr.min.css"));
    assert.ok(html.includes("vendor/flatpickr/ko.js"));
    assert.ok(html.includes("./date-picker.js"));
    const exported = await browser.newPage();
    await exported.route("**/date-picker-preview.html", (r) =>
      r.fulfill({ contentType: "text/html", body: html }),
    );
    await exported.goto(new URL("date-picker-preview.html", base).href);
    await exported.locator(".ds-date-input__trigger").click();
    assert.equal(await exported.locator(".flatpickr-calendar").isVisible(), true);
    await exported.close();
    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    await mobile.goto(base + "?scope=client&mode=dark#component-date-picker");
    host = mobile.locator("#component-date-picker [data-layout-preview] .client-theme");
    await host.locator(".ds-date-input__trigger").tap();
    calendar = host.locator(".flatpickr-calendar");
    assert.equal(await calendar.isVisible(), true);
    assert.equal(await host.locator("[data-af-datepicker]").getAttribute("type"), "text");
    assert.equal(await host.locator(".flatpickr-mobile").count(), 0);
    const r = await calendar.boundingBox();
    assert.ok(r.x >= 0 && r.x + r.width <= 391 && r.y >= 0 && r.y + r.height <= 845);
    assert.equal(
      await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    await host
      .locator("[data-af-datepicker]")
      .evaluate((input) => input._flatpickr.jumpToDate("2026-10-01"));
    await calendar
      .locator(".flatpickr-day:not(.flatpickr-disabled):not(.prevMonthDay):not(.nextMonthDay)")
      .first()
      .tap();
    assert.match(await host.locator("[data-af-datepicker]").inputValue(), /^2026-10-\d{2}$/);
    assert.equal(await calendar.isVisible(), false);
    await mobile.close();
    await page.evaluate(() => (location.hash = "component-calendar"));
    await page
      .locator("#component-calendar [data-layout-preview] [data-af-calendar]")
      .first()
      .waitFor();
    assert.equal(
      await page.locator("#component-calendar .flatpickr-calendar").count(),
      0,
      "Inline Calendar stays independent",
    );
    assert.equal(await page.locator(".flatpickr-calendar:popover-open").count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      "PASS: local Flatpickr, custom popup/keyboard/Korean dates, strict manual validation, range bounds/reset, scoped modes, standalone dependencies and custom mobile UI.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
