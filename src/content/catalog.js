import { pages as guidePages } from "./guide-docs.js";
import DS_CORE_DOCS from "./core-docs.js";
import DS_DISPLAY_DOCS from "./display-docs.js";
import DS_NAV_DOCS from "./navigation-docs.js";
import DS_CLIENT_DOCS from "./client-docs.js";
import DS_ADMIN_DOCS from "./admin-docs.js";
import DS_ADVANCED_FORM_DOCS from "./advanced-forms-docs.js";

// HTML 특수 문자 이스케이프
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
// 배지 마크업 생성
const badge = (scope) =>
  `<span class="docs-badge" data-badge="${scope}">${scope === "common" ? "공통" : scope === "client" ? "Client" : "Admin"}</span>`;
const groups = [
  [
    "Layout",
    "common",
    [
      ["container", "Container"],
      ["grid", "Grid"],
      ["stack", "Stack"],
      ["cluster", "Cluster"],
      ["section", "Section"],
      ["divider", "Divider"],
      ["split-pane", "Split Pane", "admin"],
    ],
  ],
  [
    "Actions",
    "common",
    [
      ["button", "Button"],
      ["link", "Link"],
      ["fab", "FAB", "client"],
      ["back-to-top", "Back to Top", "client"],
      ["share", "Share", "client"],
    ],
  ],
  [
    "Forms",
    "common",
    [
      ["form-layout", "Form Layout"],
      ["input", "Input / Textfield / Search"],
      ["textarea", "Textarea"],
      ["select", "Select"],
      ["combobox", "Combobox / Autocomplete / Multi-select"],
      ["selection", "Checkbox / Radio / Switch"],
      ["chip-filter", "Chip Filter"],
      ["segmented", "Segmented Control"],
      ["date-picker", "Date Picker"],
      ["time-picker", "Time Picker"],
      ["calendar", "Calendar"],
      ["slider", "Slider"],
      ["upload", "File Upload"],
      ["tag-input", "Tag Input"],
      ["color-picker", "Color Picker"],
      ["quantity", "Quantity Stepper", "client"],
      ["identity", "주소 검색 / 본인인증", "client"],
    ],
  ],
  [
    "Data Display",
    "common",
    [
      ["table", "Table / Data Grid"],
      ["list", "List / Description List"],
      ["card", "Card"],
      ["product-card", "Product / Price Card", "client"],
      ["metric-card", "Metric Card", "admin"],
      ["chart-card", "Chart Card", "admin"],
      ["badge", "Badge / Tag / Counter"],
      ["avatar", "Avatar"],
      ["timeline", "Timeline / Audit Log"],
      ["tree", "Tree View", "admin"],
      ["rating", "Rating"],
      ["code-viewer", "Code / JSON Viewer", "admin"],
      ["image", "Image / Gallery"],
      ["icon", "Icon"],
      ["review", "Review Block", "client"],
      ["cart", "주문 요약 / 장바구니", "client"],
    ],
  ],
  [
    "Feedback",
    "common",
    [
      ["alert", "Alert"],
      ["banner", "Banner", "client"],
      ["toast", "Toast / Snackbar"],
      ["progress", "Progress / Spinner / Skeleton"],
      ["empty", "Empty State"],
      ["tooltip", "Tooltip"],
      ["cookie", "Cookie / Notice / 메인 팝업", "client"],
      ["coachmark", "Coachmark / Tour", "client"],
      ["result", "Result", "client"],
    ],
  ],
  [
    "Overlay",
    "common",
    [
      ["modal", "Modal / Dialog"],
      ["bottom-sheet", "Bottom Sheet"],
      ["drawer", "Drawer"],
      ["dropdown", "Dropdown / Popover / Menu"],
      ["context-menu", "Context Menu"],
      ["command", "Command Palette", "admin"],
      ["search-overlay", "Search Overlay", "client"],
      ["mobile-filter", "모바일 필터 / 정렬", "client"],
    ],
  ],
  [
    "Navigation",
    "common",
    [
      ["tabs", "Tabs"],
      ["accordion", "Accordion"],
      ["breadcrumb", "Breadcrumb"],
      ["pagination", "Pagination / Load More"],
      ["stepper", "Stepper / Wizard", "client"],
      ["gnb", "GNB / Footer / Tab Bar", "client"],
      ["sidebar", "Sidebar / Header", "admin"],
      ["page-header", "Page Header", "admin"],
      ["notification", "알림 센터 / 유저 메뉴", "admin"],
      ["skip-link", "Skip Link / Visually Hidden"],
    ],
  ],
  [
    "Admin Tools",
    "admin",
    [
      ["dashboard", "Dashboard"],
      ["filter-bar", "Filter Bar / Toolbar"],
      ["saved-view", "Saved View / Filter"],
      ["bulk-action", "Bulk Action Bar"],
      ["column-settings", "Column Settings"],
      ["inline-edit", "Inline Edit"],
      ["sortable", "Sortable List"],
      ["table-advanced", "Table 고급 기능"],
      ["edit-layout", "등록 / 수정 / 상세 레이아웃"],
      ["permissions", "권한 매트릭스"],
      ["transfer", "Transfer"],
    ],
  ],
  [
    "Client Blocks",
    "client",
    [
      ["hero", "Hero"],
      ["carousel", "Carousel"],
      ["user-menu", "사용자 메뉴"],
      ["auth", "Auth 템플릿"],
      ["board", "게시판 / 첨부파일"],
      ["faq", "FAQ"],
    ],
  ],
];
const layouts = {
  container: {
    description: "콘텐츠의 최대 너비와 좌우 여백을 일정하게 유지합니다.",
    className: "ds-container",
    tokens: ["--ds-container-max", "--ds-container-padding"],
    markup:
      '<div class="ds-container"><div class="docs-demo-box">콘텐츠 영역 · 최대 75rem</div></div>',
    variant:
      '<div class="ds-container" style="--ds-container-max:36rem"><div class="docs-demo-box">좁은 컨테이너 · 36rem</div></div>',
    anatomy: ["Container: 중앙 정렬과 좌우 padding", "Content: 너비가 유동적인 콘텐츠"],
  },
  grid: {
    description: "화면 너비에 맞춰 콘텐츠를 열과 행으로 정렬합니다.",
    className: "ds-grid ds-grid--auto",
    tokens: ["--ds-grid-gutter", "--ds-grid-columns"],
    markup:
      '<div class="ds-grid ds-grid--auto"><div class="docs-demo-box">항목 1</div><div class="docs-demo-box">항목 2</div><div class="docs-demo-box">항목 3</div></div>',
    variant:
      '<div class="ds-grid" style="--ds-grid-columns:2"><div class="docs-demo-box">2열 A</div><div class="docs-demo-box">2열 B</div></div>',
    anatomy: ["Grid: 열 정의와 gutter", "Item: min-width: 0으로 넘침 방지"],
  },
  stack: {
    description: "콘텐츠를 세로로 쌓고 스코프에 맞는 간격을 적용합니다.",
    className: "ds-stack",
    tokens: ["--ds-space-8", "--ds-space-16", "--ds-space-32"],
    markup:
      '<div class="ds-stack"><div class="docs-demo-box">제목</div><div class="docs-demo-box">본문</div><div class="docs-demo-box">부가 정보</div></div>',
    variant:
      '<div class="ds-stack ds-stack--compact"><div class="docs-demo-box">Compact</div><div class="docs-demo-box">간격 1단위</div></div><div class="ds-stack ds-stack--loose"><div class="docs-demo-box">Loose</div><div class="docs-demo-box">간격 4단위</div></div>',
    anatomy: ["Stack: display: grid", "Children: DOM 순서대로 세로 배치"],
  },
  cluster: {
    description: "요소를 가로로 나열하고 공간이 부족하면 다음 줄로 넘깁니다.",
    className: "ds-cluster",
    tokens: ["--ds-space-16"],
    markup:
      '<div class="ds-cluster"><span class="docs-demo-box">전체</span><span class="docs-demo-box">진행 중</span><span class="docs-demo-box">완료</span><span class="docs-demo-box">보관됨</span></div>',
    variant:
      '<div class="ds-cluster ds-cluster--between"><span class="docs-demo-box">시작</span><span class="docs-demo-box">끝</span></div>',
    anatomy: ["Cluster: flex + wrap", "Children: 순서를 유지하는 인라인 콘텐츠"],
  },
  section: {
    description: "관련 콘텐츠를 제목과 함께 하나의 의미 있는 구획으로 묶습니다.",
    className: "ds-section",
    tokens: ["--ds-space-32", "--ds-fs-xl", "--ds-space-16"],
    markup:
      '<section class="ds-section"><h3 class="ds-section__title">프로젝트 개요</h3><p>관련된 내용을 하나의 섹션으로 묶습니다.</p></section>',
    variant:
      '<section class="ds-section" style="padding-block:var(--ds-space-16)"><h3 class="ds-section__title">작은 섹션</h3><p>간결한 정보 영역에 사용합니다.</p></section>',
    anatomy: [
      "Section: 의미 있는 section 요소",
      "Title: 문서 위계에 맞는 heading",
      "Body: 관련 콘텐츠",
    ],
  },
  divider: {
    description: "서로 다른 주제 사이에 구분선을 표시합니다.",
    className: "ds-divider",
    tokens: ["--ds-ui-border", "--ds-space-16"],
    markup: '<div class="ds-stack"><p>기본 정보</p><hr class="ds-divider"><p>추가 정보</p></div>',
    variant: '<hr class="ds-divider" style="border-top-style:dashed">',
    anatomy: ["Divider: 주제 전환을 나타내는 hr 요소"],
  },
  "split-pane": {
    description: "관리 화면을 목록과 상세 영역으로 나누고 비율을 조절합니다.",
    className: "ds-split",
    tokens: ["--ds-split-start", "--ds-space-16"],
    markup:
      '<div class="ds-stack"><label>목록 영역 너비 <input type="range" min="25" max="65" value="40" data-layout-split aria-label="목록 영역 너비 비율"></label><div class="ds-split"><div class="docs-demo-box">목록</div><div class="docs-demo-box">상세 내용</div></div></div>',
    variant:
      '<div class="ds-split" style="--ds-split-start:30%"><div class="docs-demo-box">30%</div><div class="docs-demo-box">70%</div></div>',
    anatomy: [
      "Control: 키보드로 조절 가능한 range",
      "Start pane: 목록",
      "End pane: 상세, 좁은 화면에서는 아래 배치",
    ],
  },
};
const implementations = {
  ...layouts,
  ...DS_CORE_DOCS,
  ...DS_DISPLAY_DOCS,
  ...DS_NAV_DOCS,
  ...DS_CLIENT_DOCS,
  ...DS_ADMIN_DOCS,
  ...DS_ADVANCED_FORM_DOCS,
};
const catalogues = {
  layout: layouts,
  core: DS_CORE_DOCS,
  display: DS_DISPLAY_DOCS,
  navigation: DS_NAV_DOCS,
  client: DS_CLIENT_DOCS,
  admin: DS_ADMIN_DOCS,
  advancedForms: DS_ADVANCED_FORM_DOCS,
};
const catalogueByKey = Object.fromEntries(
  Object.entries(catalogues).flatMap(([name, collection]) =>
    Object.keys(collection).map((key) => [key, name]),
  ),
);
const entries = groups.flatMap(([category, defaultScope, items]) =>
  items.map(([key, title, scope = defaultScope]) => ({
    id: "component-" + key,
    key,
    title,
    scope,
    category,
    catalogue: catalogueByKey[key],
    implementation: implementations[key],
  })),
);
const primitiveCss = {
  container: `.ds-container {
  box-sizing: border-box;
  width: 100%;
  max-width: calc(var(--ds-container-max) + 2 * var(--ds-container-padding));
  margin-inline: auto;
  padding-inline: var(--ds-container-padding);
}`,
  grid: `.ds-grid {
  display: grid;
  grid-template-columns: repeat(var(--ds-grid-columns), minmax(0, 1fr));
  gap: var(--ds-grid-gutter);
}
.ds-grid > * {
  min-width: 0;
}
.ds-grid--auto {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
}`,
  stack: `.ds-stack {
  display: grid;
  gap: var(--ds-space-16);
  min-width: 0;
}
.ds-stack--compact {
  gap: var(--ds-space-8);
}
.ds-stack--loose {
  gap: var(--ds-space-32);
}`,
  cluster: `.ds-cluster {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ds-space-16);
}
.ds-cluster--between {
  justify-content: space-between;
}`,
  section: `.ds-section {
  padding-block: var(--ds-space-32);
}
.ds-section__title {
  margin: 0 0 var(--ds-space-16);
  font-size: var(--ds-fs-xl);
}`,
  divider: `.ds-divider {
  border: 0;
  border-top: 1px solid var(--ds-ui-border);
  width: 100%;
  margin-block: calc(var(--ds-spacing-unit) * 3);
}`,
  "split-pane": `.ds-split {
  display: grid;
  grid-template-columns: minmax(0, var(--ds-split-start, 40%)) minmax(0, 1fr);
  gap: var(--ds-space-16);
}
@container ds-preview (max-width: 480px) {
  .ds-split {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 480px) {
  .ds-split {
    grid-template-columns: 1fr;
  }
}`,
};
const extraPages = [
  ...guidePages.map((p) => [p.id, p.title, p.description]),
  [
    "z-index",
    "Z-index",
    "레이어 순서는 base → raised → dropdown → sticky → overlay → modal → toast입니다.",
  ],
  [
    "focus-ring",
    "Focus Ring",
    "키보드 포커스는 브랜드색 기반 2px 외곽선과 4px 간격으로 표시합니다.",
  ],
  [
    "disabled-rules",
    "Disabled 규칙",
    "입력·버튼처럼 조작 가능한 요소에만 disabled를 적용합니다. 비활성 요소는 opacity: .5로 구별하고 조작을 막습니다. 정적인 레이아웃에는 적용하지 않습니다.",
  ],
  [
    "theme-bridge",
    "Scope / Token Bridge",
    "스코프·브랜드·Light/Dark를 서로 독립적으로 조합합니다. 문서 UI에는 제품 스코프를 적용하지 않습니다.",
  ],
];
// 토큰 비교 표 마크업 생성
const table = (headers, rows) =>
  `<div class="table-wrap"><table class="token-table"><thead><tr>${headers.map((v) => `<th scope="col">${esc(v)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
// 컴포넌트별 코드 예제 구성
export function codeExamplesFor(entry) {
  const item = entry.implementation;
  const markup = item.markup
    .replaceAll(' class="docs-demo-box"', "")
    .replaceAll("{{id}}", "example-main")
    .trim();
  const css = `/* tokens.css, components.css, theme.css 순서로 불러옵니다. */\n/* 화면 밀도는 .client-theme / .admin-theme, 색상 모드는 data-color-mode로 설정합니다. */\n${item.css || primitiveCss[entry.key]}\n/* 화면 밀도 연결과 의미 색상 토큰은 components.css와 theme.css에서 정의합니다. */`;
  const js =
    item.script ||
    (entry.key === "split-pane"
      ? `document.querySelector('[data-layout-split]').addEventListener('input', event => {\n  document.querySelector('.ds-split').style.setProperty('--ds-split-start', event.target.value + '%');\n});`
      : "// 네이티브 HTML + CSS로 동작합니다. 별도 JavaScript가 필요하지 않습니다.");
  const codeExamples = [
    ["HTML", markup],
    ["CSS", css],
  ];
  const compact = ["button", "link", "fab", "back-to-top"].includes(entry.key);
  if (!compact || entry.key === "back-to-top") codeExamples.push(["JavaScript", js]);
  return { codeExamples, title: compact ? "4. 코드 예시" : "7. Code" };
}

const componentTokenGuide = `
  <section class="docs-block">
    <h2>공통 토큰과 컴포넌트 전용 토큰</h2>
    <p>Card, Input, Button처럼 여러 컴포넌트에 같은 기준을 적용하려면 공통 토큰을 직접 사용하세요. 예를 들어 버튼의 기본 모서리에 공통 반경을 쓰려면 <code>border-radius: var(--ds-radius-sm)</code>으로 지정합니다.</p>
    <p>특정 컴포넌트만 따로 조정해야 할 때는 <code>--ds-컴포넌트명-속성</code> 형식으로 전용 토큰을 추가하세요. 컴포넌트 CSS에서 전용 토큰을 참조하고 기존 공통 토큰을 기본값으로 두면, 테마에서는 바꾸려는 컴포넌트의 토큰만 덮어쓸 수 있습니다.</p>
    <p>아래는 모서리 반경을 개별 조정하는 예시입니다. 같은 방식으로 여백이나 높이도 별도로 조정할 수 있습니다.</p>
    <pre class="code-block"><code>${esc(`/* 컴포넌트 CSS에 전용 토큰을 연결하는 예시 */
.ds-card {
border-radius: var(--ds-card-radius, var(--ds-component-radius));
}

.ds-input {
border-radius: var(--ds-input-radius, var(--ds-control-radius));
}

.ds-button {
border-radius: var(--ds-button-radius, var(--ds-radius-sm));
}

/* Client 영역에서 버튼만 더 둥글게 조정 */
.client-theme {
--ds-button-radius: var(--ds-radius-md);
}`)}</code></pre>
  </section>`;
const guides = extraPages.map(([id, title, description]) => {
  const guide = guidePages.find((p) => p.id === id);
  if (guide) return { id, title, description, body: guide.body, status: "Beta" };
  const tokens =
    id === "z-index"
      ? [
          "--ds-z-base",
          "--ds-z-raised",
          "--ds-z-dropdown",
          "--ds-z-sticky",
          "--ds-z-overlay",
          "--ds-z-modal",
          "--ds-z-toast",
        ]
      : id === "focus-ring"
        ? ["--ds-color-focus", "--ds-border-width-md", "--ds-focus-offset"]
        : [];
  const bridge = `${table(
    ["축", "설정", "영향"],
    [
      ["Scope", ".client-theme / .admin-theme", "폰트·간격·컨트롤 높이·라디우스·그림자 강도"],
      ["Brand", ":root의 --ds-color-primary", "hover·active·subtle·border·focus·link·선택·chart-1"],
      ["Mode", 'data-color-mode="light" / "dark"', "배경·표면·텍스트·테두리·의미색 명도"],
    ],
  )}<h2>기본 밀도</h2>${table(
    ["토큰", "Client", "Admin"],
    [
      ["--ds-base-font-size", "1rem", "0.875rem"],
      ["--ds-spacing-unit", "0.5rem", "0.25rem"],
      ["--ds-space-16", "1rem", "0.5rem"],
      ["--ds-fs-lg", "1.25rem", "1.09375rem"],
      ["--ds-control-height-md", "44px", "36px"],
      ["--ds-component-radius", "radius-lg", "radius-md"],
      ["--ds-control-radius", "radius-md (8px)", "radius-sm (4px)"],
      ["--ds-component-elevation", "shadow-md", "shadow-sm"],
    ],
  )}<h2>고정 의미 색상</h2><p>success · warning · danger · info는 --ds-semantic-* 토큰으로 관리합니다. 각 색상은 --ds-status-*-subtle / border / hover와 --ds-on-*를 제공합니다. Warning 위에는 어두운 글자색을 사용합니다. 상태 메시지는 아이콘과 텍스트를 병행하세요. Chart 1만 브랜드에 연동되고 2~5는 독립 팔레트입니다.</p><p>로드 순서: tokens.css → components.css → theme.css. 프리뷰 바깥에 data-color-mode를, 안쪽에 스코프 클래스를 적용합니다. 중첩된 Client/Admin도 간격 파생 토큰을 각각 다시 계산합니다.</p>`;
  return {
    id,
    title,
    description,
    body:
      id === "theme-bridge"
        ? bridge + componentTokenGuide
        : tokens.length
          ? table(
              ["토큰", "기본값"],
              tokens.map((t) => [
                t,
                getComputedStyle(document.documentElement).getPropertyValue(t).trim(),
              ]),
            )
          : `<p class="docs-note">${id === "disabled-rules" ? "비활성·오류·로딩 상태는 2단계부터 입력·액션 컴포넌트별로 구현합니다." : "문서 상세 내용은 8단계에서 제공합니다."}</p>`,
    status: tokens.length || ["disabled-rules", "theme-bridge"].includes(id) ? "Beta" : "Planned",
  };
});

export { entries, groups, guides };
