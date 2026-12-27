import { Children, isValidElement } from "react";
import { componentNames, exampleElements } from "../components/documentation/Preview/CommonExample";

function attribute(name, value) {
  if (value == null || typeof value === "function" || name === "children") return "";
  if (name === "className" && !value) return "";
  if (value === true) return " " + name;
  if (typeof value === "string" && !/["&\n]/.test(value)) {
    return " " + name + '="' + value + '"';
  }
  return " " + name + "={" + JSON.stringify(value) + "}";
}

// 미리보기와 같은 React 요소 트리에서 복사용 JSX와 필요한 import를 만든다.
export function reactExampleFor(entry, markup, selectedScope) {
  const imports = new Set();
  const interactive = !entry.implementation.reactImport && Boolean(entry.implementation.script || entry.implementation.runtime);
  const scope = entry.scope === "admin" || (entry.scope === "common" && selectedScope === "admin") ? "admin" : "client";
  function render(node, depth) {
    const indent = "  ".repeat(depth);
    if (!isValidElement(node)) {
      const text = String(node);
      return /[<>{}&\n]|^\s|\s$/.test(text) ? "{" + JSON.stringify(text) + "}" : text;
    }
    const name = componentNames.get(node.type) || node.type;
    if (typeof node.type !== "string") imports.add(name);
    const attributes = { ...node.props };
    if (name === "Button") {
      if (entry.key === "button") attributes.size = "md";
      if (attributes.as === "button") delete attributes.as;
      if (attributes.type === "button") delete attributes.type;
      attributes.className = attributes.className?.split(" ").filter((token) => {
        if (!token.startsWith("ds-button--")) return true;
        const modifier = token.slice("ds-button--".length);
        if (["sm", "lg"].includes(modifier)) attributes.size = modifier;
        else if (modifier === "icon") attributes.iconOnly = true;
        else attributes.variant = modifier;
        return false;
      }).join(" ");
    }
    const props = Object.entries(attributes).map(([key, value]) => attribute(key, value)).join("");
    const tag = indent + "<" + name + props;
    const children = Children.toArray(node.props.children).filter(
      (child) => typeof child !== "string" || child.trim() || !child.includes("\n"),
    );
    if (!children.length) return tag + " />";
    const close = "</" + name + ">";
    if (children.every((child) => !isValidElement(child))) {
      return tag + ">" + render(children.join(""), depth) + close;
    }
    const lines = children.map((child) =>
      isValidElement(child) ? render(child, depth + 1) : indent + "  " + render(child, depth + 1),
    );
    return [tag + ">", ...lines, indent + close].join("\n");
  }

  const body = Children.toArray(exampleElements(markup))
    .filter((child) => typeof child !== "string" || child.trim())
    .map((child) => render(child, 3));
  imports.add("ThemeScope");
  if (interactive) imports.add("useDesignSystem");
  return [
    "// src 기준 경로입니다. main.jsx의 공통 스타일과 동작 스크립트를 사용합니다.",
    ...(entry.implementation.dependencies?.includes("chip.js") ? ['import "./components/common/Chip/chip.js";'] : []),
    ...(entry.implementation.reactImport ? ['import "' + entry.implementation.reactImport + '";'] : []),
    ...Array.from(imports).sort().map((name) =>
      'import { ' + name + ' } from "./components/common/' + (name === "ListHeader" ? "Listing" : name) + '";',
    ),
    "",
    "export function Example() {",
    ...(interactive ? ["  const root = useDesignSystem();"] : []),
    "  return (",
    '    <ThemeScope scope="' + scope + '"' + (interactive ? " ref={root}" : "") + ">",
    ...body,
    "    </ThemeScope>",
    "  );",
    "}",
  ].join("\n");
}
