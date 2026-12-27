const readStandaloneHtml = require("./read-standalone-html.cjs");
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 확장 입력 동작 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "?scope=compare&brand=%2300cddd#component-combobox");
    const keys = await page.evaluate(() =>
      window.DS_DOCS.entries
        .filter((item) => item.catalogue === "advancedForms")
        .map((item) => item.key),
    );
    assert.equal(keys.length, 10);
    // 문서 예제 열기
    const open = async (key) => {
      await page.evaluate((k) => (location.hash = "component-" + k), key);
      const host = page.locator(`#component-${key} [data-layout-preview] .client-theme`);
      await host.waitFor();
      return host;
    };
    for (const key of keys) {
      await open(key);
      assert.equal(await page.locator(`#component-${key} .docs-block`).count(), ["chip-filter", "segmented"].includes(key) ? 4 : 8, key);
      const problems = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map((n) => n.id);
        const missing = [
          ...document.querySelectorAll(
            "[aria-controls],[aria-labelledby],[aria-describedby],[aria-activedescendant]",
          ),
        ]
          .flatMap((n) =>
            [
              "aria-controls",
              "aria-labelledby",
              "aria-describedby",
              "aria-activedescendant",
            ].flatMap((a) => (n.getAttribute(a) || "").split(/\s+/).filter(Boolean)),
          )
          .filter((id) => !document.getElementById(id));
        return { duplicates: ids.length - new Set(ids).size, missing };
      });
      assert.deepEqual(problems, { duplicates: 0, missing: [] }, key);
    }
    let host = await open("date-picker");
    await host.locator("[type=submit]").click();
    assert.equal(await host.locator("[aria-invalid=true]").count(), 1);
    await host.locator("[data-af-datepicker]").fill("2026-10-19");
    await host.locator("[type=submit]").click();
    assert.match(await host.locator("[data-af-form-result]").textContent(), /2026-10-19/);
    let variant = page.locator("#component-date-picker [data-layout-variants] .client-theme");
    await variant.locator("[data-af-date-start]").fill("2026-11-01");
    await variant.locator("[type=submit]").click();
    assert.equal(await variant.locator("[data-af-date-end]").getAttribute("aria-invalid"), "true");
    await variant.locator("[type=reset]").click();
    await page.waitForFunction(
      () =>
        document.querySelector(
          "#component-date-picker [data-layout-variants] .client-theme [data-af-date-end]",
        ).min === "2026-10-19",
    );
    host = await open("time-picker");
    await host.locator("[type=time]").fill("09:07");
    await host.locator("[type=submit]").click();
    assert.equal(await host.locator("[aria-invalid=true]").count(), 1);
    await host.locator("[type=time]").fill("09:15");
    await host.locator("[type=submit]").click();
    assert.match(await host.locator("[data-af-form-result]").textContent(), /09:15/);
    host = await open("calendar");
    let calendar = host.locator("[data-af-calendar]");
    const start = calendar.locator('[data-af-day="2026-10-19"]');
    await start.focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(
      await calendar
        .locator('[data-af-day="2026-10-20"]')
        .evaluate((n) => n === document.activeElement),
      true,
    );
    assert.equal(await calendar.locator("[data-af-date-value]").inputValue(), "2026-10-19");
    await page.keyboard.press("Enter");
    assert.equal(await calendar.locator("[data-af-date-value]").inputValue(), "2026-10-20");
    await page.keyboard.press("PageDown");
    assert.match(await calendar.locator("[data-af-month-title]").textContent(), /11월/);
    assert.equal(
      await calendar
        .locator('[data-af-day="2026-11-20"]')
        .evaluate((n) => n === document.activeElement),
      true,
    );
    await page.keyboard.press("Home");
    assert.equal(
      await calendar
        .locator('[data-af-day="2026-11-15"]')
        .evaluate((n) => n === document.activeElement),
      true,
    );
    await page.keyboard.press("PageUp");
    assert.equal(await calendar.locator('[data-af-month="-1"]').isDisabled(), true);
    assert.equal(await calendar.locator('[data-af-days] button[tabindex="0"]').count(), 1);
    host = await open("slider");
    let range = host.locator("[type=range]");
    await range.focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await range.inputValue(), "45");
    await page.keyboard.press("End");
    assert.equal(await range.inputValue(), "100");
    assert.equal(await host.locator("output").textContent(), "100%");
    variant = page.locator("#component-slider [data-layout-variants] .client-theme");
    await variant.locator("[data-af-range=lower]").evaluate((input) => {
      input.value = "95";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    assert.equal(await variant.locator("[data-af-range=lower]").inputValue(), "80");
    await variant.locator("[type=reset]").click();
    await page.waitForFunction(
      () =>
        document.querySelector(
          "#component-slider [data-layout-variants] .client-theme [data-af-range=lower]",
        ).value === "20",
    );
    host = await open("combobox");
    let combo = host.locator("[data-af-combo]");
    let input = combo.locator("[role=combobox]");
    await host.locator("[type=submit]").click();
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    await input.fill("개");
    await page.keyboard.press("ArrowDown");
    assert.ok(await input.getAttribute("aria-activedescendant"));
    await page.keyboard.press("Enter");
    assert.equal(await input.inputValue(), "개발팀");
    assert.equal(await combo.locator("[data-af-combo-value]").inputValue(), "engineering");
    assert.equal(await input.getAttribute("aria-expanded"), "false");
    await host.locator("[type=submit]").click();
    assert.match(await host.locator("[data-af-form-result]").textContent(), /engineering/);
    await input.click();
    await page.keyboard.press("End");
    assert.equal(await combo.locator("[role=option].is-active").textContent(), "마케팅팀");
    await page.keyboard.press("Escape");
    assert.equal(await input.getAttribute("aria-expanded"), "false");
    await input.fill("없는팀");
    assert.equal(await combo.locator("[role=option]").count(), 0);
    await page.keyboard.press("Tab");
    await host.locator("[type=submit]").click();
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    await host.locator("[type=reset]").click();
    await page.waitForFunction(
      () =>
        document.querySelector(
          "#component-combobox [data-layout-preview] .client-theme [role=combobox]",
        ).value === "",
    );
    variant = page.locator("#component-combobox [data-layout-variants] .client-theme");
    combo = variant.locator("[data-af-combo]");
    input = combo.locator("[role=combobox]");
    assert.deepEqual(JSON.parse(await combo.locator("[data-af-combo-value]").inputValue()), [
      "design",
    ]);
    await input.click();
    await combo.locator("[role=option]").filter({ hasText: "개발팀" }).click();
    await combo.locator("[role=option]").filter({ hasText: "기획팀" }).click();
    assert.equal(JSON.parse(await combo.locator("[data-af-combo-value]").inputValue()).length, 3);
    assert.equal(
      await combo
        .locator("[role=option]")
        .filter({ hasText: "마케팅팀" })
        .getAttribute("aria-disabled"),
      "true",
    );
    await page.keyboard.press("Escape");
    await combo.locator('[aria-label="디자인팀 선택 해제"]').click();
    assert.equal(JSON.parse(await combo.locator("[data-af-combo-value]").inputValue()).length, 2);
    await variant.locator("[type=reset]").click();
    await page.waitForFunction(
      () =>
        document.querySelector(
          "#component-combobox [data-layout-variants] .client-theme [data-af-combo-value]",
        ).value === '["design"]',
    );
    host = await open("tag-input");
    input = host.locator("[data-af-tag-input]");
    await input.fill("디자인");
    await input.press("Enter");
    assert.deepEqual(JSON.parse(await host.locator("[data-af-tag-value]").inputValue()), [
      "디자인",
    ]);
    await input.fill("디자인");
    await input.press("Enter");
    assert.match(await host.locator("[data-af-tag-status]").textContent(), /이미/);
    await input.fill("한글");
    await input.evaluate((n) =>
      n.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true }),
      ),
    );
    assert.equal(JSON.parse(await host.locator("[data-af-tag-value]").inputValue()).length, 1);
    await input.fill("접근성");
    await input.press("Enter");
    await input.press("Backspace");
    assert.equal(
      await host
        .locator('[aria-label="접근성 태그 제거"]')
        .evaluate((n) => n === document.activeElement),
      true,
    );
    await page.keyboard.press("Enter");
    assert.equal(JSON.parse(await host.locator("[data-af-tag-value]").inputValue()).length, 1);
    await host.locator("[type=reset]").click();
    await page.waitForFunction(
      () =>
        document.querySelector(
          "#component-tag-input [data-layout-preview] .client-theme [data-af-tag-value]",
        ).value === "[]",
    );
    host = await open("upload");
    const uploader = host.locator("[data-af-upload]");
    const files = uploader.locator("[type=file]");
    await files.setInputFiles([
      { name: "guide.pdf", mimeType: "application/pdf", buffer: Buffer.from("sample") },
      { name: "unsafe.exe", mimeType: "application/octet-stream", buffer: Buffer.from("sample") },
      { name: "large.png", mimeType: "image/png", buffer: Buffer.alloc(2097153) },
    ]);
    assert.equal(await uploader.locator("li").count(), 1);
    assert.match(await uploader.locator("[data-af-file-status]").textContent(), /형식/);
    assert.match(await uploader.locator("[data-af-file-status]").textContent(), /2MB/);
    await uploader.evaluate((h) => {
      const transfer = new DataTransfer();
      transfer.items.add(DSAdvancedForms.getFiles(h)[0]);
      h.querySelector("[data-af-dropzone]").dispatchEvent(
        new DragEvent("drop", { dataTransfer: transfer, bubbles: true, cancelable: true }),
      );
    });
    assert.equal(await uploader.locator("li").count(), 1);
    assert.match(await uploader.locator("[data-af-file-status]").textContent(), /이미/);
    await files.setInputFiles(
      ["two.pdf", "three.pdf", "four.pdf"].map((name) => ({
        name,
        mimeType: "application/pdf",
        buffer: Buffer.from(name),
      })),
    );
    assert.equal(await uploader.locator("li").count(), 3);
    assert.match(await uploader.locator("[data-af-file-status]").textContent(), /최대/);
    assert.equal(await uploader.evaluate((h) => DSAdvancedForms.getFiles(h).length), 3);
    await uploader.locator('[aria-label="guide.pdf 제거"]').click();
    assert.equal(await uploader.locator("li").count(), 2);
    await host.locator("[type=reset]").click();
    await page.waitForFunction(
      () =>
        document.querySelectorAll(
          "#component-upload [data-layout-preview] .client-theme [data-af-file-list] li",
        ).length === 0,
    );
    variant = page.locator("#component-upload [data-layout-variants] .client-theme");
    await variant.locator("[type=submit]").click();
    assert.equal(await variant.locator("[aria-invalid=true]").count(), 1);
    host = await open("color-picker");
    const brand = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--ds-color-primary"),
    );
    input = host.locator("[data-af-color-hex]");
    await input.fill("#FFFFFF");
    await host.locator("[type=submit]").click();
    assert.match(await host.locator("[data-af-color-status]").textContent(), /21.00/);
    assert.equal(
      await host.locator("[data-af-color-preview]").evaluate((n) => getComputedStyle(n).color),
      "rgb(0, 0, 0)",
    );
    await input.fill("#GG0000");
    await host.locator("[type=submit]").click();
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    await host.locator('[data-af-color-preset="#047857"]').click();
    assert.equal(await input.inputValue(), "#047857");
    assert.equal(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--ds-color-primary"),
      ),
      brand,
      "Product color does not change brand",
    );
    host = await open("chip-filter");
    const applied = host.locator("[data-chip-list] button");
    assert.equal(await applied.count(), 2);
    await applied.first().click();
    assert.equal(await host.locator("[data-af-choice]").nth(1).getAttribute("aria-pressed"), "false");
    await host.locator("[data-af-choice]").first().click();
    assert.equal(await applied.count(), 2);
    await host.locator("[data-chip-clear]").click();
    await host.locator("[data-af-tag-input]").fill("테스트");
    await host.locator("[data-af-tag-input]").press("Enter");
    await host.getByRole("button", { name: "테스트 태그 제거" }).click();
    assert.equal(await host.locator("[data-af-choice][aria-pressed=true]").count(), 0);
    host = await open("segmented");
    await host.locator("input").first().focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await host.locator('input:checked[value="카드"]').count(), 3);
    assert.equal(await host.locator('[data-view="카드"] li').count(), 4);
    await host.locator(".ds-segment-variants label").first().click();
    assert.equal(await host.locator('[data-view="목록"] li').count(), 4);
    const stats = page.locator("#component-segmented [data-layout-preview] .admin-theme");
    for (const [period, bars, total] of [["주간", 4, "902"], ["월간", 6, "4,480"], ["일간", 7, "272"]]) {
      await stats.locator('label[title="' + period + '"]').last().click();
      assert.equal(await stats.locator("figure:visible li").count(), bars);
      assert.equal(await stats.locator("figure:visible strong").textContent(), "총 " + total + "건");
    }
    // 문서의 코드를 복사해 독립 페이지에서 실행합니다.
    for (const key of ["segmented", "calendar", "combobox", "upload", "color-picker"]) {
      await open(key);
      const html = await readStandaloneHtml(page, key);
      assert.ok(html.includes("./advanced-forms.js"));
      const exported = await browser.newPage();
      await exported.route("**/advanced-form-preview.html", (r) =>
        r.fulfill({ contentType: "text/html", body: html }),
      );
      await exported.goto(new URL("advanced-form-preview.html", base).href);
      if (key === "segmented") {
        await exported.locator('label[title="카드"]').first().click();
        assert.equal(await exported.locator('[data-view="카드"] li').count(), 4);
      }
      if (key === "calendar")
        assert.equal(await exported.locator('[data-af-days] button[tabindex="0"]').count(), 1);
      if (key === "combobox") {
        await exported.locator("[role=combobox]").press("ArrowDown");
        await exported.keyboard.press("Enter");
        assert.equal(await exported.locator("[data-af-combo-value]").inputValue(), "design");
      }
      if (key === "upload") {
        await exported.locator("[type=file]").setInputFiles({
          name: "a.pdf",
          mimeType: "application/pdf",
          buffer: Buffer.from("sample"),
        });
        assert.equal(await exported.locator("[data-af-file-list] li").count(), 1);
      }
      if (key === "color-picker")
        assert.match(await exported.locator("[data-af-color-status]").textContent(), /대비/);
      await exported.close();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + "?scope=client#component-calendar");
    for (const mode of ["light", "dark"])
      for (const key of keys) {
        host = await open(key);
        await host.evaluate((h, m) => (h.closest("[data-color-mode]").dataset.colorMode = m), mode);
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          key + " mobile overflow",
        );
      }
    await page.emulateMedia({ forcedColors: "active" });
    host = await open("calendar");
    await host.locator('[data-af-days] button[tabindex="0"]').focus();
    assert.ok(
      await host
        .locator('[data-af-days] button[tabindex="0"]')
        .evaluate((n) => getComputedStyle(n).outlineStyle !== "none"),
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS: 10 extended form pages; date/time bounds, calendar roving keys, sliders, searchable single/multi select, IME tags, file validation/drop/removal, color isolation, choices, resets, standalone and mobile modes.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
