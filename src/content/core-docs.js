import checkboxCss from "../components/common/Checkbox/index.css?raw";
import selectCss from "../components/common/Select/index.css?raw";
import inputCss from "../components/common/Input/index.css?raw";
import formCss from "../components/common/Form/index.css?raw";
import linkCss from "../components/common/Link/index.css?raw";
import buttonCss from "../components/common/Button/index.css?raw";
import textareaCss from "../components/common/Textarea/index.css?raw";
import { searchDocs } from "./search-docs";
import switchCss from "../components/common/Switch/index.css?raw";

// 기본 입력과 동작 예제 정의
const DS_CORE_DOCS = (() => {
  /* 사용자 화면과 관리자 화면에 공용 마크업을 사용합니다. */
  // 버튼 생성
  const button = (text, classes = "", attrs = "") =>
    `<button type="button" class="ds-button${classes ? " " + classes.trim() : ""}"${attrs ? " " + attrs : ""}>${text}</button>`;
  // 버튼 아이콘 마크업 생성
  const buttonIcon = (path) => `<svg class="ds-button__icon" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="2" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true" focusable="false">
      <path d="${path}"/>
    </svg>`;
  const addIcon = buttonIcon("M12 5v14M5 12h14");
  const nextIcon = buttonIcon("m9 6 6 6-6 6");
  const saveButton = button("변경사항 저장", "", "data-ds-demo-loading");
  const loadingResult = '<p class="ds-help" data-ds-loading-result role="status"></p>';
  const buttonSizes = [
    ["Small", "ds-button--sm"],
    ["Medium", ""],
    ["Large", "ds-button--lg"],
  ]
    .map(
      ([name, size]) => `
    <div class="ds-stack docs-button-gallery__row">
      <strong>${name}</strong>
      <div class="ds-cluster">
        ${button("저장", size)}
        ${button(`${addIcon}<span>항목 추가</span>`, size)}
        ${button(`<span>다음</span>${nextIcon}`, `${size} ds-button--outline`)}
        ${button(addIcon, `${size} ds-button--icon ds-button--outline`, 'aria-label="항목 추가"')}
      </div>
    </div>`,
    )
    .join("");
  // 입력 요소 마크업 생성
  const input = (label, name, attrs = "", classes = "", feedback = "") =>
    `<div class="ds-field ${classes}"><label for="{{id}}-${name}"><span>${label}</span></label><input class="ds-input" id="{{id}}-${name}" name="${name}" ${attrs}>${feedback}</div>`;
  // 오류 안내 마크업 생성
  const error = (name, text) =>
    `<p class="ds-help ds-help--error" id="{{id}}-${name}">${text}</p>`;
  // 예제 양식 마크업 생성
  const form = (body, modifier = "") =>
    `<form class="ds-form${modifier ? " " + modifier : ""}" data-ds-validate>${body}<div class="ds-form-actions"><button type="submit" class="ds-button">입력값 확인</button><button type="reset" class="ds-button ds-button--outline">초기화</button></div><p class="ds-help" data-ds-form-result role="status"></p></form>`;
  const controlTokens = [
    "--ds-field-error-border",
    "--ds-field-error-text",
    "--ds-base-font-size",
    "--ds-control-height-sm",
    "--ds-control-height-md",
    "--ds-control-height-lg",
    "--ds-control-radius",
    "--ds-color-focus",
    "--ds-space-16",
  ];
  const entries = {
    button: {
      description:
        "화면에서 작업을 실행합니다. 크기·변형과 비활성·로딩 상태를 같은 클래스로 관리합니다.",
      className: "ds-button",
      tokens: [
        ...controlTokens.filter((token) => token !== "--ds-control-radius"),
        "--ds-radius-sm",
        "--ds-color-action",
        "--ds-on-action",
      ],
      markup: `<div class="ds-cluster">
  ${saveButton}
  <button type="button" class="ds-button ds-button--outline">
    ${addIcon}
    <span>항목 추가</span>
  </button>
</div>
${loadingResult}`,
      preview: `<div class="ds-cluster">${saveButton}${button("Hover", "", 'data-demo-state="hover"')}${button("Focus", "", 'data-demo-state="focus"')}${button("비활성", "", "disabled")}${button("처리 중…", "", 'aria-busy="true" aria-disabled="true"')}</div>${loadingResult}`,
      variant: `<div class="ds-stack docs-button-gallery__rows">
        <div class="docs-button-gallery__row">
          <strong>변형</strong>
          <div class="ds-cluster">${button("Primary")}${button("Outline", "ds-button--outline")}${button("Text", "ds-button--text")}${button("삭제", "ds-button--danger")}${button("Glass", "ds-button--glass")}</div>
        </div>
        ${buttonSizes}
      </div>`,
      stateGuide:
        "Hover·Focus는 문서에서 강제로 표시한 모습입니다. 실제 포커스는 Tab으로 확인하세요. 로딩 중에는 aria-busy와 aria-disabled로 중복 실행을 막습니다. Button에는 invalid를 적용하지 않습니다.",
      anatomy: [
        "Root: type이 명시된 button. 기본은 Medium이며 Small과 Large는 크기 클래스를 추가합니다.",
        "Label: 수행할 행동을 설명하는 텍스트",
        "Icon: .ds-button__icon을 텍스트 앞이나 뒤에 배치합니다.",
        "Loading: aria-busy + 스피너, 기존 버튼 이름 유지",
      ],
      a11y: '작업은 button, 이동은 a를 사용하세요. 아이콘은 aria-hidden="true"로 숨기고, 텍스트가 없는 버튼에는 aria-label로 작업 이름을 지정하세요. 폼 제출에만 type="submit"을 사용하고, 나머지는 type="button"으로 지정하세요.',
      do: "저장·삭제처럼 결과가 명확한 동사를 사용하고 처리 중에는 중복 실행을 막으세요.",
      dont: "아이콘만으로 위험한 작업을 설명하거나 Button에 invalid 상태를 부여하지 마세요.",
      related: ["link", "form-layout", "input"],
      script: `// forms.js를 불러온 뒤 실제 비동기 작업과 연결합니다.
// 버튼 작업 중 로딩 상태 유지
async function runButtonAction(button, action) {
  if (button.disabled || button.getAttribute('aria-disabled') === 'true') return;

  DSForms.setLoading(button, true);
  try {
    await action();
  } finally {
    DSForms.setLoading(button, false);
  }
}

// 프로젝트에서는 data-ds-demo-loading 대신 실제 클릭 핸들러를 연결합니다.
// saveButton.addEventListener('click', () => runButtonAction(saveButton, saveChanges));`,
      css: buttonCss,
    },
    link: {
      description: "페이지나 문서 위치로 이동합니다. 외부 링크와 비활성 표현을 구분합니다.",
      className: "ds-link",
      tokens: ["--ds-color-link", "--ds-color-focus", "--ds-space-8"],
      markup: `<div class="ds-cluster">
  <a class="ds-link" href="#component-form-layout">밑줄 링크</a>
  <a class="ds-link ds-link--plain" href="#component-input">텍스트 링크</a>
  <a class="ds-link" href="https://example.com" target="_blank" rel="noopener noreferrer">
    외부 링크 ↗<span class="ds-visually-hidden"> (새 탭)</span>
  </a>
</div>`,
      states: `<div class="ds-cluster">
        <div class="docs-link-state"><span>Hover State</span><a class="ds-link" href="#component-button" data-demo-state="hover">Hover</a></div>
        <div class="docs-link-state"><span>Focus State</span><a class="ds-link" href="#component-button" data-demo-state="focus">Focus</a></div>
        <div class="docs-link-state"><span>Disabled State</span><a class="ds-link" role="link" aria-disabled="true">사용할 수 없는 링크</a></div>
      </div>`,
      css: linkCss,
    },
    "form-layout": {
      description:
        "라벨·필수값·도움말·오류를 같은 구조로 묶고, 좁은 화면에서는 한 열로 배치합니다.",
      className: "ds-form",
      tokens: [...controlTokens, "--ds-radius-sm", "--ds-ui-border"],
      markup: form(
        `<fieldset class="ds-form-group">
          <legend>기본 정보</legend>
          <p class="ds-help">별표(<span class="ds-required">*</span>)는 필수 입력입니다.</p>
          <div class="ds-form-grid ds-form-grid--2">${input('이름 <span class="ds-required" aria-hidden="true">*</span>', "name", 'required placeholder="홍길동" autocomplete="name" data-ds-label="이름"')}${input('이메일 <span class="ds-required" aria-hidden="true">*</span>', "email", 'type="email" required placeholder="name@company.com" autocomplete="email" data-ds-label="이메일"')}</div><label class="ds-field" for="{{id}}-team"><span>담당 팀</span><select class="ds-select" name="team" id="{{id}}-team"><option>디자인</option><option>개발</option><option>운영</option></select></label></fieldset>`,
        "ds-form--panel",
      ),
      variant: `<div class="ds-stack">${input("상단 라벨", "top", 'placeholder="내용 입력"')}${input("좌측 라벨", "left", 'placeholder="내용 입력"', "ds-field--horizontal")}${input("인라인 라벨", "inline", 'placeholder="내용 입력"', "ds-field--inline")}<div class="ds-form-grid ds-form-grid--3">${input("시/도", "city")}${input("시/군/구", "district")}${input("상세 주소", "address")}</div></div>`,
      states: `<div class="ds-stack"><fieldset class="ds-fieldset" disabled><legend>비활성 그룹</legend><label class="ds-field">이름<input class="ds-input" value="수정할 수 없음"></label></fieldset>${input("이메일 오류", "form-error", 'type="email" aria-invalid="true" aria-describedby="{{id}}-form-error-help" value="잘못된 주소"', "", error("form-error-help", "이메일 형식을 확인하세요."))}</div>`,
      stateGuide:
        "빈 폼을 제출하면 첫 번째 오류 입력으로 포커스를 옮깁니다. 각 입력 아래에 오류를 표시하고 수정·초기화 시 갱신합니다. 라벨과 레이아웃에는 hover·loading을 적용하지 않습니다.",
      anatomy: [
        "Form: 입력과 제출을 묶는 form",
        "Fieldset / Legend: 관련 입력 그룹",
        "Field: Label + Control + Help/Error",
        "Actions / Result: 제출·상태 안내",
      ],
      a11y: "필수 입력에는 required를 사용하세요. 라벨을 placeholder로 대체하지 마세요. aria-describedby로 입력과 오류 문구를 연결하고 첫 번째 오류 입력에 포커스를 제공합니다. 검증 예제는 서버 전송 없이 ds:form-valid 이벤트를 발생시킵니다.",
      do: "관련 입력은 fieldset으로 묶고 한 열에서도 읽기 순서를 유지하세요.",
      dont: "오류를 색상이나 경고창 하나로만 알리지 마세요.",
      related: ["input", "select", "selection", "textarea"],
      css: formCss,
    },
    search: searchDocs,
    input: {
      description: "짧은 텍스트와 이메일을 입력합니다. 라벨, 도움말과 오류 문구를 연결합니다.",
      className: "ds-input",
      tokens: [...controlTokens, "--ds-status-danger"],
      markup: form(
        `<div class="ds-stack">${input("이메일 *", "email", 'type="email" required autocomplete="email" placeholder="name@example.com" aria-describedby="{{id}}-email-help" data-ds-label="이메일"')}<p class="ds-help" id="{{id}}-email-help">업무용 이메일을 입력하세요.</p></div>`,
      ),
      variant: `<div class="ds-stack"><label class="ds-field">Small<input class="ds-input ds-input--sm" placeholder="작은 입력"></label><label class="ds-field">Medium<input class="ds-input" placeholder="기본 입력"></label><label class="ds-field">Large<input class="ds-input ds-input--lg" placeholder="큰 입력"></label></div>`,
      states: `<div class="ds-stack"><label class="ds-field">Hover<input class="ds-input" data-demo-state="hover" value="입력 가능"></label><label class="ds-field">Focus<input class="ds-input" data-demo-state="focus" value="포커스 표시"></label><label class="ds-field">비활성<input class="ds-input" disabled value="변경 불가"></label><label class="ds-field">읽기 전용<input class="ds-input" readonly value="복사 가능한 내용"></label>${input("오류", "invalid", 'aria-invalid="true" aria-describedby="{{id}}-invalid-help" value="잘못된 주소"', "", error("invalid-help", "이메일 형식을 확인하세요."))}<label class="ds-field" aria-busy="true">불러오는 중<input class="ds-input" readonly placeholder="불러오는 중…"></label></div>`,
      stateGuide:
        "입력 오류는 aria-invalid와 텍스트로 안내합니다. 읽기 전용은 복사할 수 있고, disabled 입력은 제출에서 제외됩니다. 불러오는 입력은 readonly와 상위 aria-busy를 함께 사용합니다.",
      anatomy: [
        "Label: 입력의 이름",
        "Control: input + type / autocomplete",
        "Help / Error: aria-describedby로 연결",
      ],
      a11y: "용도에 맞는 type·autocomplete를 사용하세요. 오류가 발생해도 기존 도움말 연결을 유지합니다. 서버 검증도 동일한 오류 표시 구조로 연결하세요.",
      do: "도움말과 오류를 구체적으로 작성하고 입력값을 유지하세요.",
      dont: "placeholder만으로 이름을 제공하거나 오류가 있을 때 입력을 초기화하지 마세요.",
      related: ["search", "form-layout", "textarea", "select"],
      css: inputCss,
    },
    textarea: {
      description: "여러 줄의 내용을 입력하고 최대 글자 수와 현재 입력량을 확인합니다.",
      className: "ds-input",
      tokens: controlTokens,
      markup:
        '<div class="ds-field"><label for="{{id}}-description">프로젝트 설명</label><textarea class="ds-input" id="{{id}}-description" rows="4" maxlength="200" data-ds-counter aria-describedby="{{id}}-description-count" placeholder="프로젝트 목적을 입력하세요."></textarea><span class="ds-help" id="{{id}}-description-count" data-ds-count>0 / 200자</span></div>',
      variant:
        '<div class="ds-stack"><label class="ds-field">짧은 메모<textarea class="ds-input" rows="2" placeholder="메모 입력"></textarea></label><label class="ds-field">긴 설명<textarea class="ds-input" rows="6" placeholder="상세 내용 입력"></textarea></label></div>',
      states: `<div class="ds-stack"><label class="ds-field">Hover<textarea class="ds-input" data-demo-state="hover">입력할 수 있습니다.</textarea></label><label class="ds-field">Focus<textarea class="ds-input" data-demo-state="focus"></textarea></label><label class="ds-field">비활성<textarea class="ds-input" disabled>변경 불가</textarea></label><div class="ds-field"><label for="{{id}}-text">오류</label><textarea class="ds-input" id="{{id}}-text" aria-invalid="true" aria-describedby="{{id}}-text-error"></textarea>${error("text-error", "내용을 입력하세요.")}</div><label class="ds-field" aria-busy="true">불러오는 중<textarea class="ds-input" readonly placeholder="불러오는 중…"></textarea></label></div>`,
      stateGuide:
        "최대 글자 수는 maxlength로 제한합니다. 카운터는 입력 때마다 갱신하되 매 타자마다 live 알림을 발생시키지 않습니다. 높이는 세로로 조절할 수 있습니다.",
      anatomy: [
        "Label: 입력의 이름",
        "Textarea: rows / maxlength",
        "Counter: aria-describedby로 연결한 현재 / 최대 글자 수",
      ],
      a11y: "줄바꿈을 허용하고 세로 크기 조절을 유지하세요. 글자 수 제한은 입력 전에 안내합니다.",
      do: "충분한 입력 높이와 글자 수 안내를 제공하세요.",
      dont: "고정 높이와 overflow:hidden으로 입력 내용을 숨기지 마세요.",
      related: ["input", "form-layout"],
      css: textareaCss,
    },
    select: {
      description: "정해진 선택지 중 하나를 고릅니다. 브라우저의 기본 키보드 동작을 유지합니다.",
      className: "ds-select",
      tokens: [...controlTokens, "--ds-select-arrow-inset", "--ds-select-arrow-size"],
      markup: form(
        '<div class="ds-field"><label for="{{id}}-role"><span>담당 역할 *</span></label><select class="ds-select" name="role" id="{{id}}-role" required data-ds-label="담당 역할"><option value="">역할을 선택하세요</option><option value="design">디자인</option><option value="development">개발</option><option value="operations">운영</option></select></div>',
      ),
      variant:
        '<div class="ds-stack"><label class="ds-field">Small<select class="ds-select ds-select--sm"><option>디자인</option><option>개발</option></select></label><label class="ds-field">Medium<select class="ds-select"><optgroup label="제품팀"><option>디자인</option><option>개발</option></optgroup><optgroup label="지원팀"><option>운영</option></optgroup></select></label><label class="ds-field">Large<select class="ds-select ds-select--lg"><option>디자인</option><option>개발</option></select></label></div>',
      states: `<div class="ds-stack"><label class="ds-field">Hover<select class="ds-select" data-demo-state="hover"><option>선택 가능</option></select></label><label class="ds-field">Focus<select class="ds-select" data-demo-state="focus"><option>선택 가능</option></select></label><label class="ds-field">비활성<select class="ds-select" disabled><option>사용 불가</option></select></label><div class="ds-field"><label for="{{id}}-select-invalid">오류</label><select id="{{id}}-select-invalid" class="ds-select" aria-invalid="true" aria-describedby="{{id}}-select-error"><option>선택하세요</option></select>${error("select-error", "담당 역할을 선택하세요.")}</div><label class="ds-field" aria-busy="true">불러오는 중<select class="ds-select" disabled><option>선택지 불러오는 중…</option></select></label></div>`,
      stateGuide:
        'required 선택에는 value=""인 안내 옵션을 제공합니다. Select에는 readonly가 없어, 선택지를 불러오는 동안에는 disabled와 상위 aria-busy를 사용합니다.',
      anatomy: [
        "Label: 선택 목적",
        "Select: 네이티브 선택 컨트롤",
        "Option / Optgroup: 선택값과 그룹",
      ],
      a11y: "Tab으로 이동하고 방향키로 선택합니다. 네이티브 Select에 combobox 역할이나 별도의 키보드 이벤트를 덧씌우지 마세요. 검색·다중 선택은 후속 Forms 확장 범위입니다.",
      do: "짧고 서로 구별되는 선택지를 사용하세요.",
      dont: "옵션 변경만으로 예고 없이 페이지를 이동시키지 마세요.",
      related: ["form-layout", "input", "selection"],
      css: selectCss,
    },
    switch: {
      description: "토글 스위치는 알림이나 자동 저장처럼 변경 즉시 적용되는 설정을 켜고 끌 때 사용합니다.",
      tokens: ["--ds-switch-track", "--ds-color-action", "--ds-on-action", "--ds-color-focus", "--ds-radius-full", "--ds-duration-fast"],
      markup: `<div class="ds-switch-list">
  <label class="ds-switch-field">
    <span>푸시 알림</span>
    <input class="ds-switch" type="checkbox" role="switch" name="push">
  </label>
  <label class="ds-switch-field">
    <span>자동 저장</span>
    <input class="ds-switch" type="checkbox" role="switch" name="autosave" checked>
  </label>
</div>`,
      states: `<div class="ds-switch-list">
  <label class="ds-switch-field">
    <span>문자 알림 · 비활성</span>
    <input class="ds-switch" type="checkbox" role="switch" disabled>
  </label>
  <label class="ds-switch-field">
    <span>보안 알림 · 비활성</span>
    <input class="ds-switch" type="checkbox" role="switch" checked disabled>
  </label>
</div>`,
      css: switchCss,
    },
    selection: {
      description:
        "Checkbox는 여러 항목을 선택할 때, Radio는 하나만 선택할 때 사용합니다.",
      className: "ds-check",
      tokens: [
        "--ds-control-height-md",
        "--ds-spacing-unit",
        "--ds-color-action",
        "--ds-on-action",
        "--ds-color-focus",
      ],
      markup:
        '<div class="ds-stack"><fieldset class="ds-fieldset"><legend>알림 채널 · 복수 선택</legend><div class="ds-cluster"><label class="ds-check"><input type="checkbox" checked>이메일</label><label class="ds-check"><input type="checkbox">문자</label></div></fieldset><fieldset class="ds-fieldset"><legend>공개 범위 · 단일 선택</legend><div class="ds-cluster"><label class="ds-check"><input type="radio" name="{{id}}-visibility" value="all" checked>전체</label><label class="ds-check"><input type="radio" name="{{id}}-visibility" value="team">팀만</label></div></fieldset></div>',
      variant:
        '<div class="ds-stack"><label class="ds-check"><input type="checkbox" checked>선택된 Checkbox</label><label class="ds-check"><input type="checkbox" data-ds-indeterminate>부분 선택 Checkbox</label></div>',
      states: `<div class="ds-stack"><label class="ds-check" data-demo-state="hover"><input type="checkbox">Hover</label><label class="ds-check"><input type="checkbox" data-demo-state="focus">Focus</label><label class="ds-check"><input type="checkbox" disabled checked>비활성 선택</label><div class="ds-field"><label class="ds-check"><input type="checkbox" aria-invalid="true" aria-describedby="{{id}}-check-error">이용 약관 동의</label>${error("check-error", "계속하려면 이용 약관에 동의하세요.")}</div><fieldset class="ds-fieldset" disabled aria-busy="true"><legend>설정 불러오는 중</legend><label class="ds-check"><input type="checkbox">이메일 알림</label></fieldset></div>`,
      stateGuide:
        "Space로 Checkbox를 전환하고 방향키로 Radio를 선택합니다. 라벨 클릭도 동작합니다. 부분 선택은 indeterminate 프로퍼티로 설정합니다. 로딩은 그룹에 aria-busy, 컨트롤에 disabled를 적용합니다.",
      anatomy: [
        "Group: Fieldset + Legend",
        "Control: 네이티브 checkbox / radio",
        "Label: 상태가 바뀌어도 동일한 이름",
      ],
      a11y: "Radio 그룹에는 같은 name을 사용하고 다른 그룹과는 구분하세요. Compare에서는 그룹 이름과 연결 ID를 프리뷰마다 분리합니다.",
      do: "복수 선택·단일 선택의 의미에 맞게 선택하세요.",
      dont: "Radio를 Checkbox처럼 독립적으로 만들거나 비활성 그룹을 색상만으로 표시하지 마세요.",
      related: ["switch", "form-layout", "select", "input"],
      css: checkboxCss,
    },
  };
  Object.values(entries).forEach((item) => {
    item.script =
      "// HTML은 forms.js를 이미 연결합니다. 동적으로 추가한 마크업은 아래처럼 초기화합니다.\nwindow.DSForms.init(document);\n\n// 실제 비동기 요청을 연결할 때 사용하세요.\n// DSForms.setLoading(button, true);\n// 요청 완료 후 DSForms.setLoading(button, false);\n// form의 ds:form-valid 이벤트에서 실제 저장 동작을 연결하세요.";
  });
  return entries;
})();

export default DS_CORE_DOCS;
