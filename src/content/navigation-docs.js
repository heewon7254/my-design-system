// 레이어와 탐색 예제 정의
const DS_NAV_DOCS = (() => {
  /* 두 테마에서 사용하는 브라우저 기본 레이어와 탐색 예제입니다. */
  // 예제 버튼 마크업 생성
  const btn = (label, attrs = "", variant = "") =>
    `<button type="button" class="ds-button ${variant}" ${attrs}>${label}</button>`;
  const x =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  const chevron =
    '<svg class="ds-disclosure-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  // 레이어 마크업 생성
  function layer(name, title, body, modifier = "", form = false, lightDismiss = false) {
    return `<div class="ds-stack" data-ui-demo>${btn(title, `data-ui-layer-open="{{id}}-${name}" aria-haspopup="dialog"`, "ds-button--outline")}<dialog class="ds-dialog ds-layer ${modifier}" id="{{id}}-${name}" data-ui-dialog ${lightDismiss ? "data-ui-light-dismiss" : ""} aria-labelledby="{{id}}-${name}-title" aria-describedby="{{id}}-${name}-description"><header class="ds-layer__header"><h3 id="{{id}}-${name}-title">${title}</h3>${btn(x, 'data-ui-layer-close aria-label="레이어 닫기"', "ds-layer__close")}</header><div class="ds-layer__body"><p class="ds-help" id="{{id}}-${name}-description">${modifier.includes("sheet") ? "필요한 옵션을 선택하고 적용하세요." : modifier.includes("drawer") ? "현재 화면을 유지하면서 상세 정보를 확인하세요." : "내용을 확인한 뒤 변경사항을 적용하세요."}</p>${form ? '<form class="ds-form" data-ds-validate data-ui-layer-form>' : ""}${body}${form ? `<footer class="ds-layer__actions">${btn("취소", "data-ui-layer-close", "ds-button--outline ds-button--neutral")}<button type="submit" class="ds-button">적용</button></footer></form>` : ""}</div>${form ? "" : `<footer class="ds-layer__actions">${btn("닫기", "data-ui-layer-close", "ds-button--outline ds-button--neutral")}</footer>`}</dialog><p class="ds-help" data-ui-result role="status"></p></div>`;
  }
  const field =
    '<div class="ds-field"><label for="{{id}}-project-name">프로젝트 이름 *</label><input class="ds-input" id="{{id}}-project-name" name="project" required value="디자인 시스템" autofocus data-ds-label="프로젝트 이름"></div>';
  // 메뉴 마크업 생성
  function menu(name = "menu", context = false) {
    const trigger = btn(
      `더보기 ${chevron}`,
      `id="{{id}}-${name}-trigger" data-ui-menu-trigger="{{id}}-${name}" aria-controls="{{id}}-${name}" aria-haspopup="menu" aria-expanded="false"`,
      "ds-button--outline ds-button--neutral",
    );
    return `<div class="ds-stack" data-ui-demo>${context ? `<div class="ds-context-zone" data-ui-context="{{id}}-${name}" tabindex="0" role="group" aria-label="프로젝트 작업 영역"><strong>디자인 시스템 프로젝트</strong><p>우클릭 또는 Shift+F10으로 작업 메뉴를 여세요.</p>${trigger}</div>` : trigger}<div class="ds-menu ds-command-menu" id="{{id}}-${name}" popover="auto" role="menu" aria-labelledby="{{id}}-${name}-trigger" data-ui-menu><button type="button" role="menuitem" tabindex="-1" data-ui-menu-action="details">상세 보기</button><button type="button" role="menuitem" tabindex="-1" data-ui-menu-action="rename">이름 변경</button><button type="button" role="menuitem" tabindex="-1" disabled>공유 · 권한 없음</button><hr class="ds-divider" role="separator"><button type="button" role="menuitem" tabindex="-1" data-ui-menu-action="archive">보관하기</button></div><p class="ds-help" data-ui-result role="status"></p></div>`;
  }
  // 탭 마크업 생성
  function tabs(name = "tabs", vertical = false, manual = false) {
    return `<div class="ds-tabset ${vertical ? "ds-tabset--vertical" : ""}" data-ui-tabs ${manual ? 'data-ui-activation="manual"' : ""}><div class="ds-tabs ds-tablist" role="tablist" aria-label="프로젝트 정보" aria-orientation="${vertical ? "vertical" : "horizontal"}"><button type="button" class="ds-tab" role="tab" id="{{id}}-${name}-a" aria-controls="{{id}}-${name}-panel-a" aria-selected="true">개요</button><button type="button" class="ds-tab" role="tab" id="{{id}}-${name}-b" aria-controls="{{id}}-${name}-panel-b" aria-selected="false" tabindex="-1">활동</button><button type="button" class="ds-tab" role="tab" id="{{id}}-${name}-c" aria-controls="{{id}}-${name}-panel-c" aria-selected="false" tabindex="-1">설정</button><button type="button" class="ds-tab" role="tab" aria-selected="false" tabindex="-1" disabled>통계 · 준비 중</button></div><section class="ds-tabpanel" role="tabpanel" tabindex="0" id="{{id}}-${name}-panel-a" aria-labelledby="{{id}}-${name}-a"><h3>프로젝트 개요</h3><p>토큰과 컴포넌트로 일관된 화면을 구성합니다.</p></section><section class="ds-tabpanel" role="tabpanel" tabindex="0" id="{{id}}-${name}-panel-b" aria-labelledby="{{id}}-${name}-b" hidden><h3>최근 활동</h3><p>컴포넌트 가이드를 업데이트했습니다.</p></section><section class="ds-tabpanel" role="tabpanel" tabindex="0" id="{{id}}-${name}-panel-c" aria-labelledby="{{id}}-${name}-c" hidden><label class="ds-check"><input class="ds-switch" type="checkbox" role="switch">프로젝트 알림</label></section></div>`;
  }
  // 접기 영역 마크업 생성
  const details = (title, body, open = false) =>
    `<details class="ds-accordion" ${open ? "open" : ""}><summary>${title}${chevron}</summary><div class="ds-accordion__body">${body}</div></details>`;
  const crumb = '<span class="ds-breadcrumb__separator" aria-hidden="true">/</span>';
  // 페이지 이동 마크업 생성
  function pager(name = "pager", items = 23, size = 5) {
    return `<div class="ds-stack" data-ui-pager><script type="application/json" data-ui-page-items>${JSON.stringify(Array.from({ length: items }, (_, i) => `프로젝트 ${String(i + 1).padStart(2, "0")}`))}</script><header class="ds-pagination-header"><span class="ds-help" data-ui-page-status role="status"></span><div class="ds-field ds-field--inline"><label for="{{id}}-${name}-size">페이지당</label><select class="ds-select ds-select--sm" data-ui-page-size id="{{id}}-${name}-size"><option value="5" ${size === 5 ? "selected" : ""}>5개</option><option value="10" ${size === 10 ? "selected" : ""}>10개</option></select></div></header><ul class="ds-list ds-list--plain ds-page-results" data-ui-page-output></ul><nav class="ds-pagination" aria-label="프로젝트 목록 페이지"><div class="ds-cluster" data-ui-page-buttons></div></nav></div>`;
  }
  const runtime = {
    runtime: "layers.js",
    script:
      '// HTML은 forms.js와 layers.js를 연결합니다.\nwindow.DSLayers.init(document);\n\n// 제품 데이터로 교체할 때:\n// DSLayers.setItems(document.querySelector("[data-ui-pager]"), ["항목 1", "항목 2"]);\n// ds:tab-change / ds:menu-select / ds:page-change 이벤트로 제품 로직을 연결하세요.',
  };
  const tokens = [
    "--ds-component-radius",
    "--ds-component-padding",
    "--ds-control-radius",
    "--ds-ui-surface",
    "--ds-ui-text",
    "--ds-ui-border",
    "--ds-color-focus",
  ];
  return {
    modal: {
      ...runtime,
      description: "중요한 정보나 짧은 작업에 집중하도록 네이티브 Dialog를 엽니다.",
      className: "ds-layer",
      tokens: [...tokens, "--ds-z-modal"],
      markup: layer("edit", "프로젝트 편집", field, "", true),
      variant: layer(
        "confirm",
        "변경사항 확인",
        "<p>작성한 내용을 검토하고 다음 단계로 진행하세요.</p>",
      ),
      states:
        "<p>닫힘 → 열림 → 입력 오류 또는 적용 → 닫힘. 필수값을 비우고 적용하면 입력 아래 오류를 표시합니다. 취소·Escape 후 원래 버튼으로 돌아갑니다.</p>",
      stateGuide:
        "showModal()로 배경을 비활성화하고 포커스를 레이어 안에 유지합니다. Modal은 배경 클릭으로 닫지 않습니다. 닫을 때 트리거가 여전히 보이면 포커스를 복귀시킵니다.",
      anatomy: [
        'Trigger: aria-haspopup="dialog" 버튼',
        "Dialog: 제목·설명과 네이티브 모달 동작",
        "Header: 제목 + gray 원형 X",
        "Body / Actions: 입력·도움말·취소·적용",
      ],
      a11y: "제목과 설명을 aria-labelledby·aria-describedby로 연결합니다. 포커스는 첫 입력 또는 닫기로 이동하고 Escape로 나갈 수 있습니다. 같은 화면에서 모달을 중첩하지 마세요.",
      do: "현재 맥락에서 끝낼 수 있는 짧은 작업에 사용하세요.",
      dont: "전체 화면 업무나 장시간 편집을 모달에 넣거나 배경 클릭으로 입력을 잃게 하지 마세요.",
      related: ["bottom-sheet", "drawer", "form-layout"],
      css: `.ds-layer {
  padding: 0;
  overflow: auto;
  max-height: calc(100dvh - 2rem);
  background: var(--ds-ui-surface);
  border-radius: var(--ds-component-radius);
}
.ds-layer__header,
.ds-layer__body,
.ds-layer__actions {
  padding: var(--ds-space-24);
}`,
    },
    "bottom-sheet": {
      ...runtime,
      description:
        "화면 하단에서 짧은 옵션 선택을 제공합니다. 네이티브 Dialog로 포커스를 관리합니다.",
      className: "ds-dialog--sheet",
      tokens,
      markup: layer(
        "filter",
        "표시 옵션",
        '<fieldset class="ds-fieldset"><legend>목록 보기</legend><label class="ds-check"><input type="radio" name="{{id}}-view" value="all" checked autofocus>전체 프로젝트</label><label class="ds-check"><input type="radio" name="{{id}}-view" value="active">진행 중인 프로젝트</label></fieldset>',
        "ds-dialog--sheet",
        true,
        true,
      ),
      variant: layer(
        "sheet-info",
        "추가 정보",
        "<p>필요한 옵션을 짧고 명확하게 제시합니다.</p>",
        "ds-dialog--sheet",
        false,
        true,
      ),
      states:
        "<p>열림·적용·취소를 제공합니다. Escape·닫기·바깥 클릭으로 닫을 수 있습니다. 끌어서 닫는 동작을 필수 조작으로 사용하지 않습니다.</p>",
      stateGuide:
        "하단에 붙이고 safe-area 여백을 확보합니다. 긴 내용은 레이어 내부에서 스크롤합니다. 모바일 전용 필터·정렬 화면 조합은 5단계에서 확장합니다.",
      anatomy: [
        "Trigger: 옵션 선택 버튼",
        "Sheet: 하단 정렬 Dialog",
        "Header / Body / Actions: 제목·옵션·적용",
      ],
      a11y: "키보드만으로 옵션을 선택하고 닫을 수 있습니다. 장식용 손잡이는 접근성 트리에 넣지 않습니다. 현재 선택값과 적용 버튼을 명확히 제공합니다.",
      do: "선택지가 적고 짧은 보조 작업에 사용하세요.",
      dont: "스와이프만으로 닫게 하거나 중요한 내용을 화면 아래에 숨기지 마세요.",
      related: ["modal", "select", "selection"],
      css: `.ds-dialog--sheet {
  margin: auto auto 0;
  width: min(36rem, 100%);
  border-radius: var(--ds-component-radius) var(--ds-component-radius) 0 0;
}`,
    },
    drawer: {
      ...runtime,
      description: "현재 화면을 유지하면서 측면에서 상세 정보와 보조 작업을 제공합니다.",
      className: "ds-dialog--drawer",
      tokens,
      markup: layer(
        "detail",
        "프로젝트 상세",
        '<dl class="ds-description"><dt>이름</dt><dd>디자인 시스템</dd><dt>담당자</dt><dd>김민수</dd><dt>상태</dt><dd>진행 중</dd></dl><p>상세 내용이 길어져도 패널 내부에서 스크롤합니다.</p>',
        "ds-dialog--drawer",
        false,
        true,
      ),
      variant: layer(
        "drawer-edit",
        "담당자 수정",
        '<div class="ds-field"><label for="{{id}}-owner">담당자 *</label><input class="ds-input" id="{{id}}-owner" name="owner" required value="김민수" autofocus data-ds-label="담당자"></div>',
        "ds-dialog--drawer",
        true,
      ),
      states:
        "<p>조회·편집·닫힘을 제공합니다. 편집 예제는 바깥 클릭으로 닫지 않고, 조회 예제는 바깥 클릭도 지원합니다.</p>",
      stateGuide:
        "큰 화면에서는 오른쪽 패널, 작은 화면에서는 화면 너비에 맞춰 표시합니다. 전체 내용은 패널 내부에서 접근할 수 있습니다.",
      anatomy: [
        "Drawer: 측면 Dialog",
        "Header: 제목과 닫기",
        "Scrollable body: 상세 정보·입력",
        "Footer: 닫기 또는 적용",
      ],
      a11y: "이 예제는 배경을 비활성화하는 modal Drawer입니다. 배경과 함께 조작하는 비모달 패널과 구분합니다. Escape와 포커스 복귀를 지원합니다.",
      do: "목록 맥락을 유지하는 상세 조회·짧은 수정에 사용하세요.",
      dont: "비모달처럼 보이게 하면서 배경 조작을 막거나 화면 바깥에 닫기를 배치하지 마세요.",
      related: ["modal", "card", "list"],
      css: `.ds-dialog--drawer {
  margin: 0 0 0 auto;
  width: min(28rem, 100%);
  height: 100dvh;
  max-height: 100dvh;
  border-radius: var(--ds-component-radius) 0 0 var(--ds-component-radius);
}`,
    },
    dropdown: {
      ...runtime,
      description: "버튼 옆에서 작업 메뉴 또는 짧은 보조 콘텐츠를 엽니다.",
      className: "ds-command-menu",
      tokens: [...tokens, "--ds-z-dropdown"],
      markup: menu(),
      variant: `<div class="ds-stack" data-ui-demo>${btn("공유 안내", 'id="{{id}}-popover-trigger" data-ui-popover-trigger="{{id}}-popover" aria-controls="{{id}}-popover" aria-expanded="false"', "ds-button--outline ds-button--neutral")}<section class="ds-content-popover" id="{{id}}-popover" popover="auto" aria-labelledby="{{id}}-popover-title"><h3 id="{{id}}-popover-title">프로젝트 공유</h3><p>담당자에게 프로젝트 이름과 공개 범위를 확인하세요.</p><a class="ds-link" href="#component-form-layout">입력 가이드 보기</a></section></div>`,
      states:
        "<p>열림·닫힘·비활성 메뉴 항목을 제공합니다. 위/아래·Home/End로 이동하고 Enter/Space로 선택합니다. 메뉴는 Tab·Escape·바깥 클릭으로 닫힙니다.</p>",
      stateGuide:
        '작업 메뉴만 role="menu"를 사용합니다. 일반 안내 Popover는 문서 콘텐츠이며 메뉴 키보드 모델을 적용하지 않습니다. 위치는 화면 경계를 넘지 않도록 조정합니다.',
      anatomy: [
        "Trigger: aria-expanded / aria-haspopup",
        'Menu: 네이티브 auto popover + role="menu"',
        "Items: menuitem + 비활성·구분선",
        "Content Popover: 일반 문서 콘텐츠",
      ],
      a11y: "메뉴의 포커스는 항목 간에 이동합니다. Escape·작업 선택 시 트리거로 복귀하고 Tab·바깥 클릭은 사용자 이동을 방해하지 않습니다. 메뉴 선택 예제는 제품 작업을 수행하지 않고 선택 이벤트를 제공합니다.",
      do: "작업 메뉴와 일반 콘텐츠 Popover를 구분하세요.",
      dont: "Popover 안에 모든 콘텐츠를 메뉴 역할로 감싸거나 비활성 항목에 포커스를 보내지 마세요.",
      related: ["context-menu", "tooltip", "button"],
      css: `.ds-command-menu[popover] {
  position: fixed;
  inset: auto;
  margin: 0;
  padding: 6px;
  border-radius: var(--ds-control-radius);
  background: var(--ds-ui-surface);
}
.ds-command-menu [role="menuitem"] {
  width: 100%;
  text-align: start;
}`,
    },
    "context-menu": {
      ...runtime,
      description:
        "항목의 관련 작업을 우클릭과 키보드로 제공합니다. 눈에 보이는 더보기 버튼도 함께 둡니다.",
      className: "ds-context-zone",
      tokens,
      markup: menu("context", true),
      variant: menu("context-compact", true),
      states:
        "<p>우클릭: 포인터 위치에 표시 · Shift+F10/ContextMenu 키: 영역 옆에 표시 · 더보기: 일반 메뉴와 같은 동작.</p>",
      stateGuide:
        "메뉴가 없는 영역의 기본 우클릭 동작은 막지 않습니다. Context Menu는 보조 경로이며 필수 작업을 여기에만 숨기지 않습니다.",
      anatomy: [
        "Context target: 이름과 포커스가 있는 항목",
        "Visible trigger: 더보기 버튼",
        "Menu: 일반 작업 메뉴와 동일",
      ],
      a11y: "Shift+F10과 더보기 버튼으로 같은 작업에 접근합니다. 키보드로 열고 닫으면 원래 영역으로 돌아갑니다.",
      do: "메뉴가 적용되는 항목과 작업을 명확히 하세요.",
      dont: "브라우저 전체의 기본 우클릭을 막거나 터치·키보드 사용자를 제외하지 마세요.",
      related: ["dropdown", "list", "table"],
      css: `.ds-context-zone {
  display: grid;
  gap: var(--ds-space-16);
  padding: var(--ds-space-24);
  border: 1px dashed var(--ds-ui-border);
  border-radius: var(--ds-component-radius);
}`,
    },
    tabs: {
      ...runtime,
      description:
        "같은 맥락의 콘텐츠를 탭으로 전환합니다. 자동 활성화와 수동 활성화를 구분합니다.",
      className: "ds-tabset",
      tokens: ["--ds-color-action", "--ds-color-subtle", "--ds-ui-border", "--ds-space-16"],
      markup: tabs(),
      variant: tabs("vertical", true),
      states: tabs("manual", false, true),
      stateGuide:
        "기본은 방향키 이동과 동시에 활성화합니다. States 예제는 수동 모드로, 방향키는 포커스만 옮기고 Enter/Space로 활성화합니다. 비활성 탭은 건너뜁니다.",
      anatomy: [
        "Tablist: 방향과 접근 가능한 이름",
        "Tab: aria-selected / aria-controls",
        'Panel: role="tabpanel" / aria-labelledby',
      ],
      a11y: "탭 하나만 Tab 순서에 두고 방향키·Home/End로 이동합니다. 수직 탭에는 위/아래, 수평 탭에는 좌/우를 사용합니다. URL 이동에는 링크를 사용하고 탭으로 위장하지 않습니다.",
      do: "빠르게 바뀌는 짧은 콘텐츠는 자동 모드, 로딩이 필요한 콘텐츠는 수동 모드를 사용하세요.",
      dont: "포커스와 선택 상태를 혼동하거나 숨긴 패널을 키보드로 접근하게 두지 마세요.",
      related: ["accordion", "breadcrumb", "pagination"],
      css: `.ds-tablist {
  display: flex;
  border-bottom: 1px solid var(--ds-ui-border);
}
.ds-tab[aria-selected="true"] {
  color: var(--ds-color-action);
  box-shadow: inset 0 -2px var(--ds-color-action);
}
.ds-tabpanel {
  padding: var(--ds-space-16);
}`,
    },
    accordion: {
      ...runtime,
      description:
        "관련 설명을 펼치고 접습니다. 네이티브 Details·Summary로 키보드 동작을 유지합니다.",
      className: "ds-accordion",
      tokens,
      markup: `<div class="ds-accordion-group">${details("어떤 화면에서 사용할 수 있나요?", "<p>Client와 Admin 모두 같은 마크업을 사용합니다.</p>", true)}${details("테마는 어떻게 바꾸나요?", "<p>Palette에서 색상을 선택하고 테마를 적용하세요.</p>")}</div>`,
      variant: `<div class="ds-accordion-group" data-ui-accordion="single">${details("한 번에 하나씩 열기 · 첫 번째", "<p>다른 항목을 열면 현재 항목은 닫힙니다.</p>", true)}${details("한 번에 하나씩 열기 · 두 번째", "<p>키보드와 마우스에서 동일하게 동작합니다.</p>")}</div>`,
      states: `<div class="ds-accordion-group">${details("열린 상태", "<p>내용이 표시됩니다.</p>", true)}${details("닫힌 상태", "<p>열어서 확인할 수 있습니다.</p>")}</div>`,
      stateGuide:
        "기본은 여러 항목을 함께 열 수 있습니다. 단일 열림 그룹은 한 번에 하나만 유지합니다. Summary에는 가짜 disabled 상태를 부여하지 않습니다.",
      anatomy: ["Details: 열림 상태", "Summary: 제목과 장식 화살표", "Body: 관련 콘텐츠"],
      a11y: "Enter/Space로 조작합니다. Summary 안에 버튼·링크를 중첩하지 마세요. 네이티브 역할과 상태를 중복 지정하지 않습니다.",
      do: "독립된 주제별로 제목을 명확히 구분하세요.",
      dont: "필수 오류나 지금 읽어야 하는 안내를 접힌 내용 안에만 숨기지 마세요.",
      related: ["tabs", "list", "card"],
      css: `.ds-accordion {
  border: 1px solid var(--ds-ui-border);
  border-radius: var(--ds-control-radius);
}
.ds-accordion summary {
  display: flex;
  justify-content: space-between;
  padding: var(--ds-space-16);
  cursor: pointer;
}`,
    },
    breadcrumb: {
      description: "정보 구조 안의 현재 위치와 상위 경로를 보여줍니다.",
      className: "ds-breadcrumb",
      tokens: ["--ds-fs-sm", "--ds-ui-muted", "--ds-ui-text", "--ds-space-8"],
      markup: `<nav class="ds-breadcrumb" aria-label="현재 위치"><ol><li><a href="#getting-started">홈</a></li><li>${crumb}<a href="#component-card">프로젝트</a></li><li>${crumb}<span aria-current="page">디자인 시스템</span></li></ol></nav>`,
      variant: `<nav class="ds-breadcrumb" aria-label="짧은 경로"><ol><li><a href="#getting-started">홈</a></li><li>${crumb}<span aria-current="page">프로젝트</span></li></ol></nav>`,
      states: `<nav class="ds-breadcrumb" aria-label="긴 경로"><ol><li><a href="#getting-started">워크스페이스</a></li><li>${crumb}<a href="#component-card">제품 디자인 프로젝트</a></li><li>${crumb}<span aria-current="page">현재 페이지 이름이 긴 경우 자연스럽게 줄바꿈합니다.</span></li></ol></nav>`,
      stateGuide:
        '상위 경로는 링크, 현재 위치는 aria-current="page"인 텍스트로 표시합니다. 경로는 길어지면 줄바꿈하고 현재 위치를 숨기지 않습니다.',
      anatomy: [
        "Nav: 현재 위치 안내",
        "Ol / Li: 상위 경로 순서",
        "Current: 현재 페이지",
        "Separator: aria-hidden 장식",
      ],
      a11y: "현재 페이지에 자기 자신으로 이동하는 링크를 반복하지 마세요. 화면의 뒤로가기 이력과 정보 구조 경로를 혼동하지 않습니다.",
      do: "실제 상위 경로를 일관되게 제공하세요.",
      dont: "구분 기호만 읽히게 하거나 현재 위치를 색상만으로 표시하지 마세요.",
      related: ["tabs", "pagination", "link"],
      css: `.ds-breadcrumb ol {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-8);
  margin: 0;
  padding: 0;
  list-style: none;
}
.ds-breadcrumb [aria-current="page"] {
  color: var(--ds-ui-text);
}`,
    },
    pagination: {
      ...runtime,
      description:
        "목록을 페이지로 나누고 페이지당 표시 개수를 선택합니다. 현재 페이지와 전체 범위를 안내합니다.",
      className: "ds-pagination",
      tokens: [
        "--ds-control-height-sm",
        "--ds-control-radius",
        "--ds-color-action",
        "--ds-ui-border",
        "--ds-space-8",
      ],
      markup: pager(),
      variant: pager("small", 8),
      states: pager("empty", 0),
      stateGuide:
        "처음·마지막 페이지에서는 이전·다음 버튼을 비활성화합니다. 페이지 크기 변경 시 첫 페이지로 돌아가고 총 개수와 표시 범위를 갱신합니다. Load More·무한 스크롤 변형은 Client 단계에서 확장합니다.",
      anatomy: [
        "Results: 현재 페이지의 항목",
        "Controls: 이전·번호·다음",
        "Size selector: 페이지당 개수",
        "Status: 전체 개수와 현재 범위",
      ],
      a11y: '현재 번호에는 aria-current="page"를 사용하고 버튼 이름에 페이지를 명시합니다. 갱신 결과는 간결하게 알리며 포커스를 목록 시작으로 강제로 이동하지 않습니다. 단순 목록 페이지 전환에는 Tab·Enter·Space를 사용합니다.',
      do: "페이지 위치와 결과 범위를 함께 표시하세요.",
      dont: "마지막 페이지 다음으로 이동시키거나 페이지 크기 변경 후 유효하지 않은 번호를 유지하지 마세요.",
      related: ["table", "list", "empty"],
      css: `.ds-pagination button {
  min-width: var(--ds-control-height-sm);
}
.ds-pagination [aria-current="page"] {
  color: var(--ds-on-action);
  background: var(--ds-color-action);
}`,
    },
  };
})();

export default DS_NAV_DOCS;
