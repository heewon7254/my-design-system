// 확장 폼 예제 정의
const DS_ADVANCED_FORM_DOCS = (() => {
  /* 확장 입력 예제입니다. 색상 필드는 문서 전체의 테마를 바꾸지 않습니다. */
  // 예제 버튼 마크업 생성
  const b = (text, attrs = "", variant = "ds-button--outline ds-button--neutral") =>
    `<button type="button" class="ds-button ${variant}" ${attrs}>${text}</button>`;
  const actions =
    '<div class="ds-cluster"><button class="ds-button" type="submit">입력값 확인</button><button class="ds-button ds-button--outline ds-button--neutral" type="reset">초기화</button></div><p class="ds-help" role="status" data-af-form-result></p>';
  // 예제 양식 마크업 생성
  const form = (body, attrs = "") =>
    `<form class="ds-form" data-ds-validate data-af-form ${attrs}>${body}${actions}</form>`;
  // 입력 필드 마크업 생성
  const field = (id, label, input, help = "") =>
    `<div class="ds-field"><label for="{{id}}-${id}">${label}</label>${input}${help ? `<p class="ds-help" id="{{id}}-${id}-help">${help}</p>` : ""}</div>`;
  // 달력 마크업 생성
  const calendar = (name = "calendar", bounded = true) =>
    `<section class="ds-af-calendar" data-af-calendar data-initial="2026-10-19" ${bounded ? 'data-min="2026-10-01" data-max="2027-03-31"' : ""}><div class="ds-af-calendar__header">${b("‹", `data-af-month="-1" aria-label="이전 달"`, "ds-button--sm ds-button--neutral ds-af-icon")}<h3 id="{{id}}-${name}-title" data-af-month-title></h3>${b("›", 'data-af-month="1" aria-label="다음 달"', "ds-button--sm ds-button--neutral ds-af-icon")}</div><table role="grid" aria-labelledby="{{id}}-${name}-title" aria-describedby="{{id}}-${name}-help"><thead><tr>${["일", "월", "화", "수", "목", "금", "토"].map((day) => `<th scope="col"><abbr title="${day}요일">${day}</abbr></th>`).join("")}</tr></thead><tbody data-af-days></tbody></table><input type="hidden" name="selectedDate" data-af-date-value><p class="ds-help" id="{{id}}-${name}-help">방향키로 날짜 이동 · Enter로 선택 · Page Up/Down으로 월 이동</p><p class="ds-help" role="status" data-af-calendar-status></p></section>`;
  const teams = JSON.stringify([
    { value: "design", label: "디자인팀" },
    { value: "engineering", label: "개발팀" },
    { value: "product", label: "기획팀" },
    { value: "marketing", label: "마케팅팀" },
    { value: "finance", label: "재무팀 · 선택 불가", disabled: true },
  ]);
  // 콤보박스 마크업 생성
  const combo = (name = "team", multi = false) =>
    `<div class="ds-field ds-af-combo" data-af-combo ${multi ? 'data-multiple data-initial-selected="design"' : ""} data-required data-max="3"><label for="{{id}}-${name}">${multi ? "협업 팀 · 최대 3개" : "담당 팀"} *</label><div class="ds-af-tags" data-af-selected></div><input class="ds-input" id="{{id}}-${name}" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="{{id}}-${name}-list" aria-describedby="{{id}}-${name}-help" autocomplete="off" placeholder="팀 이름 검색" data-af-combo-input required><input type="hidden" name="${name}" data-af-combo-value><div class="ds-af-listbox" id="{{id}}-${name}-list" role="listbox" aria-label="선택 가능한 팀" ${multi ? 'aria-multiselectable="true"' : ""} popover="manual" data-af-options></div><script type="application/json" data-af-combo-data>${teams}</script><p class="ds-help" id="{{id}}-${name}-help">목록에서 선택하세요. ↑↓ 이동 · Enter 선택 · Escape 닫기</p><span class="ds-visually-hidden" role="status" data-af-combo-status></span></div>`;
  // 업로드 필드 마크업 생성
  const upload = (required = false) =>
    `<section class="ds-af-upload" data-af-upload data-max-files="3" data-max-bytes="2097152" ${required ? "data-required" : ""}><div class="ds-af-dropzone" data-af-dropzone><strong>파일을 끌어 놓거나 선택하세요.</strong><label for="{{id}}-files">첨부파일 ${required ? "*" : "(선택)"}</label><input type="file" id="{{id}}-files" class="ds-af-file-input" accept="image/png,image/jpeg,application/pdf" multiple aria-describedby="{{id}}-files-help" data-af-file-input><p class="ds-help" id="{{id}}-files-help">PNG · JPG · PDF, 파일당 2MB 이하, 최대 3개</p></div><ul class="ds-list ds-list--plain ds-af-file-list" data-af-file-list></ul><p class="ds-help" role="status" data-af-file-status></p></section>`;
  // 태그 입력 마크업 생성
  const tag = (initial = "") =>
    `<div class="ds-field" data-af-tags data-initial-tags="${initial}" data-max="5" data-max-length="20"><label for="{{id}}-tags">프로젝트 태그</label><div class="ds-af-tags" data-af-tag-list></div><div class="ds-af-tag-entry"><input class="ds-input" id="{{id}}-tags" data-af-tag-input maxlength="40" placeholder="태그 입력" aria-describedby="{{id}}-tags-help">${b("추가", "data-af-tag-add")}</div><input type="hidden" name="tags" data-af-tag-value><p class="ds-help" id="{{id}}-tags-help">Enter·쉼표 또는 추가 버튼 · 태그당 20자, 최대 5개 · 중복 불가</p><p class="ds-help" role="status" data-af-tag-status></p></div>`;
  // 색상 입력 마크업 생성
  const colors = (disabled = false) =>
    `<fieldset class="ds-af-color" data-af-color ${disabled ? "disabled" : ""}><legend>강조 색상</legend><div class="ds-af-color__controls"><label class="ds-af-color-native"><span class="ds-visually-hidden">색상 선택</span><input type="color" value="#6750a4" data-af-color-native></label><div class="ds-field"><label for="{{id}}-hex">HEX 값 *</label><input class="ds-input" id="{{id}}-hex" name="accent" value="#6750A4" required pattern="#[0-9a-fA-F]{6}" maxlength="7" aria-describedby="{{id}}-hex-help" data-af-color-hex data-ds-label="HEX 값"></div></div><div class="ds-cluster" aria-label="추천 색상">${["#6750A4", "#1D4ED8", "#047857", "#B45309"].map((color) => b(color, `data-af-color-preset="${color}"`, "ds-button--sm ds-button--outline ds-button--neutral")).join("")}</div><p class="ds-help" id="{{id}}-hex-help">#으로 시작하는 6자리 HEX. 이 입력은 문서 테마를 변경하지 않습니다.</p><div class="ds-af-color-preview" data-af-color-preview>선택한 색상과 자동 글자색 미리보기</div><p class="ds-help" role="status" data-af-color-status></p></fieldset>`;
  // 슬라이더 마크업 생성
  const slider = (dual = false, disabled = false) =>
    `<div class="ds-af-slider" data-af-slider ${dual ? "data-dual" : ""}>${dual ? field("lower", "최소 예산", `<input class="ds-af-range" type="range" id="{{id}}-lower" name="minimum" min="0" max="100" step="5" value="20" data-af-range="lower">`) : ""}${field("upper", dual ? "최대 예산" : "음량", `<input class="ds-af-range" type="range" id="{{id}}-upper" name="${dual ? "maximum" : "volume"}" min="0" max="100" step="5" value="${dual ? 80 : 40}" data-af-range="upper" ${disabled ? "disabled" : ""}>`)}<output class="ds-af-range-value" for="{{id}}-upper${dual ? " {{id}}-lower" : ""}" data-af-range-output></output><p class="ds-help">${dual ? "단위: 만원 · 최소값은 최대값을 넘지 않습니다." : "5% 단위 · 방향키로 조절하고 Home/End로 처음·끝 값으로 이동합니다."}</p></div>`;
  const dateRange = form(
    field(
      "start",
      "시작일 *",
      '<input class="ds-input" type="text" data-af-datepicker id="{{id}}-start" name="start" value="2026-10-19" min="2026-10-01" max="2027-03-31" required data-af-date-start data-ds-label="시작일">',
    ) +
      field(
        "end",
        "종료일 *",
        '<input class="ds-input" type="text" data-af-datepicker id="{{id}}-end" name="end" value="2026-10-23" min="2026-10-01" max="2027-03-31" required data-af-date-end data-ds-label="종료일">',
      ) +
      '<p class="ds-help">선택 범위: 2026-10-01 ~ 2027-03-31. 종료일은 시작일 이후여야 합니다.</p>',
    "data-af-date-range",
  );
  const runtime = {
    runtime: "advanced-forms.js",
    script:
      "// forms.js → advanced-forms.js 순서로 연결하세요.\nDSAdvancedForms.init(document);\n// getFiles(uploadHost)는 검증된 File 배열의 복사본을 반환합니다.\n// 실제 전송 시 FormData에 각 파일을 append하고 서버에서도 검증하세요.\n// ds:calendar-change / ds:combobox-change / ds:tags-change / ds:files-change / ds:color-change 이벤트로 연결합니다.",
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
        "--ds-control-radius",
        "--ds-control-height-md",
        "--ds-color-action",
        "--ds-on-action",
        "--ds-ui-text",
        "--ds-ui-surface",
        "--ds-color-focus",
      ],
      states:
        '<p class="ds-help">키보드·빈 값·경계값·초기화를 실행 예제에서 확인하세요. 오류는 입력 아래에 표시하며 제출 시 첫 오류로 포커스를 이동합니다.</p>',
      stateGuide: guide,
      anatomy: [
        "Label: 필수 여부와 이름",
        "Control: 값 입력·선택",
        "Help: 범위·형식·제한",
        "Status / Error: 결과와 해결 방법",
      ],
      a11y: "입력은 label과 연결하고 도움말은 aria-describedby로 제공합니다. 키보드 조작은 네이티브 동작을 우선 사용하며 커스텀 목록은 활성 항목을 aria-activedescendant로 전달합니다. 한국어 조합 중 Enter는 선택이나 태그 추가로 처리하지 않습니다.",
      do: "단위·형식·허용 범위를 미리 알리고 사용자가 값을 수정하거나 초기화할 수 있게 하세요.",
      dont: "색상·드래그·마우스만으로 조작하게 하거나 선택 결과를 실제 서버 저장으로 표현하지 마세요.",
      related,
      css: `.${className} {
  color: var(--ds-ui-text);
}
/* 초점, 비활성, 반응형 및 강제 색상 스타일은 components.css에 있습니다. */`,
      ...extra,
    };
  }
  return {
    "date-picker": doc(
      "입력칸에서 한국어 달력을 열어 날짜를 선택합니다. Flatpickr 기반 커스텀 Date Picker입니다.",
      "ds-date-input",
      form(
        field(
          "date",
          "일정 날짜 *",
          '<input class="ds-input" type="text" data-af-datepicker id="{{id}}-date" name="date" min="2026-10-01" max="2027-03-31" required data-ds-label="일정 날짜" aria-describedby="{{id}}-date-help">',
          "2026-10-01 ~ 2027-03-31 · YYYY-MM-DD 직접 입력 가능",
        ),
      ),
      dateRange,
      "Calendar는 화면에 항상 펼쳐 두는 달력이고 Date Picker는 입력 필드에서 열고 닫는 달력입니다. Flatpickr 4.6.13을 프로젝트에 포함하며 모바일에서도 커스텀 UI를 사용합니다. min·max·필수값·실제 존재하는 날짜를 검증하고 기간 입력은 종료일의 최소값을 시작일에 맞춥니다. Escape로 닫고 원래 입력으로 복귀합니다.",
      ["calendar", "time-picker", "form-layout"],
      {
        dependencies: ["vendor/flatpickr/flatpickr.js", "vendor/flatpickr/ko.js", "date-picker.js"],
        stylesheets: ["vendor/flatpickr/flatpickr.min.css"],
        script:
          "// Flatpickr CSS → components.css → theme.css\n// forms.js → vendor/flatpickr/flatpickr.js → vendor/flatpickr/ko.js → date-picker.js → advanced-forms.js\nDSDatePicker.init(document);\nDSAdvancedForms.init(document);\n// data-af-datepicker: text 입력에 연결. min/max는 YYYY-MM-DD.\n// ds:date-change 이벤트의 detail.value로 선택한 날짜를 읽습니다.",
      },
    ),
    "time-picker": doc(
      "같은 날의 시간과 예약 구간을 선택합니다.",
      "ds-input",
      form(
        field(
          "time",
          "예약 시간 *",
          '<input class="ds-input" type="time" id="{{id}}-time" name="time" min="09:00" max="18:00" step="900" value="09:00" required data-ds-label="예약 시간">',
          "09:00 ~ 18:00 · 15분 단위",
        ),
      ),
      form(
        field(
          "time-start",
          "시작 시간 *",
          '<input class="ds-input" type="time" id="{{id}}-time-start" name="startTime" min="09:00" max="18:00" step="900" value="09:00" required data-af-time-start>',
        ) +
          field(
            "time-end",
            "종료 시간 *",
            '<input class="ds-input" type="time" id="{{id}}-time-end" name="endTime" min="09:00" max="18:00" step="900" value="10:00" required data-af-time-end>',
          ),
        "data-af-time-range",
      ),
      "시간 입력의 기본 조작을 유지합니다. 구간은 같은 날 기준이며 자정을 넘기는 예약은 날짜와 시간대를 함께 받아 별도로 처리하세요.",
      ["date-picker", "input", "form-layout"],
    ),
    calendar: doc(
      "월별 날짜를 키보드로 탐색하고 하루를 선택합니다.",
      "ds-af-calendar",
      calendar(),
      calendar("unbounded", false),
      "기본 예제는 2026-10-01 ~ 2027-03-31에 제한합니다. 방향키 ±1/7일, Home/End 주 시작·끝, Page Up/Down 월, Shift+Page Up/Down 연도로 이동합니다. 이동은 포커스만 바꾸며 Enter·Space·클릭으로 선택합니다.",
      ["date-picker", "button", "form-layout"],
    ),
    slider: doc(
      "단일 수치나 최소·최대 범위를 조절합니다.",
      "ds-af-slider",
      form(slider()),
      form(slider(true)),
      "네이티브 range의 방향키·Home/End·Page Up/Down을 유지합니다. 이중 범위는 입력을 두 개로 분리하고 교차를 막습니다. 정확한 수치가 중요한 업무에는 숫자 입력도 함께 제공하세요.",
      ["input", "quantity", "form-layout"],
      { states: slider(false, true) },
    ),
    upload: doc(
      "파일 선택·끌어 놓기·목록 제거와 허용 조건을 제공합니다.",
      "ds-af-upload",
      form(upload()),
      form(upload(true)),
      "PNG·JPG·PDF만 허용하며 파일당 2MB, 최대 3개입니다. 중복·형식·용량·개수 오류를 알립니다. 파일은 업로드하지 않으며 검증한 File 객체를 메모리에 보관합니다. 초기화 시 비웁니다.",
      ["form-layout", "list", "alert"],
    ),
    combobox: doc(
      "목록을 검색해 한 개 또는 여러 팀을 선택합니다.",
      "ds-af-combo",
      form(combo()),
      form(combo("collaborators", true)),
      "단일 선택은 목록의 항목만 허용하고 복수 선택은 최대 3개입니다. ↑↓·Home/End 이동, Enter 선택, Escape 닫기, Tab으로 나가기를 지원합니다. 비활성 항목을 건너뜁니다.",
      ["select", "tag-input", "input"],
    ),
    "tag-input": doc(
      "짧은 키워드를 추가하고 개별 항목을 제거합니다.",
      "ds-af-tags",
      form(tag()),
      form(tag("디자인,접근성,운영")),
      "Enter·쉼표·추가 버튼으로 확정합니다. 최대 5개·각 20자이며 대소문자·유니코드 정규화 기준 중복을 막습니다. 빈 입력에서 Backspace는 마지막 제거 버튼으로 포커스만 옮깁니다.",
      ["combobox", "input", "badge"],
    ),
    "color-picker": doc(
      "제품 양식에서 사용할 색상 값을 HEX와 네이티브 피커로 입력합니다.",
      "ds-af-color",
      form(colors()),
      colors(true),
      "올바른 #RRGGBB 값만 미리보기에 적용합니다. 검정·흰색 중 대비가 높은 글자색과 대비 수치를 계산합니다. Palette와 분리된 제품용 필드이며 문서 테마를 변경하지 않습니다.",
      ["input", "form-layout", "selection"],
    ),
    "chip-filter": doc(
      "여러 조건을 독립적으로 켜고 끄는 필터 버튼입니다.",
      "ds-af-choices",
      `<section class="ds-af-choices" data-af-choices><h3>프로젝트 상태</h3><div class="ds-cluster">${["진행 중", "검토 중", "완료"].map((name) => b(name, 'data-af-choice aria-pressed="false"', "ds-button--outline ds-button--neutral ds-af-chip")).join("")}</div>${b("모두 해제", "data-af-choice-reset", "ds-button--sm ds-button--text ds-button--neutral")}<p class="ds-help" role="status" data-af-choice-status></p></section>`,
      '<p class="ds-help">선택하지 않으면 전체 상태를 포함합니다. 선택한 조건은 aria-pressed로 전달하며 기본 체크박스 그룹으로도 구성할 수 있습니다.</p>',
      "버튼 하나가 조건 하나를 토글합니다. 실제 데이터 검색과 연결할 때 ds:filter-choice-change 이벤트의 values를 사용하세요.",
      ["filter-bar", "selection", "segmented"],
    ),
    segmented: doc(
      "서로 배타적인 짧은 옵션을 라디오 그룹으로 선택합니다.",
      "ds-af-segments",
      `<section data-af-segments><fieldset class="ds-af-segment-fieldset"><legend>보기 방식</legend><div class="ds-af-segments">${["목록", "카드", "요약"].map((text, i) => `<label><input type="radio" name="{{id}}-view" value="${text}" ${i === 0 ? "checked" : ""}><span>${text}</span></label>`).join("")}</div></fieldset><p class="ds-help" role="status" data-af-segment-status></p></section>`,
      `<fieldset class="ds-af-segment-fieldset" disabled><legend>보기 방식 · 비활성</legend><div class="ds-af-segments"><label><input type="radio" checked name="{{id}}-disabled-view"><span>목록</span></label><label><input type="radio" name="{{id}}-disabled-view"><span>카드</span></label></div></fieldset>`,
      "네이티브 라디오의 Tab·방향키 조작을 유지합니다. 페이지 콘텐츠를 바꾸는 Tabs와 값 하나를 고르는 Segmented Control을 구분하세요.",
      ["selection", "tabs", "chip-filter"],
    ),
  };
})();

export default DS_ADVANCED_FORM_DOCS;
