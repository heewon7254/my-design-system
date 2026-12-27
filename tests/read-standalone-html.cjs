// 컴포넌트의 독립 실행 HTML 구성
module.exports = function readStandaloneHtml(page, key) {
  return page.locator(`#component-${key} [data-code-language=HTML] code`).evaluate((code, key) => {
    const { entries, state, getAppliedPalette, getPaletteRoles } = window.DS_DOCS;
    const { scope, implementation } = entries.find((entry) => entry.key === key);
    const theme = scope === "common" ? (state.scope === "admin" ? "admin" : "client") : scope;
    const { primary, secondary, accent } = getPaletteRoles(getAppliedPalette());
    const stylesheets = [
      "tokens.css",
      ...(implementation.stylesheets || []),
      "components.css",
      "theme.css",
    ];
    const scripts = new Set([
      "theme.js",
      ...(implementation.script ? ["forms.js"] : []),
      ...(implementation.dependencies || []),
    ]);
    if (implementation.runtime) scripts.add(implementation.runtime);

    return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${stylesheets.map((file) => `<link rel="stylesheet" href="./${file}">`).join("\n")}
<style>:root { --ds-color-primary: ${primary}; --ds-color-secondary: ${secondary}; --ds-color-accent: ${accent}; }</style>
</head>
<body>
<div data-color-mode="${state.mode}">
<main class="${theme}-theme">${code.textContent}</main>
</div>
${Array.from(scripts, (file) => `<script src="./${file}"></script>`).join("\n")}
</body>
</html>`;
  }, key);
};
