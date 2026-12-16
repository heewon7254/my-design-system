import { entries, guides } from "../content/catalog";

export const typography = {
  "font-size": "Font Size",
  semantic: "Semantic Type",
  "font-weight": "Font Weight",
  code: "Code",
};
export const colors = { "color-selection": "Palette", "status-colors": "Status Colors" };
export const foundations = {
  spacing: "Spacing",
  elevation: "Elevation & Shadow",
  border: "Border & Radius",
  layout: "Layout & Grid",
  iconography: "Iconography",
  motion: "Motion & Animation",
};
const titles = {
  typography: "Typography",
  color: "Color",
  ...foundations,
  ...Object.fromEntries(entries.map(({ id, title, category }) => [id, category + " / " + title])),
  ...Object.fromEntries(guides.map(({ id, title }) => [id, title])),
};
const aliases = {
  "components-1": "component-stack",
  "components-2": "component-hero",
  "components-3": "component-sidebar",
  "components-4": "component-date-picker",
  "components-5": "component-filter-bar",
  "components-6": "component-gnb",
  "component-sticky-cta": "patterns",
};
const colorAnchors = [...Object.keys(colors), "color-templates", "color-preview", "color-tokens"];

// 주소 해시를 문서 경로로 해석
export function readRoute() {
  let id = location.hash.slice(1);
  if (Object.hasOwn(aliases, id)) {
    id = aliases[id];
    history.replaceState(history.state, "", "#" + id);
  }
  if (Object.hasOwn(titles, id)) return { id, page: id, title: titles[id] };
  if (colorAnchors.includes(id)) return { id, page: "color", title: titles.color };
  return { id, page: "typography", title: titles.typography };
}

// 활성 위치 추적 대상 조회
export function readingSections(page) {
  if (page === "typography") return Object.keys(typography);
  if (page === "color") return ["color-selection", "color-tokens", "status-colors"];
  return [page];
}
