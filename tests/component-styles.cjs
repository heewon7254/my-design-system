const assert = require("node:assert/strict");
const { readFileSync, readdirSync, existsSync } = require("node:fs");
const { join } = require("node:path");

const common = join(__dirname, "../src/components/common");
const entries = readFileSync(join(__dirname, "../src/styles/common.css"), "utf8");
const folders = readdirSync(common).filter((name) => existsSync(join(common, name, "index.css")));
for (const name of folders) {
  const path = "../components/common/" + name + "/index.css";
  assert.equal(entries.split(path).length - 1, 1, path + " must be included once");
}

// 독립 HTML에서도 입력 컨트롤의 기본 스타일은 해당 컴포넌트만 정의한다.
(async () => {
  const url = new URL("components.css", process.env.DOCS_URL || "http://localhost:5517/");
  const response = await fetch(url);
  assert.ok(response.ok);
  const css = await response.text();
  for (const name of ["Input", "Select"]) {
    const component = readFileSync(join(common, name, "index.css"), "utf8");
    assert.ok(css.includes(component), name + " CSS missing from standalone HTML");
    for (const suffix of ["", "--sm", "--lg"]) {
      const selector = ".ds-" + name.toLowerCase() + suffix;
      const count = css.split("\n").filter((line) => line.startsWith(selector + " {") || line.startsWith(selector + ",")).length;
      assert.equal(count, 1, selector + " must have one base definition");
    }
  }
  console.log("PASS: " + folders.length + " common stylesheets, standalone input and select styles.");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
