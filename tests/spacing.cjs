const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const cases = [
      ["ds-categories", "ds-search-form", 32, 20],
      ["ds-search-form", "ds-list-header", 24, 16],
      ["ds-list-header", "ds-board-list", 8, 8],
      ["ds-list-header", "ds-card-list", 8, 8],
      ["ds-list-header", "ds-table-wrap", 8, 8],
      ["ds-board-list", "ds-pagination", 40, 24],
      ["ds-card-list", "ds-pagination", 40, 24],
      ["ds-table-wrap", "ds-pagination", 40, 24],
      ["ds-detail-header", "ds-detail-body", 0, 0],
      ["ds-detail-body", "ds-detail-navigation", 0, 0],
      ["ds-detail-body", "ds-button-group", 32, 24],
      ["ds-detail-navigation", "ds-button-group", 40, 24],
    ];
    // 실제 배포 CSS만 로드한다. 문서 앱이나 페이지 클래스는 필요하지 않다.
    await page.route("**/spacing-test.html", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: '<!doctype html><link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="components.css"><link rel="stylesheet" href="theme.css"><main></main>',
      }),
    );
    await page.goto(new URL("spacing-test.html", base).href);
    for (const width of [1440, 375]) {
      await page.setViewportSize({ width, height: 900 });
      for (const scope of ["client", "admin"]) {
        const gaps = await page.evaluate(
          ({ cases, scope }) => {
            const root = document.querySelector("main");
            root.className = scope + "-theme";
            return cases.map(([before, after]) => {
              const first = document.createElement("div");
              const second = document.createElement("div");
              first.className = before;
              second.className = after;
              first.textContent = "A";
              second.textContent = "B";
              root.replaceChildren(first, second);
              return second.getBoundingClientRect().top - first.getBoundingClientRect().bottom;
            });
          },
          { cases, scope },
        );
        cases.forEach(([before, after, pc, mobile], index) => {
          assert.equal(
            gaps[index],
            (width === 375 ? mobile : pc) * (scope === "admin" ? 0.5 : 1),
            [scope, width, before, "+", after].join(" "),
          );
        });
      }
    }
    console.log(
      "PASS: component spacing without preview wrappers in both themes and viewport sizes.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
