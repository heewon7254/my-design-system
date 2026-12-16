// 관리자 도구 예제 정의
const DS_ADMIN_DOCS = (() => {
  /* 관리자 기능의 문서와 독립 실행 예제입니다. */
  // 예제 버튼 마크업 생성
  const b = (text, attrs = "", variant = "ds-button--outline ds-button--neutral") =>
    `<button type="button" class="ds-button ${variant}" ${attrs}>${text}</button>`;
  // 닫기 아이콘 생성
  const close = () =>
    b(DSFeedback.closeIcon, 'data-ui-layer-close aria-label="닫기"', "ds-layer__close");
  // 상태 안내 마크업 생성
  const status = () => '<p class="ds-help" role="status" data-admin-status></p>';
  // 지표 카드 마크업 생성
  const metrics = () =>
    `<div class="ds-admin-metrics"><article class="ds-admin-metric"><span>전체 프로젝트</span><strong>128</strong><small>이번 달 신규 12개</small></article><article class="ds-admin-metric"><span>진행 중</span><strong>42</strong><small>전체의 32.8%</small></article><article class="ds-admin-metric"><span>완료율</span><strong>87.5<span>%</span></strong><small>지난달보다 3.2%p 증가</small></article></div>`;
  // 차트 마크업 생성
  const chart = () =>
    `<figure class="ds-admin-chart" data-admin-chart><figcaption class="ds-admin-heading"><div><h3>월별 완료 프로젝트</h3><p class="ds-help">2026년 · 단위: 개</p></div><div class="ds-field"><label for="{{id}}-period">조회 기간</label><select class="ds-select ds-select--sm" id="{{id}}-period" data-admin-chart-period><option value="6">최근 6개월</option><option value="3">최근 3개월</option></select></div></figcaption><div class="ds-admin-bars" data-admin-bars aria-hidden="true"></div><p class="ds-help" role="status" data-admin-chart-summary></p><details class="ds-admin-data"><summary>차트 데이터 표로 보기</summary><table class="ds-table"><caption class="ds-visually-hidden">월별 완료 수</caption><thead><tr><th scope="col">월</th><th scope="col">완료 프로젝트</th></tr></thead><tbody data-admin-chart-data></tbody></table></details></figure>`;
  // 데이터 작업대 마크업 생성
  function workbench(mode = "full", empty = false) {
    const full = mode === "full";
    const filter = full || ["filter", "saved"].includes(mode);
    const selection = full || mode === "bulk";
    const columns = full || mode === "columns";
    return `<section class="ds-admin-workbench" data-admin-table data-mode="${mode}" ${empty ? "data-empty" : ""}><header class="ds-admin-heading"><div><h3>프로젝트 관리</h3><p class="ds-help">로컬 예제 데이터 · 변경은 현재 미리보기에서만 유지됩니다.</p></div>${
      columns
        ? `<details class="ds-admin-columns"><summary>표시 열 설정</summary><div class="ds-admin-column-options"><label class="ds-check"><input type="checkbox" checked disabled>프로젝트 (필수)</label>${[
            ["owner", "담당자"],
            ["status", "상태"],
            ["date", "수정일"],
          ]
            .map(
              ([key, label]) =>
                `<label class="ds-check"><input type="checkbox" checked data-admin-column="${key}">${label}</label>`,
            )
            .join("")}</div></details>`
        : ""
    }</header>${filter ? `<form class="ds-admin-filters" data-admin-filter><div class="ds-field"><label for="{{id}}-keyword">프로젝트·담당자 검색</label><input class="ds-input ds-input--sm" id="{{id}}-keyword" name="query" type="search" maxlength="80" placeholder="이름 입력"></div><div class="ds-field"><label for="{{id}}-state">진행 상태</label><select class="ds-select ds-select--sm" id="{{id}}-state" name="status"><option value="all">전체 상태</option><option value="active">진행 중</option><option value="review">검토 중</option><option value="done">완료</option><option value="archived">보관됨</option></select></div><button class="ds-button ds-button--sm" type="submit">검색 적용</button><button class="ds-button ds-button--outline ds-button--neutral ds-button--sm" type="reset">초기화</button></form><p class="ds-help" data-admin-filter-description></p>` : ""}${full || mode === "saved" ? `<form class="ds-admin-saved" data-admin-save-view><label class="ds-visually-hidden" for="{{id}}-view-name">현재 조건 이름</label><input class="ds-input ds-input--sm" id="{{id}}-view-name" name="viewName" placeholder="현재 조건 이름" maxlength="20" required><button class="ds-button ds-button--sm ds-button--outline ds-button--neutral" type="submit">조건 저장</button><div class="ds-field ds-field--inline"><label for="{{id}}-saved">저장한 보기</label><select id="{{id}}-saved" class="ds-select ds-select--sm" data-admin-saved-views><option value="">선택하세요</option></select></div>${b("선택 보기 삭제", "data-admin-delete-view disabled", "ds-button--sm ds-button--text ds-button--neutral")}</form>` : ""}${selection ? `<div class="ds-admin-bulk" data-admin-bulk><strong data-admin-selection-count>0개 선택</strong><div class="ds-cluster">${b("선택 항목 보관", "data-admin-archive disabled", "ds-button--sm ds-button--outline ds-button--neutral")}${b("선택 해제", "data-admin-clear-selection disabled", "ds-button--sm ds-button--text ds-button--neutral")}</div></div>` : ""}<div class="ds-table-wrap ds-admin-table-scroll" tabindex="0" role="region" aria-label="프로젝트 목록 · 가로 스크롤"><table class="ds-table ds-table--dense"><caption class="ds-visually-hidden">프로젝트 목록</caption><thead><tr>${selection ? '<th scope="col" class="ds-admin-select-cell"><label class="ds-check ds-admin-check-target"><input type="checkbox" data-admin-select-page aria-label="현재 페이지 모두 선택"></label></th>' : ""}<th scope="col" aria-sort="ascending">${b("프로젝트 ↕", 'data-admin-sort="name"', "ds-admin-sort")}</th><th scope="col" data-admin-col="owner">${b("담당자 ↕", 'data-admin-sort="owner"', "ds-admin-sort")}</th><th scope="col" data-admin-col="status">상태</th><th scope="col" data-admin-col="date">${b("수정일 ↕", 'data-admin-sort="date"', "ds-admin-sort")}</th></tr></thead><tbody data-admin-rows></tbody></table></div><footer class="ds-admin-pagination"><p class="ds-help" data-admin-table-range></p><div class="ds-cluster"><label class="ds-field ds-field--inline">페이지당<select class="ds-select ds-select--sm" data-admin-page-size aria-label="페이지당 프로젝트"><option value="3">3개</option><option value="5">5개</option><option value="10">10개</option></select></label>${b("이전", 'data-admin-page="-1"', "ds-button--sm ds-button--outline ds-button--neutral")}<span data-admin-page-number></span>${b("다음", 'data-admin-page="1"', "ds-button--sm ds-button--outline ds-button--neutral")}</div></footer>${status()}</section>`;
  }
  // 사이드바 마크업 생성
  const sidebar = () =>
    `<section class="ds-admin-shell" data-admin-shell><header class="ds-admin-shell__header">${b("메뉴 접기", 'data-admin-nav-toggle aria-controls="{{id}}-nav" aria-expanded="true"', "ds-button--sm ds-button--outline ds-button--neutral")}<strong>WORKSPACE</strong><a class="ds-link" href="#component-notification">알림 센터</a></header><div class="ds-admin-shell__layout"><nav id="{{id}}-nav" aria-label="관리 메뉴" class="ds-admin-shell__nav"><span class="ds-admin-nav-caption">업무 공간</span><a href="#component-dashboard">대시보드</a><a href="#component-table-advanced" aria-current="page">프로젝트</a><a href="#component-permissions">권한 관리</a><hr class="ds-divider"><a href="#component-saved-view">저장한 보기</a></nav><div class="ds-admin-shell__content"><span class="ds-help">업무 공간 / 프로젝트</span><h3>프로젝트</h3><p>탐색 영역과 업무 콘텐츠를 분리합니다. 메뉴를 접어 더 넓게 확인하세요.</p>${metrics()}</div></div></section>`;
  // 편집 화면 마크업 생성
  const editor = () =>
    `<div class="ds-admin-editor" data-admin-editor><form class="ds-form" data-ds-validate><h3>프로젝트 등록</h3><div class="ds-field"><label for="{{id}}-project">프로젝트 이름 *</label><input class="ds-input" id="{{id}}-project" name="project" required maxlength="40" data-ds-label="프로젝트 이름"></div><div class="ds-field"><label for="{{id}}-owner">담당자 *</label><input class="ds-input" id="{{id}}-owner" name="owner" required maxlength="30" data-ds-label="담당자"></div><div class="ds-field"><label for="{{id}}-description">설명</label><textarea class="ds-input" id="{{id}}-description" name="description" maxlength="200" rows="3"></textarea></div><div class="ds-cluster"><button class="ds-button" type="submit">예제에 저장</button><button class="ds-button ds-button--outline ds-button--neutral" type="reset">입력 초기화</button></div>${status()}</form><aside class="ds-admin-detail" aria-label="저장한 프로젝트"><h3>저장한 상세 정보</h3><div data-admin-editor-preview><p class="ds-help">저장하면 입력한 내용을 표시합니다.</p></div></aside></div>`;
  // 정렬 목록 마크업 생성
  const sortable = () =>
    `<section class="ds-admin-sortable" data-admin-sortable><h3>대시보드 표시 순서</h3><ol>${["요약 지표", "월별 차트", "최근 프로젝트", "활동 기록"].map((text, i) => `<li><strong>${text}</strong><div class="ds-cluster">${b("↑", `data-admin-move="-1" aria-label="${text} 위로 이동" ${i === 0 ? "disabled" : ""}`, "ds-button--sm ds-button--outline ds-button--neutral")}${b("↓", `data-admin-move="1" aria-label="${text} 아래로 이동" ${i === 3 ? "disabled" : ""}`, "ds-button--sm ds-button--outline ds-button--neutral")}</div></li>`).join("")}</ol>${status()}</section>`;
  // 권한 표 마크업 생성
  const permissions = () =>
    `<section data-admin-permissions class="ds-admin-permissions"><div class="ds-table-wrap"><table class="ds-table"><caption>역할별 프로젝트 권한 · 로컬 편집 예제</caption><thead><tr><th scope="col">권한</th>${["관리자", "편집자", "뷰어"].map((role, c) => `<th scope="col">${role}<br><label class="ds-check"><input type="checkbox" data-admin-permission-all="${c}" aria-label="${role} 권한 모두 선택" ${c === 0 ? "checked disabled" : ""}>전체</label></th>`).join("")}</tr></thead><tbody>${["조회", "등록", "수정", "보관"].map((name, r) => `<tr><th scope="row">${name}</th>${["관리자", "편집자", "뷰어"].map((role, c) => `<td><label class="ds-check ds-admin-check-target"><input type="checkbox" data-admin-permission="${c}" aria-label="${role} ${name} 권한" ${c === 0 || (c === 1 && r < 3) || (c === 2 && r === 0) ? "checked" : ""} ${c === 0 ? "disabled" : ""}></label></td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="ds-help">관리자 권한은 이 예제에서 고정됩니다. 실제 권한 검증은 서버에서 수행해야 합니다.</p>${status()}</section>`;
  // 항목 이동 마크업 생성
  const transfer = () =>
    `<section class="ds-admin-transfer" data-admin-transfer><fieldset><legend>사용 가능한 멤버</legend><div data-admin-transfer-from>${["김민수", "이서연", "박지훈", "최유진"].map((name, i) => `<label class="ds-check"><input type="checkbox" value="${i}" aria-label="${name} 선택">${name}</label>`).join("")}</div></fieldset><div class="ds-admin-transfer__actions">${b("추가 →", 'data-admin-transfer-move="add" disabled', "ds-button--sm ds-button--outline ds-button--neutral")}${b("← 제외", 'data-admin-transfer-move="remove" disabled', "ds-button--sm ds-button--outline ds-button--neutral")}</div><fieldset><legend>배정한 멤버 <span data-admin-assigned-count>0</span>명</legend><div data-admin-transfer-to></div></fieldset>${status()}</section>`;
  // 계층 구조 마크업 생성
  const tree = () =>
    `<section class="ds-admin-tree" data-admin-tree aria-label="프로젝트 폴더"><details open><summary>디자인 시스템</summary><ul><li>${b("Foundation", "data-admin-tree-item", "ds-button--text ds-button--neutral ds-button--sm")}</li><li><details><summary>Components</summary><ul><li>${b("Button", "data-admin-tree-item", "ds-button--text ds-button--neutral ds-button--sm")}</li><li>${b("Input", "data-admin-tree-item", "ds-button--text ds-button--neutral ds-button--sm")}</li></ul></details></li></ul></details><details><summary>운영 문서</summary><ul><li>${b("릴리스 가이드", "data-admin-tree-item", "ds-button--text ds-button--neutral ds-button--sm")}</li></ul></details>${status()}</section>`;
  // 코드 예제 마크업 생성
  const code = () =>
    `<section class="ds-admin-json" data-admin-json><div class="ds-admin-heading"><h3>프로젝트 JSON</h3><div class="ds-cluster">${b("간결하게 보기", 'data-admin-json-format aria-pressed="false"', "ds-button--sm ds-button--outline ds-button--neutral")}${b("JSON 복사", "data-admin-json-copy", "ds-button--sm ds-button--outline ds-button--neutral")}</div></div><pre class="ds-admin-code" tabindex="0" aria-label="프로젝트 JSON 데이터"><code data-admin-json-output></code></pre>${status()}</section>`;
  // 명령 검색 마크업 생성
  const command = () =>
    `<section data-admin-command class="ds-admin-command">${b("명령 검색 · Ctrl/⌘ K", 'data-ui-layer-open="{{id}}-command"', "ds-button--outline ds-button--neutral")}<p class="ds-help">버튼에 포커스한 상태에서 단축키를 사용할 수 있습니다.</p><dialog class="ds-dialog ds-layer" id="{{id}}-command" data-ui-dialog aria-labelledby="{{id}}-command-title"><header class="ds-layer__header"><h3 id="{{id}}-command-title">명령 검색</h3>${close()}</header><div class="ds-layer__body"><label class="ds-visually-hidden" for="{{id}}-command-query">이동할 화면 검색</label><input class="ds-input" type="search" id="{{id}}-command-query" placeholder="프로젝트, 권한, 차트" data-admin-command-query autofocus><ul class="ds-admin-command-list">${[
      ["프로젝트 관리", "table-advanced"],
      ["권한 관리", "permissions"],
      ["대시보드", "dashboard"],
      ["월별 차트", "chart-card"],
    ]
      .map(
        ([text, key]) =>
          `<li><a href="#component-${key}" class="ds-link" data-admin-command-link>${text}</a></li>`,
      )
      .join(
        "",
      )}</ul><p class="ds-help" role="status" data-admin-command-status></p></div></dialog></section>`;
  // 알림 목록 마크업 생성
  const notifications = () =>
    `<section data-admin-notifications class="ds-admin-notifications"><header class="ds-admin-heading"><h3>알림 <span class="ds-badge" data-admin-unread-count>3</span></h3>${b("모두 읽음", "data-admin-read-all", "ds-button--sm ds-button--outline ds-button--neutral")}</header><ul class="ds-list ds-list--plain">${["프로젝트 검토 요청이 도착했습니다.", "새 멤버가 업무 공간에 참여했습니다.", "월별 보고서가 준비되었습니다."].map((text, i) => `<li class="ds-admin-notification"><div><strong>${text}</strong><p class="ds-help">${i + 1}시간 전 · <span data-admin-read-label>읽지 않음</span></p></div>${b("읽음 표시", "data-admin-read", "ds-button--sm ds-button--text ds-button--neutral")}</li>`).join("")}</ul>${status()}<hr class="ds-divider"><div data-ui-demo>${b("관리자 계정", 'data-ui-menu-trigger="{{id}}-admin-account" id="{{id}}-admin-trigger" aria-haspopup="menu" aria-controls="{{id}}-admin-account" aria-expanded="false"', "ds-button--sm ds-button--outline ds-button--neutral")}<div class="ds-menu ds-command-menu" popover="auto" role="menu" data-ui-menu id="{{id}}-admin-account" aria-labelledby="{{id}}-admin-trigger"><button role="menuitem" type="button" tabindex="-1" data-ui-menu-action="settings">계정 설정</button><button role="menuitem" type="button" tabindex="-1" data-ui-menu-action="signout">로그아웃</button></div><p class="ds-help" data-ui-result role="status"></p></div></section>`;
  const runtime = {
    runtime: "admin.js",
    dependencies: ["feedback.js", "layers.js"],
    script:
      '// forms.js → feedback.js → layers.js → admin.js 순서로 연결합니다.\nDSAdmin.init(document);\n// DSAdmin.setRows(tableHost, [{id:"p1",name:"프로젝트",owner:"담당자",status:"active",date:"2026-10-19"}]);\n// ds:admin-change / ds:admin-save / ds:permission-change / ds:transfer-change / ds:order-change로 제품 로직을 연결하세요.\n// 예제는 현재 미리보기의 메모리만 변경합니다.',
  };
  // 컴포넌트 문서 항목 구성
  function doc(description, className, markup, variant, guide, related, extra = {}) {
    return {
      ...runtime,
      description,
      className,
      markup,
      variant,
      tokens: [
        "--ds-control-height-sm",
        "--ds-control-radius",
        "--ds-component-radius",
        "--ds-ui-surface",
        "--ds-ui-text",
        "--ds-ui-border",
        "--ds-color-action",
      ],
      states:
        '<p class="ds-help">실행 예제에서 빈 결과·선택·편집·비활성 상태를 확인하세요. 변경은 각 미리보기에서 독립적으로 유지됩니다.</p>',
      stateGuide: guide,
      anatomy: [
        "Header: 제목·범위·핵심 행동",
        "Content: 표·양식·데이터",
        "Controls: 필터·선택·편집·탐색",
        "Status: 현재 개수와 동작 결과",
      ],
      a11y: "네이티브 표·양식·버튼을 사용합니다. 정렬은 aria-sort, 선택은 체크박스로 전달합니다. 결과 변경 시 포커스를 임의로 이동하지 않으며 이름이 있는 상태 영역으로 결과를 알립니다.",
      do: "작업 대상과 현재 조건을 명시하고 변경을 저장·취소할 수 있게 하세요.",
      dont: "표를 이유 없이 ARIA grid로 바꾸거나 브라우저 전체의 키보드 단축키를 가로채지 마세요.",
      related,
      css: `.${className} {
  color: var(--ds-ui-text);
}
/* 반응형 스타일은 components.css에 있고 모드와 의미 색상은 theme.css에서 정의합니다. */`,
      ...extra,
    };
  }
  return {
    sidebar: doc(
      "관리 화면의 탐색·상단 정보·업무 영역을 구성합니다.",
      "ds-admin-shell",
      sidebar(),
      '<p class="ds-help">메뉴 접기로 업무 공간을 넓힙니다. 좁은 화면에서는 탐색 영역을 위로 배치합니다.</p>',
      "접기 버튼은 aria-expanded와 aria-controls를 동기화합니다. 현재 위치는 링크의 aria-current로 표시합니다.",
      ["dashboard", "page-header", "notification"],
    ),
    dashboard: doc(
      "핵심 지표·완료 추이·업무 목록을 한 화면에 구성합니다.",
      "ds-admin-dashboard",
      `<section class="ds-admin-dashboard"><header class="ds-admin-heading"><div><span class="ds-help">WORKSPACE OVERVIEW</span><h3>업무 현황</h3></div><span class="ds-badge">2026년 10월 예제</span></header>${metrics()}${chart()}${workbench("filter")}</section>`,
      metrics(),
      "각 카드의 수치 범위와 기간을 명시합니다. 차트와 표는 예제 데이터이며 KPI는 고정된 요약 스냅샷입니다.",
      ["metric-card", "chart-card", "table-advanced"],
    ),
    "metric-card": doc(
      "현재 수치·비교 기준·단위를 함께 보여줍니다.",
      "ds-admin-metrics",
      metrics(),
      '<article class="ds-admin-metric"><span>처리 대기</span><strong>0</strong><small>현재 대기 중인 작업이 없습니다.</small></article>',
      "0은 정상 수치로 표시합니다. 수집되지 않은 데이터는 0 대신 —와 이유를 제공하세요.",
      ["dashboard", "chart-card", "badge"],
      { script: null, runtime: null, dependencies: [] },
    ),
    "chart-card": doc(
      "월별 수치를 막대와 대체 데이터 표로 제공합니다.",
      "ds-admin-chart",
      chart(),
      '<p class="ds-help">기간을 바꾸면 막대·합계·데이터 표가 함께 갱신됩니다. 막대 위에도 실제 수치를 표시합니다.</p>',
      "축 범위는 데이터 최대값 기준이며 단위·기간을 표시합니다. 표로 보기로 동일한 데이터를 읽을 수 있습니다. 브랜드색은 보정된 action 색상을 사용합니다.",
      ["dashboard", "metric-card", "table"],
    ),
    "filter-bar": doc(
      "검색어와 상태 조건을 적용하고 결과 범위를 확인합니다.",
      "ds-admin-workbench",
      workbench("filter"),
      workbench("filter", true),
      "검색 적용 전에는 결과를 바꾸지 않습니다. 적용·초기화 시 첫 페이지로 돌아가고 기존 선택은 해제합니다. 빈 결과에서는 표 구조와 다시 검색할 경로를 유지합니다.",
      ["saved-view", "table-advanced", "empty"],
    ),
    "saved-view": doc(
      "현재 적용한 검색 조건을 이름으로 저장하고 다시 불러옵니다.",
      "ds-admin-workbench",
      workbench("saved"),
      '<p class="ds-help">이름은 공백을 제외한 1~20자이며 같은 이름은 덮어씁니다. 최대 5개를 이 예제 메모리에 저장합니다.</p>',
      "아직 적용하지 않은 입력이 아닌 현재 결과의 조건을 저장합니다. 불러오기는 입력과 결과를 함께 갱신합니다. 삭제 시 필터 조건 자체는 유지합니다.",
      ["filter-bar", "table-advanced", "select"],
    ),
    "bulk-action": doc(
      "선택한 행의 개수를 표시하고 일괄 보관합니다.",
      "ds-admin-workbench",
      workbench("bulk"),
      '<p class="ds-help">머리글 체크박스는 현재 페이지에만 적용합니다. 다른 페이지의 선택은 유지되며 선택 개수에는 모두 포함됩니다.</p>',
      "일부 선택은 indeterminate 상태로 표시합니다. 보관은 선택한 로컬 행의 상태만 바꾸며 삭제하지 않습니다. 마지막 보관 작업은 실행 취소할 수 있습니다.",
      ["table-advanced", "selection", "toast"],
    ),
    "column-settings": doc(
      "필수 열을 유지하면서 보조 열을 숨기거나 표시합니다.",
      "ds-admin-workbench",
      workbench("columns"),
      '<p class="ds-help">프로젝트명은 필수입니다. 담당자·상태·수정일은 머리글과 본문을 함께 숨깁니다.</p>',
      "열 변경은 페이지·선택·정렬 조건을 보존합니다. 숨긴 열의 정렬 조건은 프로젝트명 오름차순으로 되돌립니다.",
      ["table-advanced", "selection", "table"],
    ),
    "inline-edit": doc(
      "행을 떠나지 않고 프로젝트 이름을 수정합니다.",
      "ds-admin-workbench",
      workbench("edit"),
      '<p class="ds-help">프로젝트 이름 옆의 수정 버튼으로 편집합니다. 공백 이름은 저장되지 않습니다. Escape·취소로 원래 값으로 돌아갑니다.</p>',
      "한 번에 한 행만 편집합니다. 저장·취소 뒤 수정 버튼으로 포커스를 복귀합니다. 다른 정렬·페이지·필터 작업 전에는 편집을 저장하거나 취소하세요.",
      ["input", "table-advanced", "form-layout"],
    ),
    "table-advanced": doc(
      "검색·정렬·선택·열 설정·페이지·인라인 편집을 통합한 업무 표입니다.",
      "ds-admin-workbench",
      workbench(),
      workbench("full", true),
      "검색·정렬은 전체 결과에 먼저 적용하고 페이지로 나눕니다. 페이지 크기는 첫 페이지로 되돌립니다. 머리글 선택은 현재 페이지 기준입니다. 편집 중 다른 표 조작은 잠깐 잠급니다.",
      ["filter-bar", "bulk-action", "column-settings", "inline-edit"],
    ),
    "edit-layout": doc(
      "입력 영역과 저장한 상세 내용을 분리해 등록·확인을 연결합니다.",
      "ds-admin-editor",
      editor(),
      '<p class="ds-help">필수값을 비우고 저장하면 입력 아래 오류를 표시합니다. 입력 초기화는 저장한 상세 내용을 삭제하지 않습니다.</p>',
      "저장은 검증 후 현재 예제의 상세 패널을 갱신합니다. 네트워크 저장을 수행하지 않으며 입력은 textContent로 표시합니다.",
      ["form-layout", "input", "page-header"],
    ),
    sortable: doc(
      "드래그 없이도 목록 순서를 바꿀 수 있게 합니다.",
      "ds-admin-sortable",
      sortable(),
      '<p class="ds-help">위·아래 버튼을 반복해서 사용하세요. 처음·마지막 경계에서 이동할 수 없는 버튼은 비활성화합니다.</p>',
      "이동한 항목의 버튼에 포커스를 유지합니다. 경계에서 해당 버튼이 비활성화되면 반대 방향 버튼으로 옮깁니다. 새 순서를 상태 영역으로 알립니다.",
      ["dashboard", "list", "button"],
    ),
    permissions: doc(
      "역할과 권한의 관계를 표로 편집합니다.",
      "ds-admin-permissions",
      permissions(),
      '<p class="ds-help">열별 전체 선택과 부분 선택을 지원합니다. 관리자 열은 고정된 권한 예제입니다.</p>',
      "각 체크박스의 이름은 역할과 권한을 함께 포함합니다. 전체 선택은 편집 가능한 열에만 적용합니다. 이 화면의 선택은 실제 접근 제어를 대체하지 않습니다.",
      ["selection", "table", "transfer"],
    ),
    transfer: doc(
      "가능한 멤버와 배정한 멤버 사이에서 항목을 이동합니다.",
      "ds-admin-transfer",
      transfer(),
      '<p class="ds-help">왼쪽에서 선택 후 추가, 오른쪽에서 선택 후 제외합니다. 이동 후 선택은 해제하고 개수를 갱신합니다.</p>',
      "선택이 없으면 이동 버튼을 비활성화합니다. 양쪽 목록은 이름 있는 fieldset으로 구분하며 터치와 키보드로 동일하게 조작합니다.",
      ["selection", "list", "permissions"],
    ),
    tree: doc(
      "네이티브 펼침 구조로 폴더 계층과 항목 선택을 제공합니다.",
      "ds-admin-tree",
      tree(),
      '<p class="ds-help">Details·Summary로 계층을 열고 항목 버튼을 선택합니다. 복잡한 파일 탐색기용 ARIA Tree 키보드 모델을 사용하지 않는 단순 계층 예제입니다.</p>',
      "Summary는 Enter·Space로 열고 닫습니다. 선택한 항목은 aria-pressed로 전달합니다. 폴더 제목에 다른 버튼을 중첩하지 않습니다.",
      ["accordion", "sidebar", "list"],
    ),
    "code-viewer": doc(
      "JSON을 포맷·복사하고 내용이 길면 영역 안에서 탐색합니다.",
      "ds-admin-json",
      code(),
      '<p class="ds-help">간결하게 보기와 들여쓰기 보기를 전환합니다. 복사 실패 시 수동 복사 방법을 안내합니다.</p>',
      "JSON 문자열은 코드로 실행하지 않습니다. 코드 영역에는 접근 가능한 이름과 키보드 스크롤 진입점을 제공합니다. 민감한 값은 출력 전에 제거하세요.",
      ["table", "button", "tooltip"],
    ),
    command: doc(
      "현재 업무에서 관련 화면을 빠르게 검색하고 이동합니다.",
      "ds-admin-command",
      command(),
      '<p class="ds-help">“권한”으로 검색하거나 없는 이름으로 빈 결과를 확인하세요. 위·아래·Home·End로 결과를 탐색할 수 있습니다.</p>',
      "버튼에 포커스가 있을 때만 Ctrl/⌘ K를 처리합니다. Escape로 닫고 원래 버튼으로 복귀합니다. 결과는 실제 탐색 링크입니다.",
      ["modal", "sidebar", "input"],
    ),
    "page-header": doc(
      "페이지 제목·현재 위치·주 행동을 명확하게 제공합니다.",
      "ds-admin-page-header",
      `<header class="ds-admin-page-header"><nav class="ds-breadcrumb" aria-label="현재 위치"><ol><li><a href="#component-dashboard">업무 공간</a></li><li><span aria-hidden="true">/</span><span aria-current="page">프로젝트</span></li></ol></nav><div class="ds-admin-heading"><div><h3>프로젝트</h3><p class="ds-help">프로젝트 상태와 담당자를 관리합니다.</p></div><a class="ds-button" href="#component-edit-layout">프로젝트 등록</a></div></header>`,
      '<header class="ds-admin-page-header"><h3>설정</h3><p class="ds-help">보조 행동이 없는 간결한 페이지 제목입니다.</p></header>',
      "제목 위계는 실제 화면에 맞춰 조절하세요. 탐색에는 링크, 저장·실행에는 버튼을 사용합니다.",
      ["sidebar", "breadcrumb", "edit-layout"],
      { script: null, runtime: null, dependencies: [] },
    ),
    notification: doc(
      "읽지 않은 알림과 관리자 계정 메뉴를 함께 제공합니다.",
      "ds-admin-notifications",
      notifications(),
      '<p class="ds-help">읽음 표시는 현재 예제에서만 반영됩니다. 계정 메뉴 선택은 결과 안내만 표시하고 실제 로그아웃하지 않습니다.</p>',
      "알림 하나 또는 전체를 읽음 처리하면 배지 개수와 상태 문구를 함께 갱신합니다. 이미 읽은 항목은 다시 처리하지 않습니다.",
      ["sidebar", "dropdown", "badge"],
    ),
  };
})();

export default DS_ADMIN_DOCS;
