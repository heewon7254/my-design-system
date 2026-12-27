const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
// 테마 대비와 키보드 동작 검증
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "?scope=compare&brand=%2300cddd#component-selection");
    await page.locator("#component-selection [data-layout-preview] .client-theme").waitFor();
    const result = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      // 색상에서 픽셀값 읽기
      const pixels = (color) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      // 상대 휘도 계산
      const luminance = (color) =>
        pixels(color)
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      // 색상 대비율 계산
      const contrast = (a, b) => {
        const x = luminance(a);
        const y = luminance(b);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      };
      const seeds = new Set([
        "#00cddd",
        "#ffff00",
        "#00ff00",
        "#ff00ff",
        "#ffffff",
        "#000000",
        "#808080",
        "#f8fafc",
        "#111827",
        "#1d4ed8",
        "#ffe4e6",
        "#22d3ee",
      ]);
      for (const r of [0, 51, 102, 153, 204, 255])
        for (const g of [0, 51, 102, 153, 204, 255])
          for (const b of [0, 51, 102, 153, 204, 255])
            seeds.add("#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join(""));
      const failures = [];
      let minimumText = 100;
      let minimumBoundary = 100;
      const hosts = [
        ...document.querySelectorAll(
          "#component-selection [data-layout-preview] .docs-preview-canvas",
        ),
      ];
      for (const mode of ["light", "dark"]) {
        hosts.forEach((host) => (host.dataset.colorMode = mode));
        for (const seed of seeds) {
          document.documentElement.style.setProperty("--ds-color-primary", seed);
          for (const host of hosts) {
            const probe = document.createElement("span");
            host.append(probe);
            // 픽셀에서 색상 채널 읽기
            const color = (token) => {
              probe.style.color = `var(${token})`;
              return getComputedStyle(probe).color;
            };
            const fg = color("--ds-on-action");
            const surface = color("--ds-ui-surface");
            const background = color("--ds-ui-background");
            for (const token of [
              "--ds-color-action",
              "--ds-color-action-hover",
              "--ds-color-action-active",
            ]) {
              const fill = color(token);
              const text = contrast(fill, fg);
              const boundary = Math.min(contrast(fill, surface), contrast(fill, background));
              minimumText = Math.min(minimumText, text);
              minimumBoundary = Math.min(minimumBoundary, boundary);
              if (text < 4.5 || boundary < 3) failures.push({ mode, seed, token, text, boundary });
            }
            const input = host.querySelector("input[type=radio]:checked");
            const dot = getComputedStyle(input, "::before");
            if (dot.visibility !== "visible" || contrast(dot.backgroundColor, surface) < 3)
              failures.push({ mode, seed, error: "Radio dot contrast" });
            probe.remove();
          }
        }
      }
      return { seeds: seeds.size, minimumText, minimumBoundary, failures };
    });
    assert.deepEqual(result.failures, []);
    await page.reload();
    const radio = page
      .locator("#component-selection [data-layout-preview] .client-theme input[type=radio]")
      .last();
    await radio.focus();
    await page.keyboard.press("ArrowLeft");
    assert.equal(
      await page
        .locator("#component-selection [data-layout-preview] .client-theme input[type=radio]")
        .first()
        .isChecked(),
      true,
    );
    await page.emulateMedia({ forcedColors: "active" });
    assert.equal(await radio.evaluate((n) => getComputedStyle(n).appearance), "auto");
    await page.evaluate(() => { location.hash = "component-switch"; });
    const toggle = page.locator(
      "#component-switch [data-layout-preview] .client-theme input[name=push]",
    );
    await toggle.focus();
    await page.keyboard.press("Space");
    assert.equal(await toggle.isChecked(), true);
    assert.equal(await toggle.evaluate((n) => getComputedStyle(n).appearance), "auto");
    assert.deepEqual(errors, []);
    console.log(
      `PASS: ${result.seeds} seeds × Light/Dark × Client/Admin; base/hover/active text ≥ ${result.minimumText.toFixed(2)}:1, boundary ≥ ${result.minimumBoundary.toFixed(2)}:1, custom Radio, keyboard and forced colors.`,
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
