const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ permissions: ["clipboard-read", "clipboard-write"] });
    const base = process.env.DOCS_URL || "http://127.0.0.1:5517/index.html";
    const guide = page.locator("#iconography");
    for (const [mode, width] of [["light", 1280], ["dark", 390]]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + "?mode=" + mode + "#iconography");
      const input = guide.getByRole("searchbox");
      await input.fill("목록");
      const results = guide.locator(".icon-library").first().locator("button");
      assert.equal(await results.count(), 1);
      await input.fill("GRID");
      await results.first().click();
      const sizes = guide.locator(".icon-library--sizes svg");
      assert.deepEqual(await sizes.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().width)), [16, 20, 24, 32, 40]);
      await sizes.last().click();
      await guide.locator("[data-copy-block]").first().click();
      assert.match(await page.evaluate(() => navigator.clipboard.readText()), /name="grid" size="2xl"/);
      await guide.locator("[data-copy-block]").last().click();
      assert.match(await page.evaluate(() => navigator.clipboard.readText()), /ds-icon--2xl/);
      assert.ok(await guide.evaluate(n => n.scrollWidth <= n.clientWidth + 1));
    }
    console.log("PASS: icon names, sizes, React and HTML copy, mobile and desktop");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
