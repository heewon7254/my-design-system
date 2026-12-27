import { iconMarkup } from "../components/common/Icon/icons";
import badgeCss from "../components/common/Badge/index.css?raw";

// 데이터 표시와 피드백 예제 정의
const DS_DISPLAY_DOCS = (() => {
  /* 데이터 표시와 피드백 컴포넌트의 예제입니다. */
  // 예제 버튼 마크업 생성
  const btn = (label, attrs = "", variant = "") =>
    `<button type="button" class="ds-button ${variant}" ${attrs}>${label}</button>`;
  // 배지 마크업 생성
  const badgeIcons = { info: "info", success: "check", warning: "warning", danger: "blocked" };
  const badge = (label, tone = "neutral") =>
    `<span class="ds-badge ds-badge--${tone}">${badgeIcons[tone] ? iconMarkup(badgeIcons[tone], "sm") : ""}${label}</span>`;
  // 알림 아이콘 마크업 생성
  const alertIcon = (tone) =>
    window.DSFeedback.statusIcon(tone).outerHTML.replace("ds-toast__icon", "ds-alert__icon");
  // 알림 마크업 생성
  const alert = (tone, title, text) =>
    `<div class="ds-alert ds-alert--${tone}">${alertIcon(tone)}<div><strong>${title}</strong><p>${text}</p></div></div>`;
  // 아바타 마크업 생성
  const avatar = (name, initial, extra = "") =>
    `<span class="ds-avatar ${extra}" role="img" aria-label="${name}">${initial}</span>`;
  // 데이터 표 마크업 생성
  const dataTable = (modifier = "") =>
    `<div class="ds-table-wrap" tabindex="0" role="region" aria-label="프로젝트 목록, 가로 스크롤 가능"><table class="ds-table ${modifier}"><caption>프로젝트 현황</caption><thead><tr><th scope="col">프로젝트</th><th scope="col">상태</th><th scope="col">담당자</th></tr></thead><tbody><tr><th scope="row">디자인 시스템</th><td>${badge("진행 중", "info")}</td><td>김민수</td></tr><tr><th scope="row">서비스 가이드</th><td>${badge("완료", "success")}</td><td>이지원</td></tr><tr><th scope="row">운영 도구</th><td>${badge("검토 필요", "warning")}</td><td>박서연</td></tr></tbody></table></div>`;
  const skeleton =
    '<div class="ds-stack" aria-hidden="true"><div class="ds-skeleton" style="width:40%;height:1.25em"></div><div class="ds-skeleton"></div><div class="ds-skeleton" style="width:75%"></div></div>';
  // 토스트 예제 마크업 생성
  const toastSample = (message, tone) =>
    `<div class="ds-toast-region ds-toast-region--sample"><div class="ds-toast ds-toast--${tone}">${window.DSFeedback.statusIcon(tone).outerHTML}<span class="ds-toast__message">${message}</span><span class="ds-button ds-button--text ds-button--sm ds-toast__close" aria-hidden="true">${window.DSFeedback.closeIcon}</span></div></div>`;
  // 빈 상태 마크업 생성
  const empty = (title, description, icon = "∅", action = "") =>
    `<div class="ds-empty"><span class="ds-empty__icon" aria-hidden="true">${icon}</span><h3>${title}</h3><p>${description}</p>${action}</div>`;
  const runtime = {
    runtime: "feedback.js",
    script:
      '// HTML에서 feedback.js를 연결합니다. 동적으로 추가한 영역은 초기화하세요.\nwindow.DSFeedback.init(document);\n\n// 실제 작업의 성공/실패 결과에 연결하세요.\n// DSFeedback.notify(source, { message: "변경사항을 저장했습니다.", tone: "success", duration: 5000 });\n// 오류·중요 알림은 duration: 0으로 닫기 전까지 유지합니다.',
  };
  const surfaceTokens = [
    "--ds-component-radius",
    "--ds-component-padding",
    "--ds-ui-surface",
    "--ds-ui-text",
    "--ds-ui-border",
    "--ds-space-16",
  ];
  const staticGuide =
    "정적 정보에는 hover·focus·disabled·invalid를 부여하지 않습니다. 내부의 버튼·링크에만 해당 상태를 적용합니다. 데이터의 오류·로딩·빈 상태는 내용을 대체하는 패턴으로 표현합니다.";
  return {
    card: {
      description:
        "관련 정보를 제목·본문·액션으로 묶습니다. 카드의 넉넉한 radius는 입력·버튼과 독립적으로 유지합니다.",
      className: "ds-card",
      tokens: [...surfaceTokens, "--ds-component-elevation"],
      markup: `<article class="ds-card ds-stack"><header class="ds-cluster ds-cluster--between"><h3>디자인 시스템</h3>${badge("진행 중", "info")}</header><p>같은 토큰과 컴포넌트로 제품의 화면을 일관되게 구성합니다.</p><footer class="ds-cluster"><a class="ds-link" href="#component-table">프로젝트 현황 보기</a></footer></article>`,
      variant:
        '<div class="ds-stack"><article class="ds-card ds-card--elevated"><h3>Elevated</h3><p>스코프별 그림자 강도를 적용합니다.</p></article><article class="ds-card ds-card--glass"><h3>Glass</h3><p>표면색에 맞춘 반투명 배경입니다.</p></article><a class="ds-card ds-card--interactive" href="#component-list"><h3>전체가 링크인 카드 →</h3><p>목록 문서로 이동합니다.</p></a></div>',
      states: `<div class="ds-stack"><a class="ds-card ds-card--interactive" href="#component-list" data-demo-state="hover"><h3>Hover</h3><p>이동 가능한 카드만 강조합니다.</p></a><a class="ds-card ds-card--interactive" href="#component-list" data-demo-state="focus"><h3>Focus</h3><p>Tab으로도 확인할 수 있습니다.</p></a><article class="ds-card" aria-busy="true" aria-label="프로젝트 불러오는 중">${skeleton}<span class="ds-visually-hidden">불러오는 중</span></article></div>`,
      stateGuide: staticGuide,
      anatomy: [
        "Root: article 또는 실제 목적지가 있는 a",
        "Header: 제목과 상태",
        "Body: 관련 정보",
        "Footer: 선택적인 링크·액션",
      ],
      a11y: "전체가 링크인 카드 안에 버튼이나 링크를 중첩하지 마세요. 여러 액션이 필요하면 article 안에 개별 액션을 배치합니다. 제목 위계는 실제 문서에 맞춰 조정하세요.",
      do: "정보의 연관성을 기준으로 묶고 주요 이동 대상을 명확히 하세요.",
      dont: "정적 카드를 클릭 가능한 것처럼 꾸미거나 모든 카드에 그림자를 겹치지 마세요.",
      related: ["table", "badge", "list", "empty"],
      css: `.ds-card {
  padding: var(--ds-component-padding);
  border: 1px solid var(--ds-ui-border);
  border-radius: var(--ds-component-radius);
  background: var(--ds-ui-surface);
  color: var(--ds-ui-text);
}
.ds-card--elevated {
  box-shadow: var(--ds-component-elevation);
}`,
    },
    table: {
      description:
        "행·열의 관계를 네이티브 Table로 표현합니다. Form과 Dense 변형을 같은 토큰 체계로 관리합니다.",
      className: "ds-table",
      tokens: ["--ds-base-font-size", "--ds-spacing-unit", "--ds-ui-border", "--ds-color-subtle"],
      markup: dataTable(),
      variant: `<div class="ds-stack"><table class="ds-table ds-table--form"><caption>프로젝트 기본 정보 · Form</caption><tbody><tr><th scope="row">프로젝트</th><td>디자인 시스템</td></tr><tr><th scope="row">담당자</th><td>김민수</td></tr><tr><th scope="row">상태</th><td>${badge("진행 중", "info")}</td></tr></tbody></table>${dataTable("ds-table--dense")}</div>`,
      states: `<div class="ds-stack"><table class="ds-table"><caption>검색 결과 없음</caption><thead><tr><th scope="col">프로젝트</th><th scope="col">담당자</th></tr></thead><tbody><tr><td colspan="2">검색 조건에 맞는 프로젝트가 없습니다.</td></tr></tbody></table><div class="ds-card" aria-busy="true" aria-label="목록 불러오는 중">${skeleton}</div>${alert("danger", "목록을 불러오지 못했습니다.", "연결 상태를 확인한 뒤 다시 시도하세요.", "×")}</div>`,
      stateGuide:
        "행 Hover는 읽기 보조이며 선택 상태가 아닙니다. 작은 화면에서는 표만 가로 스크롤하며 키보드로도 이동합니다. 정렬·행 선택·고정 컬럼 등 고급 Data Grid 기능은 6단계에서 제공합니다.",
      anatomy: [
        "Caption: 표의 목적",
        'Thead / Th: scope="col" 열 제목',
        'Tbody / Th: scope="row" 행 제목',
        "Scroll region: 좁은 화면의 가로 스크롤",
      ],
      a11y: "표의 구조를 유지하고 좁은 화면에서 셀을 임의로 숨기지 마세요. 가로 스크롤 영역에는 접근 가능한 이름과 키보드 포커스를 제공합니다. 표 자체에 grid 역할을 부여하지 않습니다.",
      do: "수치·상태 등 비교가 필요한 데이터를 표로 구성하세요.",
      dont: "레이아웃 배치 용도로 표를 사용하거나 단순 표에 Data Grid 키보드 모델을 추가하지 마세요.",
      related: ["badge", "list", "empty", "progress"],
      css: `.ds-table {
  width: 100%;
  border-collapse: collapse;
  font-size: inherit;
}
.ds-table th,
.ds-table td {
  padding: calc(var(--ds-spacing-unit) * 2);
  border-bottom: 1px solid var(--ds-ui-border);
}
.ds-table--dense th,
.ds-table--dense td {
  padding: var(--ds-spacing-unit) calc(var(--ds-spacing-unit) * 2);
}`,
    },
    badge: {
      description:
        "짧은 상태·분류·개수를 표시합니다. 의미 색상은 브랜드와 분리하고 아이콘·문구를 함께 사용합니다.",
      className: "ds-badge",
      tokens: [
        "--ds-fs-sm",
        "--ds-spacing-unit",
        "--ds-color-action",
        "--ds-status-success-text",
        "--ds-status-warning-text",
      ],
      markup: `<div class="ds-cluster">${badge("기본")}${badge("새 소식", "brand")}${badge("완료", "success")}${badge("검토 필요", "warning")}${badge("실패", "danger")}${badge("진행 중", "info")}</div>`,
      variant: `<div class="ds-cluster"><span class="ds-badge ds-badge--sm">Small</span><span class="ds-badge">Medium</span><span class="ds-badge ds-badge--lg">Large</span><span class="ds-tag">Design</span><span class="ds-badge ds-badge--brand" aria-label="읽지 않은 알림 128개">99+</span></div>`,
      states: `<div class="ds-stack"><p>${badge("보관됨")} 상태를 문구로 구별합니다.</p><p>${badge("처리 중", "info")} 진행 상황은 Progress와 함께 안내할 수 있습니다.</p></div>`,
      stateGuide:
        "Badge·Tag는 정적 레이블입니다. disabled·invalid·focus를 부여하지 않습니다. 선택형 Chip이나 삭제 가능한 Tag Input은 후속 Forms 확장 범위입니다.",
      anatomy: [
        "Container: 짧은 레이블",
        "Icon: 의미를 보조하는 장식",
        "Text / Accessible label: 상태 또는 실제 개수",
      ],
      a11y: '색상만으로 상태를 구분하지 마세요. 99+처럼 축약한 수치는 aria-label로 실제 개수를 알립니다. 정적 배지에 role="status"를 반복해서 적용하지 않습니다.',
      do: "간결하고 같은 의미의 문구를 일관되게 사용하세요.",
      dont: "색상만 다른 빈 점으로 상태를 표시하거나 정적 배지를 버튼처럼 만들지 마세요.",
      related: ["alert", "table", "card"],
      css: badgeCss,
    },
    avatar: {
      ...runtime,
      description:
        "사람·팀의 이미지를 표시하고, 이미지가 없거나 로딩에 실패하면 이니셜로 대체합니다.",
      className: "ds-avatar",
      tokens: ["--ds-control-height-md", "--ds-color-subtle", "--ds-color-link", "--ds-ui-surface"],
      markup: `<div class="ds-cluster">${avatar("김민수", "김")}${avatar("디자인팀", "DS", "ds-avatar--square")}<span class="ds-avatar" role="img" aria-label="이지원" data-ds-avatar><img alt="" src="data:image/png;base64,broken"><span data-ds-avatar-fallback hidden aria-hidden="true">이</span></span></div><p class="ds-help">세 번째 아바타는 이미지 로딩 실패 시 이니셜로 전환되는 예제입니다.</p>`,
      variant: `<div class="ds-stack"><div class="ds-cluster">${avatar("김민수", "김", "ds-avatar--sm")}${avatar("이지원", "이")}${avatar("박서연", "박", "ds-avatar--lg")}</div><div class="ds-avatar-group" role="group" aria-label="프로젝트 참여자 3명">${avatar("김민수", "김")}${avatar("이지원", "이")}${avatar("박서연", "박")}</div></div>`,
      states:
        '<div class="ds-cluster"><span class="ds-avatar ds-avatar--placeholder" role="img" aria-label="프로필 이미지 없음">?</span><span class="ds-avatar" role="img" aria-label="프로필 불러오는 중" aria-busy="true"><span class="ds-skeleton" aria-hidden="true"></span></span></div>',
      stateGuide:
        "이미지 실패는 이니셜 또는 일반 아이콘으로 대체합니다. 아바타 자체는 정적이며 프로필 이동이 필요하면 이름이 있는 링크로 감싸세요.",
      anatomy: [
        "Root: 이름을 제공하는 컨테이너",
        'Image: decorative alt="", 부모 이름과 중복 방지',
        "Fallback: 이니셜 또는 일반 아이콘",
      ],
      a11y: "옆에 같은 이름이 이미 표시되면 장식 아바타는 aria-hidden으로 중복 낭독을 피하세요. 이미지 URL이 실패해도 사람 이름은 유지합니다.",
      do: "이미지 유무와 무관하게 식별 가능한 이름을 제공하세요.",
      dont: "이미지를 못 불러왔을 때 깨진 이미지 아이콘을 그대로 노출하지 마세요.",
      related: ["card", "list", "badge"],
      css: `.ds-avatar {
  display: inline-grid;
  place-items: center;
  width: var(--ds-control-height-md);
  height: var(--ds-control-height-md);
  border-radius: 50%;
  overflow: hidden;
}
.ds-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}`,
    },
    list: {
      description: "항목을 순서대로 나열하거나, 이름과 값의 관계를 Description List로 표시합니다.",
      className: "ds-list",
      tokens: ["--ds-space-16", "--ds-spacing-unit", "--ds-ui-border", "--ds-ui-text"],
      markup:
        '<ul class="ds-list ds-list--plain"><li class="ds-list-item"><div><strong>디자인 시스템</strong><p>공통 토큰과 컴포넌트</p></div></li><li class="ds-list-item"><div><strong>서비스 가이드</strong><p>일관된 제품 사용 경험</p></div></li></ul>',
      variant:
        '<div class="ds-stack"><ul class="ds-list"><li>일관된 토큰</li><li>재사용 가능한 컴포넌트</li></ul><ol class="ds-list"><li>정보 입력</li><li>입력값 확인</li><li>완료</li></ol><dl class="ds-description"><dt>프로젝트</dt><dd>디자인 시스템</dd><dt>담당자</dt><dd>김민수</dd><dt>설명</dt><dd>여러 줄의 긴 값도 줄바꿈하여 표시합니다.</dd></dl></div>',
      states:
        '<ul class="ds-list ds-list--plain"><li><a class="ds-list-item ds-list-item--link" href="#component-card" data-demo-state="hover">카드 문서 보기 →</a></li><li><a class="ds-list-item ds-list-item--link" href="#component-table" data-demo-state="focus">표 문서 보기 →</a></li><li class="ds-list-item"><span>보관된 프로젝트 · 조회만 가능</span></li></ul>',
      stateGuide: staticGuide,
      anatomy: [
        "List: ul 또는 ol",
        "Item: li + 실제 이동 대상인 a",
        "Description: dl 안의 dt / dd",
      ],
      a11y: "순서가 의미 있으면 ol, 그렇지 않으면 ul을 사용합니다. 키-값 정보는 dl로 관계를 표현하세요. 클릭할 수 있는 행은 실제 링크로 만듭니다.",
      do: "제목·부가 설명의 위계를 유지하고 긴 값은 줄바꿈하세요.",
      dont: "목록의 점을 숨기기 위해 모든 li를 div로 바꾸지 마세요.",
      related: ["card", "table", "avatar"],
      css: `.ds-list {
  padding-inline-start: 1.5em;
}
.ds-list--plain {
  padding: 0;
  list-style: none;
}
.ds-list-item {
  display: flex;
  padding: var(--ds-space-16);
  border-bottom: 1px solid var(--ds-ui-border);
}
.ds-description {
  display: grid;
  grid-template-columns: minmax(5em, 1fr) 2fr;
  gap: var(--ds-spacing-unit);
}`,
    },
    alert: {
      ...runtime,
      description: "사용자가 지금 알아야 하는 상태나 해결 방법을 콘텐츠 가까이에 표시합니다.",
      className: "ds-alert",
      tokens: [
        "--ds-component-radius",
        "--ds-status-info-text",
        "--ds-status-warning-text",
        "--ds-status-danger-text",
        "--ds-status-success-text",
      ],
      jsx: `import { Alert } from "./components/common/Alert";
import { Button } from "./components/common/Button";

export function ReviewNotice({ onSave }) {
  return (
    <Alert
      variant="warning"
      title="변경사항이 남아 있습니다."
      action={<Button onClick={onSave}>저장</Button>}
    >
      페이지를 떠나기 전에 저장하세요.
    </Alert>
  );
}`,
      markup: alert(
        "info",
        "검토가 필요한 항목이 있습니다.",
        "담당자 정보를 확인한 뒤 다음 단계로 진행하세요.",
        "i",
      ),
      variant: `<div class="ds-stack">${alert("success", "저장 완료", "변경사항이 반영되었습니다.", "✓")}${alert("warning", "변경사항이 남아 있습니다.", "페이지를 떠나기 전에 저장하세요.", "!")}${alert("danger", "저장하지 못했습니다.", "필수 항목을 확인하고 다시 시도하세요.", "×")}</div>`,
      states: `<div class="ds-stack"><div class="ds-alert ds-alert--info" data-ds-inline-alert>${alertIcon("info")}<div><strong>닫을 수 있는 안내</strong><p>설명은 닫기 전까지 유지됩니다.</p></div>${btn(window.DSFeedback.closeIcon, 'data-ds-alert-close aria-label="안내 닫기"', "ds-alert__close")}</div><p data-ds-alert-result role="status"></p></div>`,
      stateGuide:
        '초기 화면의 정적 Alert는 자동으로 낭독시키지 않습니다. 동적으로 발생한 중요한 오류에는 role="alert", 일반 상태 변화에는 role="status"를 사용하세요. 닫은 후에는 트리거 또는 가까운 안내로 포커스를 이동합니다.',
      anatomy: [
        "Icon: 색상 외의 의미 단서",
        "Title / Body: 상황과 해결 방법",
        "Close: 선택적인 회색 원형 X 버튼",
      ],
      a11y: "색과 아이콘, 문구를 함께 제공합니다. 초기 Alert를 모두 assertive로 읽지 않도록 하세요. 필수 조치 정보는 사용자가 처리하기 전 임의로 사라지지 않아야 합니다.",
      do: "상황과 다음 행동을 함께 안내하세요.",
      dont: "성공·주의·오류를 브랜드색 하나로 표현하거나 자동으로 지우지 마세요.",
      related: ["toast", "empty", "input"],
      css: `.ds-alert {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: clamp(12px, var(--ds-space-16), 16px);
  border: 1px solid var(--ds-feedback-border);
  border-radius: min(12px, var(--ds-component-radius));
}
.ds-alert strong {
  color: var(--ds-feedback-text);
}
.ds-alert p {
  color: var(--ds-ui-text);
}
/* 의미 색상은 브랜드와 별개로 유지됩니다. 전체 스타일은 components.css에서 확인하세요. */`,
    },
    toast: {
      ...runtime,
      description:
        "현재 작업을 방해하지 않는 짧은 결과를 알립니다. Client는 하단 중앙, Admin은 우측 상단에 표시합니다.",
      className: "ds-toast",
      tokens: [
        "--ds-component-radius",
        "--ds-component-elevation",
        "--ds-z-toast",
        "--ds-status-success-text",
      ],
      markup: `<div class="ds-cluster">${btn("저장 알림 보기", 'data-ds-toast-trigger="변경사항을 저장했습니다." data-tone="success"')}${btn("오류 알림 보기", 'data-ds-toast-trigger="저장하지 못했습니다. 연결 상태를 확인하세요." data-tone="danger" data-duration="0"', "ds-button--outline")}</div><p class="ds-help">일반 알림은 5초 뒤 닫힙니다. 마우스·포커스가 머무르면 유지되고 오류는 직접 닫을 때까지 남습니다.</p><div class="ds-toast-region" data-ds-notifications aria-live="polite" aria-relevant="additions" aria-label="알림"></div>`,
      variant: `<div class="ds-stack"><p class="ds-help">상태별 스타일 미리보기입니다. 실제 닫기·유지 동작은 위의 알림 버튼으로 확인하세요.</p>${toastSample("변경사항을 저장했습니다.", "success")}${toastSample("저장하지 못했습니다. 연결 상태를 확인하세요.", "danger")}${toastSample("저장하지 않은 변경사항이 있습니다.", "warning")}${toastSample("새로운 업데이트가 있습니다.", "info")}</div>`,
      states: `<div class="ds-stack">${btn("실행 취소가 있는 알림", 'data-ds-toast-trigger="항목을 보관했습니다." data-tone="info" data-action="실행 취소" data-duration="0"', "ds-button--outline")}<p class="ds-help" data-ds-toast-action-result role="status"></p><div class="ds-toast-region" data-ds-notifications aria-live="polite" aria-relevant="additions" aria-label="알림"></div></div>`,
      stateGuide:
        "마우스가 머무르거나 내부에 키보드 포커스가 있으면 타이머를 정지합니다. 액션이 있거나 오류인 알림은 자동으로 닫지 않습니다. 최대 3개를 유지하고 포커스가 있는 알림은 새 알림으로 제거하지 않습니다.",
      anatomy: [
        "Region: 스코프별 위치와 live 알림 영역",
        "Message: 아이콘 + 결과 문구",
        "Action / Close: 선택 액션과 닫기",
      ],
      a11y: "알림 발생만으로 포커스를 이동하지 마세요. 닫기 버튼으로 닫았을 때는 원래 트리거로 돌아갑니다. 화면·스크린리더 알림을 중복하지 않도록 지역의 live 속성을 사용합니다.",
      do: "작업 결과를 간결하게 알리고 중요한 내용은 유지하세요.",
      dont: "필수 입력 오류를 Toast만으로 알리거나 작업 도중 포커스를 빼앗지 마세요.",
      related: ["alert", "progress", "empty"],
      css: `.ds-toast-region {
  position: fixed;
  z-index: var(--ds-z-toast);
  display: grid;
  gap: var(--ds-space-8);
  pointer-events: none;
}
.ds-toast-region .ds-toast {
  position: static;
  pointer-events: auto;
  box-shadow: var(--ds-component-elevation);
}`,
    },
    progress: {
      ...runtime,
      description:
        "진행률을 알 수 있으면 Progress, 알 수 없으면 Spinner와 설명을 사용합니다. Skeleton은 콘텐츠 구조를 유지합니다.",
      className: "ds-progress",
      tokens: ["--ds-color-action", "--ds-color-subtle", "--ds-duration-normal", "--ds-radius-sm"],
      markup: `<div class="ds-stack" data-ds-progress-demo><label class="ds-field" for="{{id}}-progress"><span>파일 준비 <output data-ds-progress-label>35%</output></span><progress class="ds-progress" id="{{id}}-progress" max="100" value="35">35%</progress></label><div class="ds-cluster">${btn("진행률 체험", "data-ds-progress-start")}${btn("초기화", "data-ds-progress-reset", "ds-button--outline")}</div><p class="ds-help" data-ds-progress-result role="status"></p></div>`,
      variant: `<div class="ds-stack"><div class="ds-cluster" role="status"><span class="ds-spinner" aria-hidden="true"></span><span>내용을 불러오는 중입니다.</span></div><section class="ds-card ds-stack" aria-busy="true" aria-label="프로젝트 불러오는 중">${skeleton}<span class="ds-visually-hidden">불러오는 중</span></section></div>`,
      states:
        '<div class="ds-stack"><label class="ds-field">진행 중<progress class="ds-progress" max="100" value="65">65%</progress></label><label class="ds-field">완료<progress class="ds-progress" max="100" value="100">100%</progress></label><div class="ds-cluster"><span class="ds-spinner" aria-hidden="true"></span><span>진행률을 확인하는 중입니다.</span></div></div>',
      stateGuide:
        "진행률 체험은 문서용 로컬 예제입니다. 중복 시작을 막고 완료·초기화를 지원합니다. 화면에는 현재 수치를 표시하되 매 단계마다 live 낭독하지 않고 완료 시 한 번 알립니다. 모션 감소 환경에서는 회전·펄스를 끕니다.",
      anatomy: [
        "Label: 어떤 작업인지 설명",
        "Progress: value / max",
        "Spinner: 장식 회전 + 상태 문구",
        "Skeleton: aria-busy 영역 안의 장식",
      ],
      a11y: "퍼센트를 모를 때 임의의 수치를 만들지 마세요. Skeleton은 aria-hidden으로 숨기고 부모의 이름과 aria-busy로 상태를 안내합니다.",
      do: "기다리는 작업과 완료 여부를 설명하세요.",
      dont: "무한 회전만 표시하거나 진행할 때마다 스크린리더로 퍼센트를 읽지 마세요.",
      related: ["toast", "card", "empty"],
      css: `.ds-progress {
  width: 100%;
  height: 12px;
  accent-color: var(--ds-color-action);
}
.ds-spinner {
  border: 3px solid var(--ds-color-border);
  border-top-color: var(--ds-color-action);
  border-radius: 50%;
}
@media (prefers-reduced-motion: reduce) {
  .ds-spinner,
  .ds-skeleton {
    animation: none;
  }
}`,
    },
    empty: {
      ...runtime,
      description:
        "데이터 없음·검색 결과 없음·조회 오류를 구분하고, 사용자가 할 수 있는 다음 행동을 제안합니다.",
      className: "ds-empty",
      tokens: [...surfaceTokens, "--ds-color-subtle"],
      markup: empty(
        "프로젝트가 아직 없습니다.",
        "프로젝트를 만들면 이곳에서 확인할 수 있습니다.",
        "＋",
        '<a class="ds-button" href="#component-form-layout">프로젝트 만들기</a>',
      ),
      variant: `<div class="ds-stack">${empty("검색 결과가 없습니다.", "검색어나 필터 조건을 변경해 보세요.", "⌕")}${empty("목록을 불러오지 못했습니다.", "연결 상태를 확인한 뒤 다시 시도하세요.", "!", btn("다시 시도", "data-ds-empty-retry", "ds-button--outline"))}<p class="ds-help" data-ds-empty-result role="status"></p></div>`,
      states: `<div class="ds-stack">${empty("권한이 없습니다.", "이 항목을 보려면 담당자에게 접근 권한을 요청하세요.", "!")}<div class="ds-card" aria-busy="true" aria-label="목록 불러오는 중">${skeleton}</div></div>`,
      stateGuide:
        "조회 중에는 Skeleton, 조회가 끝난 뒤 항목이 0개면 Empty State를 표시합니다. 오류·권한 없음은 데이터가 없는 상태와 구분합니다. 재시도 버튼은 로딩 후 결과를 알리는 문서용 예제입니다.",
      anatomy: [
        "Icon: 상황을 보조하는 장식",
        "Title: 현재 상태",
        "Description: 이유 또는 해결 방법",
        "Action: 다음 행동",
      ],
      a11y: "장식 아이콘은 숨기고 상태를 제목과 문장으로 설명합니다. 다음 행동은 구체적인 링크 또는 버튼으로 제공하며 자동으로 포커스를 이동하지 않습니다.",
      do: "원인에 맞는 안내와 실제로 가능한 행동을 제공하세요.",
      dont: "네트워크 오류나 권한 부족을 데이터 없음으로 표시하지 마세요.",
      related: ["progress", "alert", "table"],
      css: `.ds-empty {
  display: grid;
  justify-items: center;
  gap: var(--ds-space-16);
  padding: calc(var(--ds-component-padding) * 2);
  text-align: center;
}`,
    },
    tooltip: {
      ...runtime,
      description:
        "짧은 보충 설명을 마우스와 키보드 포커스로 제공합니다. 필수 정보나 액션은 Tooltip 안에 넣지 않습니다.",
      className: "ds-tooltip",
      tokens: ["--ds-ui-text", "--ds-ui-surface", "--ds-radius-sm", "--ds-z-dropdown"],
      markup: `<span class="ds-tip" data-ds-tip>${btn("공개 범위 도움말", 'aria-describedby="{{id}}-tip"', "ds-button--outline")}<span class="ds-tooltip" id="{{id}}-tip" role="tooltip" popover="manual">팀만 선택하면 프로젝트 참여자에게만 공개됩니다.</span></span><p class="ds-help">Hover 또는 Tab으로 확인하세요. Escape로 닫을 수 있습니다.</p>`,
      variant: `<div class="ds-cluster"><span class="ds-tip" data-ds-tip>${btn("ⓘ", 'aria-label="저장 정책" aria-describedby="{{id}}-tip-icon"', "ds-button--icon ds-button--outline")}<span class="ds-tooltip" id="{{id}}-tip-icon" role="tooltip" popover="manual">변경사항은 저장 버튼을 눌러야 반영됩니다.</span></span><span class="ds-tip" data-ds-tip>${btn("긴 설명", 'aria-describedby="{{id}}-tip-long"', "ds-button--text")}<span class="ds-tooltip" id="{{id}}-tip-long" role="tooltip" popover="manual">설명이 길어지면 줄바꿈하고 화면 경계를 넘지 않도록 위치를 조정합니다.</span></span></div>`,
      states:
        "<p>기본: 숨김 · Hover/Focus: 표시 · Escape: 닫힘. 비활성 버튼에는 Tooltip을 필수 설명으로 사용하지 않습니다.</p>",
      stateGuide:
        "Tooltip 위로 마우스를 옮겨도 유지하며, 트리거와 설명에서 모두 벗어나면 닫습니다. Escape로 닫은 후 같은 Hover/Focus가 유지되는 동안에는 다시 열지 않습니다. 포커스를 Tooltip으로 이동시키지 않습니다.",
      anatomy: [
        "Trigger: 접근 가능한 이름이 있는 컨트롤",
        'Description: role="tooltip" + 고유 ID',
        "Connection: aria-describedby",
      ],
      a11y: "컨트롤의 이름과 설명을 구분하고 필수 도움말은 화면에 직접 표시하세요. 키보드 포커스에서도 동작하며 Tooltip 안에는 링크·버튼을 넣지 않습니다.",
      do: "짧은 보충 설명에 사용하고 Escape와 포인터 이동을 지원하세요.",
      dont: "필수 오류 안내를 숨기거나 Hover에서만 작동하게 만들지 마세요.",
      related: ["input", "button", "alert"],
      css: `.ds-tooltip[popover] {
  position: fixed;
  margin: 0;
  max-width: min(18rem, calc(100vw - 24px));
  padding: var(--ds-space-8) var(--ds-space-12);
  background: var(--ds-ui-text);
  color: var(--ds-ui-surface);
  border-radius: var(--ds-radius-sm);
}
/* feedback.js는 초점을 유지하면서 수동 팝오버의 위치를 지정합니다. */`,
    },
  };
})();

export default DS_DISPLAY_DOCS;
