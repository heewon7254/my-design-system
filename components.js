/* No framework dependency. Works with tokens.css + components.css on product pages. */
(() => {
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const button = (label, attrs = "", variant = "") =>
    `<button type="button" class="ds-button ${variant}" ${attrs}>${label}</button>`;
  const field = (label, attrs = "") =>
    `<label class="ds-field">${label}<input class="ds-input" ${attrs}></label>`;
  const dialog = (id, title, body, variant = "") =>
    `${button(title, `data-ds-open="${id}"`, "ds-button--outline")}<dialog id="${id}" class="ds-dialog ${variant}" aria-labelledby="${id}-title"><div class="ds-stack"><h3 id="${id}-title">${title}</h3>${body}<form method="dialog">${button("닫기", "data-ds-close", "ds-button--outline")}</form></div></dialog>`;
  const table = (id, dense = false) =>
    !dense
      ? `<div class="ds-table-wrap"><table class="ds-table ds-table--form"><caption>프로젝트 정보 · Form Table</caption><tbody><tr><th scope="row"><label for="${id}-name">이름</label></th><td><input class="ds-input" id="${id}-name" value="디자인 시스템"></td></tr><tr><th scope="row"><label for="${id}-status">상태</label></th><td><select class="ds-select" id="${id}-status"><option>진행 중</option><option>완료</option></select></td></tr><tr><th scope="row">담당자</th><td>김민수</td></tr></tbody></table></div>`
      : `<div class="ds-table-wrap"><table class="ds-table ${dense ? "ds-table--dense" : "ds-table--form"}"><caption>${dense ? "프로젝트 목록" : "프로젝트 정보"}</caption><thead><tr><th scope="col">이름</th><th scope="col">상태</th><th scope="col">담당자</th></tr></thead><tbody><tr><th scope="row">디자인 시스템</th><td>진행 중</td><td>김민수</td></tr><tr><th scope="row">서비스 가이드</th><td>검토 중</td><td>이지원</td></tr></tbody></table></div>`;
  const menu = (id) =>
    `<details class="ds-menu-anchor"><summary class="ds-button ds-button--outline">더보기</summary><div class="ds-menu ds-stack" aria-label="항목 작업">${button("링크 복사", 'data-ds-feedback="링크가 복사되었습니다" data-ds-copy-url', "ds-button--text")}${button("즐겨찾기", 'data-ds-favorite aria-pressed="false"', "ds-button--text")}</div></details>`;
  const stages = [
    {
      id: "components-1",
      title: "공통 핵심 컴포넌트",
      scope: "client",
      intro:
        "스코프와 토큰 브리지를 바탕으로 입력, 선택, 콘텐츠, 레이어의 기본 동작을 구성합니다.",
      examples: [
        [
          "Button · 크기와 변형",
          `<div class="ds-row">${button("기본")}${button("아웃라인", "", "ds-button--outline")}${button("텍스트", "", "ds-button--text")}${button("위험", "", "ds-button--danger")}${button("글래스", "", "ds-button--glass")}${button("작게", "", "ds-button--sm")}${button("크게", "", "ds-button--lg")}${button("＋", 'aria-label="새 항목 추가"', "ds-button--icon")}${button("사용 불가", "disabled")}</div>`,
        ],
        [
          "Input / Textfield / Textarea / Search",
          `<form class="ds-stack" data-ds-form>${field("이메일", 'type="email" required placeholder="name@example.com" autocomplete="email"')}${field("검색", 'type="search" placeholder="프로젝트 검색"')}${field("오류 예제", 'value="잘못된 주소" type="email" aria-invalid="true" aria-describedby="core-email-error"')}<p id="core-email-error" class="ds-help ds-help--error">이메일 형식을 확인하세요.</p><label class="ds-field">설명<textarea class="ds-input" rows="3" placeholder="설명을 입력하세요"></textarea></label>${field("비활성 입력", 'disabled value="수정할 수 없음"')}<button class="ds-button" type="submit">유효성 확인</button><p data-ds-result role="status"></p></form>`,
        ],
        [
          "Checkbox / Radio / Switch",
          `<fieldset><legend>알림 설정</legend><div class="ds-row"><label class="ds-check"><input type="checkbox" checked>이메일 알림</label><label class="ds-check"><input type="checkbox" disabled>잠긴 옵션</label><label class="ds-check"><input type="checkbox" class="ds-switch" role="switch">푸시 알림</label></div></fieldset><fieldset><legend>공개 범위</legend><div class="ds-row"><label class="ds-check"><input type="radio" name="core-visibility" checked>전체</label><label class="ds-check"><input type="radio" name="core-visibility">팀만</label></div></fieldset>`,
        ],
        [
          "Select / Dropdown / Popover / Menu",
          `<div class="ds-row"><label class="ds-field">정렬<select class="ds-select"><option>최근 수정순</option><option>이름순</option></select></label>${menu("core")}${button("도움말 팝오버", 'popovertarget="core-popover"', "ds-button--text")}<div id="core-popover" popover class="ds-card">선택한 프로젝트에만 변경 사항을 적용합니다.</div></div>`,
        ],
        [
          "Card · 기본 / Elevated / Glass / Interactive",
          `<div class="ds-product-grid"><article class="ds-card"><h4>기본 카드</h4><p>역할별 컬러와 스코프별 여백</p></article><article class="ds-card ds-card--elevated"><h4>Elevated</h4><p>스코프별 elevation 강도</p></article><article class="ds-card ds-card--glass"><h4>Glass</h4><p>컬러 토큰 기반 반투명 표면</p></article><a class="ds-card ds-card--interactive" href="#components-2"><h4>Interactive</h4><p>사용자단 예제로 이동 →</p></a></div>`,
        ],
        [
          "Table · Form / Dense",
          `<div class="ds-stack">${table("core")}<div class="admin-theme">${table("core-dense", true)}</div></div>`,
        ],
        [
          "Modal / Dialog / Bottom Sheet",
          `<div class="ds-row">${dialog("core-modal", "변경사항 확인", "<p>변경사항을 저장하기 전에 내용을 확인하세요.</p>")}${dialog("core-sheet", "추가 옵션", '<label class="ds-check"><input type="checkbox">공개 프로젝트로 설정</label>', "ds-dialog--sheet")}</div>`,
        ],
      ],
    },
    {
      id: "components-2",
      title: "사용자단 전용",
      scope: "client",
      intro: "여유 있는 크기와 간격으로 콘텐츠 몰입과 주요 행동을 돕습니다.",
      examples: [
        [
          "Hero Banner / Carousel",
          `<section class="ds-hero-banner ds-stack" aria-roledescription="캐러셀" aria-label="프로모션"><div data-ds-slides><article><h3>아이디어를 현실로</h3><p>우리 팀의 다음 프로젝트를 시작하세요.</p></article><article hidden><h3>함께 만드는 경험</h3><p>공통 언어로 더 빠르게 협업하세요.</p></article></div><div class="ds-row">${button("이전", 'data-ds-slide="-1"', "ds-button--outline")}${button("다음", 'data-ds-slide="1"')}<span data-ds-slide-status role="status">1 / 2</span></div></section>`,
        ],
        [
          "Product / Content Grid Card",
          `<div class="ds-product-grid">${["Starter Kit", "Team Kit"].map((name, i) => `<article class="ds-card ds-card--elevated ds-stack"><div class="ds-product-art" aria-hidden="true">${i ? "◈" : "◇"}</div><h3>${name}</h3><p>함께 만드는 디자인 도구 모음</p><strong>${i ? "49,000" : "19,000"}원</strong>${button("상품 선택", `data-ds-feedback="${name}를 선택했습니다"`)}</article>`).join("")}</div>`,
        ],
        [
          "System Alert / Full Banner",
          `<aside class="ds-alert ds-alert--warning"><strong>시스템 점검 안내</strong><p>내일 오전 2시부터 3시까지 서비스가 일시 중단됩니다.</p>${button("공지 닫기", "data-ds-dismiss", "ds-button--text")}</aside>`,
        ],
        [
          "Stepper / Wizard",
          `<div data-ds-wizard class="ds-stack"><ol class="ds-stepper"><li aria-current="step">1. 기본 정보</li><li>2. 옵션 선택</li><li>3. 최종 확인</li></ol><p data-ds-step-text role="status">기본 정보를 확인하세요.</p><div class="ds-row">${button("이전", 'data-ds-step="-1" disabled', "ds-button--outline")}${button("다음", 'data-ds-step="1"')}</div></div>`,
        ],
        [
          "Floating Action Button",
          `<div class="ds-row">${button("＋", 'aria-label="새 프로젝트 만들기" data-ds-feedback="새 프로젝트 만들기를 선택했습니다"', "ds-fab")}<span>주요 액션 · 제품 화면에서는 우측 하단에 배치</span></div>`,
        ],
      ],
    },
    {
      id: "components-3",
      title: "관리자단 전용",
      scope: "admin",
      intro:
        "작은 크기 스케일과 조밀한 간격으로 정보 밀도와 반복 작업의 효율을 높입니다.",
      examples: [
        [
          "Toast Notification",
          `${button("저장 피드백 보기", 'data-ds-toast="변경사항이 저장되었습니다"')}<p class="ds-help">피드백은 5초 후 사라지며, 포커스·마우스가 머무르면 유지됩니다.</p>`,
        ],
        [
          "Sidebar Navigation & Header",
          `<div class="ds-admin-layout"><nav aria-label="대시보드 탐색"><details open><summary>워크스페이스</summary><div class="ds-stack">${button("개요", 'data-ds-nav aria-current="page"', "ds-button--text")}${button("프로젝트", "data-ds-nav", "ds-button--text")}</div></details></nav><section class="ds-card"><header class="ds-row"><strong data-ds-nav-title>개요</strong><span class="ds-badge">Admin</span></header><p>탐색 메뉴를 선택해 작업 공간을 전환하세요.</p></section></div>`,
        ],
        [
          "Metric Card / Dashboard Widget",
          `<div class="ds-metrics">${[
            ["활성 사용자", "1,284", "전주 대비 +12%"],
            ["완료 작업", "86", "전주 대비 +8%"],
            ["오류율", "0.2%", "전주 대비 −0.1%"],
          ]
            .map(
              ([label, value, desc]) =>
                `<article class="ds-card"><h4>${label}</h4><span class="ds-metric-value">${value}</span><p>${desc}</p><svg viewBox="0 0 100 20" role="img" aria-label="최근 7일 추이"><path d="M0 18 15 12 30 15 45 8 60 10 75 3 100 1" fill="none" stroke="currentColor" stroke-width="2"/></svg></article>`,
            )
            .join("")}</div>`,
        ],
        [
          "Filter Bar / Pagination / Per-page Selector",
          `<div data-ds-dataset class="ds-stack"><form class="ds-row" data-ds-filter><label class="ds-field">검색<input class="ds-input" name="search" type="search"></label><label class="ds-field">상태<select class="ds-select" name="status"><option value="">전체</option><option>진행 중</option><option>완료</option></select></label><button class="ds-button" type="submit">필터 적용</button>${button("초기화", "data-ds-filter-reset", "ds-button--text")}</form><div data-ds-filter-chips class="ds-row"></div><div class="ds-table-wrap"><table class="ds-table ds-table--dense"><caption>프로젝트 검색 결과</caption><thead><tr><th scope="col">프로젝트</th><th scope="col">상태</th></tr></thead><tbody data-ds-rows></tbody></table></div><nav class="ds-row" aria-label="페이지 탐색">${button("이전", 'data-ds-page="-1"', "ds-button--outline")}<span data-ds-page-status role="status"></span>${button("다음", 'data-ds-page="1"', "ds-button--outline")}<label class="ds-field">페이지당 항목<select class="ds-select" data-ds-page-size><option>3</option><option>5</option><option>10</option></select></label></nav></div>`,
        ],
      ],
    },
    {
      id: "components-4",
      title: "공통 확장",
      scope: "client",
      intro:
        "날짜·파일·검색 입력부터 상태 표시와 정보 구조까지 공통 패턴을 확장합니다.",
      examples: [
        [
          "Date Picker · 단일 / 기간",
          `<div class="ds-stack">${field("예약일", 'type="date"')}<form class="ds-row" data-ds-date-form>${field("시작일", 'type="date" name="start" required')}${field("종료일", 'type="date" name="end" required')}<button class="ds-button" type="submit">기간 적용</button><p data-ds-result role="status"></p></form></div>`,
        ],
        [
          "File Upload · 드래그 / 진행률 / 목록",
          `<div class="ds-dropzone ds-stack" data-ds-upload><label class="ds-field">파일을 선택하거나 이 영역에 놓으세요<input class="ds-input" type="file" multiple></label><p>로컬 읽기 데모입니다. 서버 전송은 수행하지 않습니다.</p><div data-ds-files class="ds-stack" aria-live="polite"></div></div>`,
        ],
        [
          "Slider · 단일 / 범위",
          `<label class="ds-field">볼륨 <output>50</output><input class="ds-range" type="range" min="0" max="100" value="50" data-ds-range></label><fieldset data-ds-range-pair><legend>가격 범위</legend><label class="ds-field">최소 <output>20</output><input class="ds-range" type="range" min="0" max="100" value="20" data-ds-range></label><label class="ds-field">최대 <output>80</output><input class="ds-range" type="range" min="0" max="100" value="80" data-ds-range></label></fieldset>`,
        ],
        [
          "Combobox / Autocomplete",
          `<label class="ds-field">담당자 검색<input class="ds-input" list="extended-people" placeholder="이름을 입력하거나 선택하세요" autocomplete="off"></label><datalist id="extended-people"><option value="김민수"></option><option value="이지원"></option><option value="박서연"></option></datalist>`,
        ],
        [
          "Tag Input / Badge / Tag",
          `<div class="ds-stack" data-ds-tags><div class="ds-row" data-ds-tag-list><span class="ds-tag">Design ${button("×", 'data-ds-remove-tag aria-label="Design 태그 삭제"', "ds-button--text ds-button--sm")}</span></div><form class="ds-row" data-ds-tag-form><label class="ds-field">태그 추가<input class="ds-input" name="tag" maxlength="30" required placeholder="입력 후 Enter"></label><button type="submit" class="ds-button">추가</button></form><p data-ds-result role="status"></p><span class="ds-badge">진행 중</span></div>`,
        ],
        [
          "Drawer / Context Menu",
          `<div class="ds-row">${dialog("extended-drawer", "상세 패널", "<p>부가 정보를 확인하고 수정할 수 있습니다.</p>", "ds-dialog--drawer")}<div class="ds-card" data-ds-context tabindex="0">이 영역에서 우클릭하거나 더보기를 여세요.${menu("extended")}</div></div>`,
        ],
        [
          "Tabs / Accordion / Segmented Control",
          `<div class="ds-stack"><div data-ds-tabs><div class="ds-tabs" role="tablist" aria-label="프로젝트 상세">${button("소개", 'role="tab" id="ext-tab-a" aria-selected="true" aria-controls="ext-panel-a"', "ds-button--outline")}${button("활동", 'role="tab" id="ext-tab-b" aria-selected="false" aria-controls="ext-panel-b" tabindex="-1"', "ds-button--outline")}</div><div id="ext-panel-a" role="tabpanel" aria-labelledby="ext-tab-a" tabindex="0">프로젝트 소개입니다.</div><div id="ext-panel-b" role="tabpanel" aria-labelledby="ext-tab-b" tabindex="0" hidden>최근 활동 내역입니다.</div></div><details class="ds-accordion"><summary>자주 묻는 질문</summary><p>기본 토큰을 바꾸면 컴포넌트도 함께 변경됩니다.</p></details><div class="ds-segmented" role="group" aria-label="보기 방식">${button("목록", 'data-ds-segment aria-pressed="true"', "ds-button--outline")}${button("카드", 'data-ds-segment aria-pressed="false"', "ds-button--outline")}</div><p data-ds-segment-result role="status">목록 보기</p></div>`,
        ],
        [
          "Alert / Tooltip / Progress / Spinner / Skeleton",
          `<div class="ds-stack">${[
            ["success", "저장 완료"],
            ["warning", "저장되지 않은 변경사항"],
            ["danger", "입력 오류를 확인하세요"],
            ["info", "새 기능 안내"],
          ]
            .map(
              ([key, text]) =>
                `<div class="ds-alert ds-alert--${key}">${text}</div>`,
            )
            .join(
              "",
            )}<span class="ds-tooltip-wrap">${button("도움말", 'aria-describedby="extended-tooltip"', "ds-button--outline")}<span class="ds-tooltip" id="extended-tooltip" role="tooltip">키보드 포커스와 마우스로 확인합니다.</span></span><label>완료율 65%<progress class="ds-progress" value="65" max="100">65%</progress></label><span role="status"><span class="ds-spinner" aria-hidden="true"></span> 불러오는 중</span><div aria-busy="true" aria-label="콘텐츠 불러오는 중"><div class="ds-skeleton" aria-hidden="true"></div></div></div>`,
        ],
        [
          "Avatar / Breadcrumb / Link / List / Description List / Divider",
          `<div class="ds-stack"><div class="ds-avatar-group" aria-label="프로젝트 참여자"><span class="ds-avatar" role="img" aria-label="김민수">김</span><span class="ds-avatar" role="img" aria-label="이지원">이</span></div><nav aria-label="현재 위치"><a class="ds-link" href="#components-1">컴포넌트</a> / <span aria-current="page">공통 확장</span></nav><div class="ds-row"><a class="ds-link ds-link--plain" href="#components-2">사용자단 예제</a><a class="ds-link" href="https://example.com" target="_blank" rel="noopener noreferrer">외부 링크 ↗<span class="ds-visually-hidden"> (새 탭)</span></a></div><ul class="ds-list"><li>일관된 토큰</li><li>재사용 가능한 구조</li></ul><hr class="ds-divider"><dl class="ds-description"><dt>프로젝트</dt><dd>My Design System</dd><dt>담당자</dt><dd>김민수</dd></dl></div>`,
        ],
        [
          "Empty State / Timeline / Rating",
          `<div class="ds-stack"><section class="ds-empty ds-card"><h4>검색 결과가 없습니다</h4><p>다른 검색어로 다시 시도하세요.</p>${button("검색 초기화", 'data-ds-feedback="검색 조건을 초기화했습니다"', "ds-button--outline")}</section><ol class="ds-timeline"><li><time datetime="2026-10-14">10.14</time> 프로젝트 생성</li><li><time datetime="2026-10-16">10.16</time> 가이드 업데이트</li></ol><fieldset class="ds-rating"><legend>만족도 평가</legend>${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="ext-rating" value="${n}">${n}★</label>`).join("")}</fieldset></div>`,
        ],
      ],
    },
    {
      id: "components-5",
      title: "관리자 데이터 확장",
      scope: "admin",
      intro:
        "다중 선택, 계층 탐색, 빠른 실행, 직접 편집으로 복잡한 데이터 작업을 지원합니다.",
      examples: [
        [
          "Bulk Action Bar / Inline Edit / Column Settings",
          `<div data-ds-bulk class="ds-stack"><div class="ds-row"><label class="ds-check"><input type="checkbox" data-ds-select-all>전체 선택</label><details><summary>컬럼 설정</summary><div data-ds-columns class="ds-row"><label class="ds-check"><input type="checkbox" data-ds-column="1" checked>이름</label><label class="ds-check"><input type="checkbox" data-ds-column="2" checked>상태</label>${button("이름·상태 순서 바꾸기", "data-ds-column-swap", "ds-button--outline")}</div></details></div><div class="ds-card ds-row" data-ds-bulk-bar hidden><strong data-ds-selected-count></strong>${button("선택 항목 완료 처리", "data-ds-bulk-complete")}${button("선택 해제", "data-ds-bulk-clear", "ds-button--text")}</div><div class="ds-table-wrap"><table class="ds-table ds-table--dense"><caption>작업 목록 · 이름을 직접 수정할 수 있습니다</caption><thead><tr><th scope="col">선택</th><th scope="col" data-col="1">이름</th><th scope="col" data-col="2">상태</th></tr></thead><tbody>${["토큰 정리", "접근성 점검", "문서 작성"].map((name, i) => `<tr><td><input type="checkbox" data-ds-select-row aria-label="${name} 선택"></td><td data-col="1"><form data-ds-inline class="ds-row"><input class="ds-input" aria-label="작업 ${i + 1} 이름" value="${name}" required><button class="ds-button ds-button--sm" type="submit">저장</button></form></td><td data-col="2" data-ds-task-status>진행 중</td></tr>`).join("")}</tbody></table></div><p data-ds-result role="status"></p></div>`,
        ],
        [
          "Tree View",
          `<fieldset><legend>프로젝트 계층 · 펼침 및 체크 선택</legend><details open><summary>워크스페이스</summary><div class="ds-stack"><label class="ds-check"><input type="checkbox" data-ds-tree-parent>모든 프로젝트</label><div data-ds-tree-children><details open><summary>디자인</summary><label class="ds-check"><input type="checkbox">토큰</label><label class="ds-check"><input type="checkbox">컴포넌트</label></details><details><summary>개발</summary><label class="ds-check"><input type="checkbox">API</label></details></div></div></details></fieldset>`,
        ],
        [
          "Command Palette",
          `${dialog(
            "admin-command",
            "빠른 실행",
            `<label class="ds-field">명령 검색<input class="ds-input" data-ds-command-search type="search" placeholder="메뉴 이름 입력" autofocus></label><div class="ds-stack" data-ds-command-list>${[
              ["공통 핵심", "components-1"],
              ["관리자 컴포넌트", "components-3"],
              ["데이터 확장", "components-5"],
            ]
              .map(([name, id]) =>
                button(name, `data-ds-command="${id}"`, "ds-button--text"),
              )
              .join(
                "",
              )}</div><p data-ds-command-empty hidden>일치하는 명령이 없습니다.</p>`,
          )}<p>이 예제 안에서 Ctrl / ⌘ + K로 열 수 있습니다.</p>`,
        ],
        [
          "Code / JSON Viewer / Audit Log Timeline",
          `<div class="ds-stack"><pre class="ds-code"><code>{
  "project": "My Design System",
  "status": "active",
  "members": 12
}</code></pre><ol class="ds-timeline"><li><time datetime="2026-10-16T09:30:00+09:00">09:30</time> 김민수 · 컬러 토큰 수정</li><li><time datetime="2026-10-16T10:15:00+09:00">10:15</time> 이지원 · 문서 승인</li></ol></div>`,
        ],
        [
          "Split Pane / Sortable List",
          `<div class="ds-stack"><label class="ds-field">왼쪽 패널 비율<input type="range" class="ds-range" min="25" max="65" value="35" data-ds-pane aria-valuetext="왼쪽 35%"></label><div class="ds-split"><aside class="ds-card">탐색 패널</aside><article class="ds-card">상세 내용</article></div><ol data-ds-sortable class="ds-list">${["기획", "디자인", "개발"].map((name) => `<li draggable="true" class="ds-row"><span>${name}</span>${button("↑", `data-ds-move="-1" aria-label="${name} 위로"`, "ds-button--outline ds-button--sm")}${button("↓", `data-ds-move="1" aria-label="${name} 아래로"`, "ds-button--outline ds-button--sm")}</li>`).join("")}</ol><p data-ds-sort-status role="status">드래그 또는 위·아래 버튼으로 순서를 변경하세요.</p></div>`,
        ],
        [
          "Error / 404 / 권한 없음",
          `<div class="ds-product-grid">${[
            ["500", "문제가 발생했습니다", "잠시 후 다시 시도하세요."],
            ["404", "페이지를 찾을 수 없습니다", "주소를 확인하세요."],
            ["403", "접근 권한이 없습니다", "관리자에게 권한을 요청하세요."],
          ]
            .map(
              ([code, title, desc]) =>
                `<section class="ds-card ds-empty"><strong>${code}</strong><h4>${title}</h4><p>${desc}</p><a class="ds-button ds-button--outline" href="#components-3">대시보드로</a></section>`,
            )
            .join("")}</div>`,
        ],
      ],
    },
    {
      id: "components-6",
      title: "사용자단 탐색 확장",
      scope: "client",
      intro:
        "전역 탐색과 검색, 구매 흐름, 리뷰와 안내를 연결해 사용자 경험을 완성합니다.",
      examples: [
        [
          "GNB / Footer / Mobile Tab Bar",
          `<div class="ds-stack"><nav class="ds-row" aria-label="서비스 메뉴"><a class="ds-link" href="#components-2">브랜드</a><a class="ds-link" href="#components-4">서비스 안내</a><a class="ds-link" href="#components-6" aria-current="page">고객 경험</a></nav><footer class="ds-card"><p>My Design System · © 2026</p><a class="ds-link" href="#components-1">디자인 시스템 가이드</a></footer><nav class="ds-segmented" aria-label="모바일 하단 메뉴">${button("홈", 'data-ds-segment aria-pressed="true"', "ds-button--outline")}${button("탐색", 'data-ds-segment aria-pressed="false"', "ds-button--outline")}${button("내 정보", 'data-ds-segment aria-pressed="false"', "ds-button--outline")}</nav><p data-ds-segment-result role="status">홈 보기</p></div>`,
        ],
        [
          "Search Overlay / 최근 검색어",
          `${dialog("client-search", "전체 검색", `<form class="ds-stack" data-ds-search><label class="ds-field">검색어<input class="ds-input" name="query" type="search" list="client-suggestions" required autofocus></label><datalist id="client-suggestions"><option value="디자인 토큰"></option><option value="컴포넌트"></option><option value="사용자 가이드"></option></datalist><button type="submit" class="ds-button">검색</button></form><h4>최근 검색어</h4><div data-ds-recent class="ds-row"></div><p data-ds-result role="status"></p>`)} `,
        ],
        [
          "Quantity Stepper / Sticky CTA Bar",
          `<div data-ds-purchase class="ds-stack"><label class="ds-field">수량<div class="ds-row">${button("−", 'data-ds-quantity="-1" aria-label="수량 줄이기" disabled', "ds-button--outline")}<input class="ds-input" style="width:6rem" type="number" value="1" min="1" max="99" aria-label="구매 수량" data-ds-quantity-input>${button("＋", 'data-ds-quantity="1" aria-label="수량 늘리기"', "ds-button--outline")}</div></label><div class="ds-sticky-cta"><strong data-ds-total>19,000원</strong>${button("구매 신청", 'data-ds-feedback="구매 신청을 선택했습니다. 실제 결제는 연결되어 있지 않습니다."')}</div></div>`,
        ],
        [
          "Review / Rating Block",
          `<section class="ds-card ds-stack"><h3>구매자 리뷰</h3><strong>4.8 / 5 · 리뷰 128개</strong><label>5점 · 85%<progress class="ds-progress" value="85" max="100">85%</progress></label><label>4점 · 12%<progress class="ds-progress" value="12" max="100">12%</progress></label><article><strong>김** · 5점</strong><p>일관된 구성으로 프로젝트를 빠르게 시작했어요.</p></article></section>`,
        ],
        [
          "Cookie Consent / Notice Bar",
          `<aside class="ds-card ds-stack" data-ds-cookie><strong>쿠키 사용 안내</strong><p>필수 쿠키 외 분석 쿠키의 사용 여부를 선택하세요. 이 데모는 선택만 현재 브라우저에 기록합니다.</p><div class="ds-row">${button("필수만 허용", 'data-ds-cookie-choice="essential"', "ds-button--outline")}${button("모두 허용", 'data-ds-cookie-choice="all"')}</div></aside><p data-ds-cookie-status role="status"></p>${button("동의 설정 다시 열기", "data-ds-cookie-reset", "ds-button--text")}`,
        ],
        [
          "Onboarding Coachmark / Tour",
          `<div class="ds-stack"><div class="ds-row">${button("둘러보기 시작", "data-ds-tour-start")}${button("주요 작업", 'data-ds-tour-target="0"', "ds-button--outline")}${button("내 정보", 'data-ds-tour-target="1"', "ds-button--outline")}</div><dialog class="ds-dialog" data-ds-tour aria-labelledby="client-tour-title"><h3 id="client-tour-title">서비스 둘러보기</h3><p data-ds-tour-text></p><div class="ds-row">${button("다음", "data-ds-tour-next")}${button("안내 닫기", "data-ds-close", "ds-button--outline")}</div></dialog></div>`,
        ],
      ],
    },
  ];

  // Build the guide before app.js initializes navigation and code-copy controls.
  const content = document.querySelector("[data-component-guide]");
  if (content) {
    for (const [index, stage] of stages.entries()) {
      const hero = document.createElement("section");
      hero.className = "hero";
      hero.dataset.page = stage.id;
      hero.hidden = true;
      hero.innerHTML = `<div class="breadcrumb">Components / Step ${index + 1}</div><p class="mode-eyebrow">${stage.scope === "client" ? "Client" : "Admin"} · 컴포넌트 가이드</p><h1>Step ${index + 1}. ${stage.title}</h1><p class="hero__description">${stage.intro}</p><div class="hero__status"><span class="status-chip">Scoped tokens</span><span class="status-chip">Native controls</span><span class="status-chip">Live examples</span></div>`;
      document.querySelector(".main > .content").before(hero);
      const section = document.createElement("section");
      section.id = stage.id;
      section.dataset.page = stage.id;
      section.hidden = true;
      section.className = "section component-page";
      const examples = stage.examples
        .map(
          ([name, markup]) =>
            `<article class="component-example"><h3>${name}</h3><div class="ds-stack" data-ds-example>${markup}</div></article>`,
        )
        .join("");
      const standalone = `<!doctype html>\n<html lang="ko">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${stage.title}</title>\n<link rel="stylesheet" href="./tokens.css">\n<!-- 내보낸 컬러 CSS가 있다면 이곳에 연결 -->\n<link rel="stylesheet" href="./components.css">\n<body>\n<main class="${stage.scope}-theme ds-stack" style="padding:24px">\n${stage.examples.map(([name, markup]) => `<!-- ${name} -->\n<section class="ds-stack"><h2>${name}</h2><div data-ds-example class="ds-stack">${markup}</div></section>`).join("\n\n")}\n</main>\n<script src="./components.js"></script>\n</body>\n</html>`;
      section.innerHTML = `<p class="section-kicker">Step ${index + 1} · ${stage.scope === "client" ? "Client" : "Admin"}</p><h2 class="section-title">${stage.title}</h2><p class="section-description">${stage.intro}</p><p class="studio-note">모든 단계는 <a class="ds-link" href="./components.css">components.css</a>와 <a class="ds-link" href="./components.js">components.js</a>를 공유합니다. 아래 실행용 HTML을 같은 폴더에 저장하면 별도로 실행할 수 있습니다. CSS·JS 파일 링크에서 전체 구현을 확인할 수 있습니다.</p><div class="component-settings"><label>컨텍스트<select data-ds-theme><option value="client" ${stage.scope === "client" ? "selected" : ""}>Client · 여유 있는 UI</option><option value="admin" ${stage.scope === "admin" ? "selected" : ""}>Admin · 고밀도 UI</option></select></label><label>메인 컬러<input type="color" data-ds-primary aria-label="컴포넌트 메인 컬러"></label>${button("팔레트 컬러로 복원", "data-ds-primary-reset", "ds-button--outline")}</div><div class="component-workbench ${stage.scope}-theme" data-ds-workbench>${examples}<p role="status" data-ds-feedback-output></p></div><h3>실행용 HTML · CSS와 최소 JS 연결 포함</h3><pre class="code-block" data-code-collapsible><button type="button" data-copy-block>복사</button><code>${escape(standalone)}</code></pre>`;
      section
        .querySelector(".component-settings")
        .classList.add("client-theme");
      if (index === 0) {
        const bridge = document.createElement("div");
        bridge.innerHTML = `<h3>스코프 / 토큰 브리지</h3><p class="studio-note">Client는 16px·8px 간격 단위, Admin은 14px·4px 간격 단위입니다. 기본 컨트롤 높이는 각각 44px·36px이며, Admin의 라디우스와 그림자도 줄어듭니다. 브랜드색을 바꾸려면 :root 또는 테마 요소 자체에서 --ds-color-primary를 덮어쓰세요. 입력에는 disabled·invalid를 적용하고, 정적 컨테이너에는 불필요한 상태 속성을 넣지 않습니다.</p><pre class="code-block" data-code-collapsible><button type="button" data-copy-block>복사</button><code></code></pre>`;
        bridge.querySelector("code").textContent =
          `/* 전체 구현은 components.css에 있습니다. */
:root { --ds-color-primary: var(--ds-ui-primary); }
.client-theme {
  --ds-base-font-size: 1rem;
  --ds-spacing-unit: 0.5rem;
  --ds-control-height-sm: 36px;
  --ds-control-height-md: 44px;
  --ds-control-height-lg: 52px;
  --ds-component-radius: var(--ds-radius-lg);
  --ds-component-elevation: var(--ds-shadow-md);
}
.admin-theme {
  --ds-base-font-size: 0.875rem;
  --ds-spacing-unit: 0.25rem;
  --ds-control-height-sm: 28px;
  --ds-control-height-md: 36px;
  --ds-control-height-lg: 44px;
  --ds-component-radius: var(--ds-radius-md);
  --ds-component-elevation: var(--ds-shadow-sm);
}
/* 파생 토큰을 소비하는 같은 테마 범위에서 정의합니다. */
:is(.client-theme, .admin-theme) {
  --ds-color-hover: color-mix(in srgb, var(--ds-color-primary) 80%, var(--ds-ui-text));
  --ds-color-active: color-mix(in srgb, var(--ds-color-primary) 65%, var(--ds-ui-text));
  --ds-color-subtle: color-mix(in srgb, var(--ds-color-primary) 10%, var(--ds-ui-surface));
  --ds-color-border: color-mix(in srgb, var(--ds-color-primary) 38%, var(--ds-ui-border));
  --ds-color-focus: color-mix(in srgb, var(--ds-color-primary) 65%, var(--ds-ui-text));
}
/* 두 컨텍스트 모두 동일한 기본 클래스 + 모디파이어를 사용합니다. */
<section class="client-theme">
  <button type="button" class="ds-button ds-button--lg">주요 작업</button>
</section>
<section class="admin-theme">
  <button type="button" class="ds-button ds-button--outline ds-button--sm">보조 작업</button>
</section>`;
        section.querySelector(".component-settings").before(bridge);
      }
      content.before(section);
    }
    content.remove();
  }

  const syncPrimary = (section) => {
    const workbench = section.querySelector("[data-ds-workbench]");
    const color = getComputedStyle(workbench)
      .getPropertyValue("--ds-color-primary")
      .trim();
    if (/^#[0-9a-f]{6}$/i.test(color))
      section.querySelector("[data-ds-primary]").value = color;
  };
  window.addEventListener("load", () =>
    document.querySelectorAll(".component-page").forEach(syncPrimary),
  );
  window.addEventListener("hashchange", () =>
    document.querySelectorAll(".component-page").forEach(syncPrimary),
  );
  const report = (source, message) => {
    let output =
      source.closest("[data-ds-example]")?.querySelector("[data-ds-result]") ||
      source
        .closest("[data-ds-workbench]")
        ?.querySelector("[data-ds-feedback-output]");
    if (!output) {
      output = document.createElement("p");
      output.setAttribute("role", "status");
      source.after(output);
    }
    output.textContent = message;
  };
  const showToast = (source, message) => {
    const host = source.closest(".admin-theme,.client-theme");
    let toast = host.querySelector("[data-ds-toast-output]");
    if (!toast) {
      toast = document.createElement("div");
      toast.dataset.dsToastOutput = "";
      toast.className = "ds-card ds-toast ds-row";
      toast.setAttribute("role", "status");
      const label = document.createElement("span");
      label.dataset.dsToastText = "";
      toast.append(label);
      const close = document.createElement("button");
      close.type = "button";
      close.className = "ds-button ds-button--text";
      close.textContent = "닫기";
      close.onclick = () => {
        toast.hidden = true;
        clearTimeout(toast.timer);
      };
      toast.append(close);
      host.append(toast);
      const restart = () => {
        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => {
          toast.hidden = true;
        }, 5000);
      };
      toast.addEventListener("mouseenter", () => clearTimeout(toast.timer));
      toast.addEventListener("focusin", () => clearTimeout(toast.timer));
      toast.addEventListener("mouseleave", () => {
        if (!toast.contains(document.activeElement)) restart();
      });
      toast.addEventListener("focusout", () => {
        if (!toast.matches(":hover")) restart();
      });
    }
    toast.querySelector("[data-ds-toast-text]").textContent = message;
    toast.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => {
      toast.hidden = true;
    }, 5000);
  };
  const rows = Array.from({ length: 12 }, (_, i) => ({
    name:
      ["디자인 시스템", "서비스 가이드", "고객 포털", "운영 도구"][i % 4] +
      " " +
      (i + 1),
    status: i % 2 ? "완료" : "진행 중",
  }));
  const renderDataset = (box) => {
    const form = box.querySelector("form");
    const term = form.elements.search.value.trim();
    const status = form.elements.status.value;
    const list = rows.filter(
      (r) => r.name.includes(term) && (!status || r.status === status),
    );
    const size = Number(box.querySelector("[data-ds-page-size]").value);
    const pages = Math.max(1, Math.ceil(list.length / size));
    const page = Math.min(
      pages,
      Math.max(1, Number(box.dataset.pageIndex || 1)),
    );
    box.dataset.pageIndex = page;
    box.querySelector("[data-ds-rows]").innerHTML =
      list
        .slice((page - 1) * size, page * size)
        .map(
          (r) =>
            `<tr><th scope="row">${escape(r.name)}</th><td>${r.status}</td></tr>`,
        )
        .join("") || '<tr><td colspan="2">검색 결과가 없습니다.</td></tr>';
    box.querySelector("[data-ds-page-status]").textContent =
      `${page} / ${pages} · ${list.length}개`;
    box.querySelector('[data-ds-page="-1"]').disabled = page === 1;
    box.querySelector('[data-ds-page="1"]').disabled = page === pages;
    box.querySelector("[data-ds-filter-chips]").innerHTML = [
      term && `검색: ${term}`,
      status && `상태: ${status}`,
    ]
      .filter(Boolean)
      .map((t) => `<span class="ds-tag">${escape(t)}</span>`)
      .join("");
  };
  const updateBulk = (box) => {
    const checks = [...box.querySelectorAll("[data-ds-select-row]")],
      count = checks.filter((c) => c.checked).length;
    box.querySelector("[data-ds-bulk-bar]").hidden = !count;
    box.querySelector("[data-ds-selected-count]").textContent =
      `${count}개 선택`;
    const all = box.querySelector("[data-ds-select-all]");
    all.checked = count === checks.length;
    all.indeterminate = count > 0 && count < checks.length;
  };
  const updateQuantity = (box) => {
    const input = box.querySelector("[data-ds-quantity-input]");
    input.value = Math.min(
      99,
      Math.max(1, Math.round(Number(input.value) || 1)),
    );
    box.querySelector("[data-ds-total]").textContent =
      (Number(input.value) * 19000).toLocaleString("ko-KR") + "원";
    box.querySelector('[data-ds-quantity="-1"]').disabled =
      Number(input.value) === 1;
    box.querySelector('[data-ds-quantity="1"]').disabled =
      Number(input.value) === 99;
  };
  const openDialog = (dialog) => {
    if (dialog && !dialog.open) dialog.showModal();
  };
  const setTab = (tab) => {
    const box = tab.closest("[data-ds-tabs]");
    if (!box) return;
    box.querySelectorAll('[role="tab"]').forEach((t) => {
      const active = t === tab;
      t.setAttribute("aria-selected", active);
      t.tabIndex = active ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !active;
    });
  };
  document.addEventListener("click", async (event) => {
    const target = event.target.closest("button,a");
    if (!target) return;
    if (target.matches('[aria-disabled="true"]')) {
      event.preventDefault();
      return;
    }
    const example = target.closest("[data-ds-example]");
    if (target.hasAttribute("data-ds-open"))
      openDialog(document.getElementById(target.dataset.dsOpen));
    if (target.hasAttribute("data-ds-close")) target.closest("dialog").close();
    if (target.hasAttribute("data-ds-feedback"))
      report(target, target.dataset.dsFeedback);
    if (target.hasAttribute("data-ds-copy-url")) {
      try {
        await navigator.clipboard.writeText(location.href);
        report(target, "링크를 복사했습니다.");
      } catch {
        report(target, "복사하지 못했습니다. 주소 표시줄에서 복사해 주세요.");
      }
    }
    if (target.hasAttribute("data-ds-favorite")) {
      const pressed = target.getAttribute("aria-pressed") !== "true";
      target.setAttribute("aria-pressed", pressed);
      target.textContent = pressed ? "즐겨찾기 해제" : "즐겨찾기";
    }
    if (target.hasAttribute("data-ds-dismiss"))
      target.closest(".ds-alert").hidden = true;
    if (target.hasAttribute("data-ds-toast"))
      showToast(target, target.dataset.dsToast);
    if (target.hasAttribute("data-ds-nav")) {
      const box = target.closest(".ds-admin-layout");
      box
        .querySelectorAll("[data-ds-nav]")
        .forEach((b) => b.removeAttribute("aria-current"));
      target.setAttribute("aria-current", "page");
      box.querySelector("[data-ds-nav-title]").textContent = target.textContent;
    }
    if (target.hasAttribute("data-ds-slide")) {
      const box = target.closest(".ds-hero-banner"),
        slides = [...box.querySelector("[data-ds-slides]").children];
      const index =
        (slides.findIndex((s) => !s.hidden) +
          Number(target.dataset.dsSlide) +
          slides.length) %
        slides.length;
      slides.forEach((s, i) => (s.hidden = i !== index));
      box.querySelector("[data-ds-slide-status]").textContent =
        `${index + 1} / ${slides.length}`;
    }
    if (target.hasAttribute("data-ds-step")) {
      const box = target.closest("[data-ds-wizard]"),
        items = [...box.querySelectorAll("li")];
      const index = Math.max(
        0,
        Math.min(
          2,
          items.findIndex((s) => s.hasAttribute("aria-current")) +
            Number(target.dataset.dsStep),
        ),
      );
      items.forEach((s, i) => {
        if (i === index) s.setAttribute("aria-current", "step");
        else s.removeAttribute("aria-current");
      });
      box.querySelector("[data-ds-step-text]").textContent = [
        "기본 정보를 확인하세요.",
        "옵션을 선택하세요.",
        "최종 내용을 확인하세요.",
      ][index];
      box.querySelector('[data-ds-step="-1"]').disabled = index === 0;
      box.querySelector('[data-ds-step="1"]').disabled = index === 2;
    }
    if (target.hasAttribute("data-ds-page")) {
      const box = target.closest("[data-ds-dataset]");
      box.dataset.pageIndex =
        Number(box.dataset.pageIndex) + Number(target.dataset.dsPage);
      renderDataset(box);
    }
    if (target.hasAttribute("data-ds-filter-reset")) {
      const box = target.closest("[data-ds-dataset]");
      box.querySelector("form").reset();
      box.dataset.pageIndex = 1;
      renderDataset(box);
    }
    if (target.hasAttribute("data-ds-remove-tag")) {
      const name = target.closest(".ds-tag").firstChild.textContent.trim();
      target.closest(".ds-tag").remove();
      report(example, `${name} 태그를 삭제했습니다.`);
    }
    if (target.matches('[role="tab"]')) setTab(target);
    if (target.hasAttribute("data-ds-segment")) {
      target.parentElement
        .querySelectorAll("[data-ds-segment]")
        .forEach((b) => b.setAttribute("aria-pressed", String(b === target)));
      const output = example?.querySelector("[data-ds-segment-result]");
      if (output) output.textContent = target.textContent + " 보기";
    }
    if (target.hasAttribute("data-ds-bulk-clear")) {
      const box = target.closest("[data-ds-bulk]");
      box
        .querySelectorAll("[data-ds-select-row]")
        .forEach((c) => (c.checked = false));
      updateBulk(box);
    }
    if (target.hasAttribute("data-ds-bulk-complete")) {
      const box = target.closest("[data-ds-bulk]");
      box
        .querySelectorAll("[data-ds-select-row]:checked")
        .forEach(
          (c) =>
            (c
              .closest("tr")
              .querySelector("[data-ds-task-status]").textContent = "완료"),
        );
      report(target, "선택한 작업을 완료 처리했습니다.");
    }
    if (target.hasAttribute("data-ds-column-swap")) {
      target
        .closest("[data-ds-bulk]")
        .querySelectorAll("tr")
        .forEach((row) => {
          const cells = [...row.children].filter((c) => c.dataset.col);
          row.insertBefore(cells[1], cells[0]);
        });
    }
    if (target.hasAttribute("data-ds-command")) {
      target.closest("dialog").close();
      location.hash = target.dataset.dsCommand;
    }
    if (target.hasAttribute("data-ds-quantity")) {
      const box = target.closest("[data-ds-purchase]");
      box.querySelector("input").value =
        Number(box.querySelector("input").value) +
        Number(target.dataset.dsQuantity);
      updateQuantity(box);
    }
    if (target.hasAttribute("data-ds-cookie-choice")) {
      try {
        localStorage.setItem("ds-demo-consent", target.dataset.dsCookieChoice);
      } catch {}
      target.closest("[data-ds-cookie]").hidden = true;
      example.querySelector("[data-ds-cookie-status]").textContent =
        target.dataset.dsCookieChoice === "all"
          ? "모든 쿠키를 허용했습니다."
          : "필수 쿠키만 허용했습니다.";
    }
    if (target.hasAttribute("data-ds-cookie-reset")) {
      example.querySelector("[data-ds-cookie]").hidden = false;
      example.querySelector("[data-ds-cookie-status]").textContent = "";
    }
    if (target.hasAttribute("data-ds-tour-start")) {
      const tour = example.querySelector("[data-ds-tour]");
      tour.dataset.step = 0;
      tour.querySelector("[data-ds-tour-text]").textContent =
        "1 / 2 · 주요 작업 버튼에서 새 프로젝트를 시작합니다.";
      tour.querySelector("[data-ds-tour-next]").textContent = "다음";
      openDialog(tour);
    }
    if (target.hasAttribute("data-ds-tour-next")) {
      const tour = target.closest("dialog");
      if (tour.dataset.step === "0") {
        tour.dataset.step = 1;
        tour.querySelector("[data-ds-tour-text]").textContent =
          "2 / 2 · 내 정보에서 프로필과 설정을 관리합니다.";
        target.textContent = "완료";
      } else tour.close();
    }
    if (target.hasAttribute("data-ds-move")) {
      const item = target.closest("li"),
        direction = Number(target.dataset.dsMove),
        neighbor =
          direction < 0 ? item.previousElementSibling : item.nextElementSibling;
      if (neighbor) {
        direction < 0 ? neighbor.before(item) : neighbor.after(item);
        target.focus();
        example.querySelector("[data-ds-sort-status]").textContent = [
          ...item.parentElement.children,
        ]
          .map((li) => li.querySelector("span").textContent)
          .join(" → ");
      }
    }
    if (target.hasAttribute("data-ds-primary-reset")) {
      const section = target.closest(".component-page");
      section
        .querySelector("[data-ds-workbench]")
        .style.removeProperty("--ds-color-primary");
      syncPrimary(section);
    }
  });
  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (
      !form.matches(
        "[data-ds-form],[data-ds-date-form],[data-ds-tag-form],[data-ds-filter],[data-ds-inline],[data-ds-search]",
      )
    )
      return;
    event.preventDefault();
    if (form.hasAttribute("data-ds-form"))
      report(form, "입력 내용을 확인했습니다.");
    if (form.hasAttribute("data-ds-date-form")) {
      const { start, end } = form.elements;
      end.setCustomValidity(
        end.value < start.value ? "종료일은 시작일 이후여야 합니다." : "",
      );
      if (!end.reportValidity()) return;
      report(form, `${start.value} ~ ${end.value} 기간을 적용했습니다.`);
    }
    if (form.hasAttribute("data-ds-filter")) {
      const box = form.closest("[data-ds-dataset]");
      box.dataset.pageIndex = 1;
      renderDataset(box);
    }
    if (form.hasAttribute("data-ds-inline"))
      report(form, `${form.querySelector("input").value} 이름을 저장했습니다.`);
    if (form.hasAttribute("data-ds-tag-form")) {
      const box = form.closest("[data-ds-tags]"),
        value = form.elements.tag.value.trim();
      if (!value) return;
      const existing = [...box.querySelectorAll(".ds-tag")].map((t) =>
        t.firstChild.textContent.trim(),
      );
      if (existing.includes(value)) {
        report(form, "이미 추가한 태그입니다.");
        return;
      }
      const tag = document.createElement("span");
      tag.className = "ds-tag";
      tag.append(document.createTextNode(value + " "));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "ds-button ds-button--text ds-button--sm";
      remove.dataset.dsRemoveTag = "";
      remove.setAttribute("aria-label", value + " 태그 삭제");
      remove.textContent = "×";
      tag.append(remove);
      box.querySelector("[data-ds-tag-list]").append(tag);
      form.reset();
      report(form, value + " 태그를 추가했습니다.");
    }
    if (form.hasAttribute("data-ds-search")) {
      const value = form.elements.query.value.trim();
      if (!value) return;
      const list = form.closest("dialog").querySelector("[data-ds-recent]");
      const item = document.createElement("span");
      item.className = "ds-tag";
      item.textContent = value;
      list.prepend(item);
      if (list.children.length > 5) list.lastElementChild.remove();
      report(
        form,
        `“${value}” 검색을 실행했습니다. 검색 서비스 연결 전 예제입니다.`,
      );
    }
  });
  document.addEventListener("input", (event) => {
    const input = event.target;
    if (input.hasAttribute("data-ds-primary"))
      input
        .closest(".component-page")
        .querySelector("[data-ds-workbench]")
        .style.setProperty("--ds-color-primary", input.value);
    if (input.closest("[data-ds-date-form]")) {
      const form = input.form;
      form.elements.end.setCustomValidity("");
      if (form.elements.start.value)
        form.elements.end.min = form.elements.start.value;
    }
    if (input.hasAttribute("data-ds-range")) {
      const pair = input.closest("[data-ds-range-pair]");
      if (pair) {
        const [a, b] = pair.querySelectorAll("input");
        if (+a.value > +b.value) input.value = input === a ? b.value : a.value;
      }
      input.closest("label").querySelector("output").textContent = input.value;
    }
    if (input.hasAttribute("data-ds-command-search")) {
      const dialog = input.closest("dialog"),
        buttons = [...dialog.querySelectorAll("[data-ds-command]")];
      buttons.forEach(
        (b) => (b.hidden = !b.textContent.includes(input.value.trim())),
      );
      dialog.querySelector("[data-ds-command-empty]").hidden = buttons.some(
        (b) => !b.hidden,
      );
    }
    if (input.hasAttribute("data-ds-pane")) {
      input
        .closest("[data-ds-example]")
        .querySelector(".ds-split")
        .style.setProperty("--ds-pane-size", input.value + "%");
      input.setAttribute("aria-valuetext", "왼쪽 " + input.value + "%");
    }
    if (input.hasAttribute("data-ds-quantity-input"))
      updateQuantity(input.closest("[data-ds-purchase]"));
  });
  document.addEventListener("change", (event) => {
    const input = event.target;
    if (input.hasAttribute("data-ds-theme")) {
      const workbench = input
        .closest(".component-page")
        .querySelector("[data-ds-workbench]");
      workbench.classList.toggle("admin-theme", input.value === "admin");
      workbench.classList.toggle("client-theme", input.value === "client");
    }
    if (input.hasAttribute("data-ds-page-size")) {
      const box = input.closest("[data-ds-dataset]");
      box.dataset.pageIndex = 1;
      renderDataset(box);
    }
    if (input.hasAttribute("data-ds-select-all")) {
      const box = input.closest("[data-ds-bulk]");
      box
        .querySelectorAll("[data-ds-select-row]")
        .forEach((c) => (c.checked = input.checked));
      updateBulk(box);
    }
    if (input.hasAttribute("data-ds-select-row"))
      updateBulk(input.closest("[data-ds-bulk]"));
    if (input.hasAttribute("data-ds-column"))
      input
        .closest("[data-ds-bulk]")
        .querySelectorAll(`[data-col="${input.dataset.dsColumn}"]`)
        .forEach((c) => (c.hidden = !input.checked));
    if (input.hasAttribute("data-ds-tree-parent"))
      input
        .closest("fieldset")
        .querySelectorAll("[data-ds-tree-children] input")
        .forEach((c) => (c.checked = input.checked));
    if (input.closest("[data-ds-tree-children]")) {
      const box = input.closest("fieldset"),
        children = [...box.querySelectorAll("[data-ds-tree-children] input")],
        parent = box.querySelector("[data-ds-tree-parent]");
      parent.checked = children.every((c) => c.checked);
      parent.indeterminate = children.some((c) => c.checked) && !parent.checked;
    }
    if (input.matches('[data-ds-upload] input[type="file"]'))
      loadFiles(input.closest("[data-ds-upload]"), input.files);
  });
  function loadFiles(box, files) {
    for (const file of files) {
      const row = document.createElement("div");
      row.className = "ds-card ds-stack";
      const label = document.createElement("strong");
      label.textContent = file.name;
      const progress = document.createElement("progress");
      progress.className = "ds-progress";
      progress.max = 100;
      progress.value = 0;
      progress.setAttribute("aria-label", file.name + " 로컬 읽기");
      const status = document.createElement("span");
      status.textContent = "읽는 중";
      const remove = document.createElement("button");
      remove.className = "ds-button ds-button--text";
      remove.type = "button";
      remove.textContent = "제거";
      row.append(label, progress, status, remove);
      box.querySelector("[data-ds-files]").append(row);
      const reader = new FileReader();
      remove.onclick = () => {
        if (reader.readyState === 1) reader.abort();
        row.remove();
      };
      if (file.size > 10 * 1024 * 1024) {
        status.textContent = "10MB 이하 파일만 읽을 수 있습니다.";
        continue;
      }
      reader.onprogress = (e) => {
        if (e.lengthComputable) progress.value = (e.loaded / e.total) * 100;
      };
      reader.onload = () => {
        progress.value = 100;
        status.textContent = "로컬 읽기 완료 · 서버 전송 전";
      };
      reader.onerror = () => {
        status.textContent = "파일을 읽을 수 없습니다.";
      };
      reader.readAsArrayBuffer(file);
    }
  }
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (event.key === "Escape") {
      const wrap = target.closest(".ds-tooltip-wrap");
      if (wrap) wrap.querySelector(".ds-tooltip").hidden = true;
    }
    if (
      target.matches('[data-ds-tabs] [role="tab"]') &&
      ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
    ) {
      event.preventDefault();
      const tabs = [
        ...target.closest('[role="tablist"]').querySelectorAll('[role="tab"]'),
      ];
      let index = tabs.indexOf(target);
      index =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? tabs.length - 1
            : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) %
              tabs.length;
      setTab(tabs[index]);
      tabs[index].focus();
    }
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "k" &&
      target.closest(".admin-theme")
    ) {
      const command = target
        .closest(".admin-theme")
        .querySelector("#admin-command");
      if (command) {
        event.preventDefault();
        openDialog(command);
      }
    }
  });
  document.addEventListener("focusin", (event) => {
    const wrap = event.target.closest(".ds-tooltip-wrap");
    if (wrap) wrap.querySelector(".ds-tooltip").hidden = false;
  });
  document.addEventListener("mouseover", (event) => {
    const wrap = event.target.closest(".ds-tooltip-wrap");
    if (wrap && !wrap.contains(event.relatedTarget))
      wrap.querySelector(".ds-tooltip").hidden = false;
  });
  document.addEventListener("contextmenu", (event) => {
    const box = event.target.closest("[data-ds-context]");
    if (box) {
      event.preventDefault();
      box.querySelector("details").open = true;
      box.querySelector("button")?.focus();
    }
  });
  let dragged = null;
  document.addEventListener("dragstart", (event) => {
    const item = event.target.closest("[data-ds-sortable] li");
    if (item) {
      dragged = item;
      event.dataTransfer.setData(
        "text/plain",
        item.querySelector("span").textContent,
      );
    }
  });
  document.addEventListener("dragover", (event) => {
    const box = event.target.closest("[data-ds-upload],[data-ds-sortable]");
    if (box) {
      event.preventDefault();
      box.classList.add("is-dragging");
    }
  });
  document.addEventListener("dragleave", (event) =>
    event.target.closest("[data-ds-upload]")?.classList.remove("is-dragging"),
  );
  document.addEventListener("drop", (event) => {
    const upload = event.target.closest("[data-ds-upload]");
    if (upload) {
      event.preventDefault();
      upload.classList.remove("is-dragging");
      loadFiles(upload, event.dataTransfer.files);
    }
    const item = event.target.closest("[data-ds-sortable] li");
    if (item && dragged && item.parentElement === dragged.parentElement) {
      event.preventDefault();
      item.before(dragged);
      item
        .closest("[data-ds-example]")
        .querySelector("[data-ds-sort-status]").textContent =
        "순서를 변경했습니다.";
    }
    dragged = null;
  });
  document.addEventListener("dragend", () => {
    dragged = null;
    document
      .querySelectorAll(".is-dragging")
      .forEach((el) => el.classList.remove("is-dragging"));
  });
  document.querySelectorAll("[data-ds-dataset]").forEach(renderDataset);
  document.querySelectorAll("[data-ds-cookie]").forEach((box) => {
    try {
      if (localStorage.getItem("ds-demo-consent")) {
        box.hidden = true;
        box
          .closest("[data-ds-example]")
          .querySelector("[data-ds-cookie-status]").textContent =
          "이전에 저장한 동의 설정을 사용합니다.";
      }
    } catch {}
  });
  // Close native layers when navigating between documentation pages.
  window.addEventListener("hashchange", () =>
    document.querySelectorAll("dialog[open]").forEach((d) => d.close()),
  );
})();
