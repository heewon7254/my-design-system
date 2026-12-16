/* 문서에서 사용하는 가이드와 로컬 화면 패턴입니다. */
"use strict";
// HTML 특수 문자 이스케이프
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
// 가이드 코드 블록 마크업 생성
const code = (s) =>
  `<section class="docs-block"><div class="docs-code-panel"><pre class="docs-code"><code>${esc(s)}</code></pre><button type="button" class="docs-control" data-docs-copy>코드 복사</button></div><p role="status"></p></section>`;
// 입력 필드 마크업 생성
const field = (name, label, type = "text", extra = "") =>
  `<label class="ds-field"><span class="ds-label">${label}</span><input class="ds-input" name="${name}" type="${type}" ${extra}></label>`;
// 버튼 생성
const button = (label) => `<button class="ds-button" type="submit">${label}</button>`;
// 예제 양식 마크업 생성
const form = (kind, body) =>
  `<form class="ds-stack" data-ds-validate data-pattern="${kind}">${body}<p role="status" data-ds-form-result></p><p role="status" data-pattern-result></p></form>`;
const reservationDraft = `
  <section class="docs-block" id="pattern-reservation">
    <h2>Client 예약 흐름</h2>
    <ol>
      <li>예약할 서비스 선택</li>
      <li>가능한 날짜와 시간 선택</li>
      <li>예약 정보 입력 및 내용 확인</li>
      <li>예약 완료</li>
    </ol>
    <p class="docs-note">공통 컴포넌트를 정리한 뒤 예약 화면 예제를 구현할 예정입니다. 날짜와 시간을 선택하는 화면에는 스크롤 중에도 다음 단계로 이동할 수 있도록 하단에 Sticky CTA를 추가할 예정입니다.</p>
  </section>`;
const patterns = [
  [
    "login",
    "로그인",
    "이메일·비밀번호를 검증하고 오류가 난 첫 입력으로 초점을 옮깁니다. 인증 실패는 계정 존재 여부를 노출하지 않는 문구로 안내하세요.",
    form(
      "login",
      field("email", "이메일", "email", 'required autocomplete="username"') +
        field("password", "비밀번호", "password", 'required autocomplete="current-password"') +
        button("로그인"),
    ),
    "component-input",
  ],
  [
    "search",
    "검색·목록",
    "검색 조건을 적용하면 결과 수와 빈 상태를 함께 갱신합니다. 실제 제품에서는 필터·정렬·페이지를 URL에 보존하세요.",
    form(
      "search",
      field("query", "제목 검색", "search") +
        button("검색") +
        "<ul data-pattern-list><li>디자인 시스템 시작하기</li><li>토큰 사용법</li><li>접근성 점검</li></ul>",
    ),
    "component-table",
  ],
  [
    "edit",
    "등록·수정",
    "필수값은 레이블에 표시하고 저장 전에 검증합니다. 제품에서는 저장 중 중복 제출을 막고 실패 시 작성값을 보존하세요.",
    form(
      "edit",
      field("title", "제목 (필수)", "text", 'required maxlength="80"') +
        '<label class="ds-field"><span class="ds-label">내용 (필수)</span><textarea class="ds-textarea" name="body" required rows="3"></textarea></label>' +
        button("저장") +
        '<button class="ds-button ds-button--outline" type="reset">초기화</button>',
    ),
    "component-edit-layout",
  ],
  [
    "checkout",
    "결제",
    "상품·수량·총액과 동의를 결제 전에 확인합니다. 금액 확정·재고·결제 승인·중복 요청 방지는 서버에서 처리하세요.",
    form(
      "checkout",
      "<p>디자인 가이드 · 12,000원</p>" +
        field("quantity", "수량", "number", 'required min="1" max="10" step="1" value="1"') +
        '<p>총액 <output data-pattern-total>12,000원</output></p><label><input name="terms" type="checkbox" required> 주문 내용을 확인했습니다 (필수)</label>' +
        button("주문 미리보기"),
    ),
    "component-cart",
  ],
  [
    "dashboard",
    "대시보드",
    "기간을 바꾸면 지표와 같은 데이터의 표를 갱신합니다. 지표에는 단위·기간·비교 기준을 함께 표시하세요.",
    form(
      "dashboard",
      '<label class="ds-field"><span class="ds-label">조회 기간</span><select name="period" class="ds-select"><option value="7">최근 7일</option><option value="30">최근 30일</option></select></label>' +
        button("적용") +
        '<p data-pattern-metric>주문 24건 · 최근 7일</p><table class="ds-table"><caption>기간별 주문 집계</caption><thead><tr><th scope="col">기간</th><th scope="col">주문</th></tr></thead><tbody><tr><td data-pattern-period>최근 7일</td><td data-pattern-count>24건</td></tr></tbody></table>',
    ),
    "component-dashboard",
  ],
  [
    "board",
    "게시판·FAQ",
    "제목으로 글을 찾고 질문을 펼쳐 답변을 확인합니다. 첨부파일은 서버에서 형식·크기·권한을 다시 검증하세요.",
    form(
      "board",
      field("query", "게시글 검색", "search") +
        button("검색") +
        "<ul data-pattern-list><li>디자인 시스템 시작하기</li><li>토큰 사용법</li><li>접근성 점검</li></ul>",
    ) +
      "<details><summary>테마는 어떻게 변경하나요?</summary><p>:root의 브랜드 토큰과 data-color-mode를 설정하세요.</p></details><details><summary>파일을 업로드할 수 있나요?</summary><p>File Upload 예제는 로컬 선택을 지원합니다. 서버 연결은 제품에서 구현하세요.</p></details>",
    "component-accordion",
  ],
];
const install = `<link rel="stylesheet" href="./tokens.css">
<link rel="stylesheet" href="./components.css">
<link rel="stylesheet" href="./theme.css">
<style>
:root {
  --ds-color-primary: #6750a4;
}
</style>
<div data-color-mode="light">
<main class="client-theme">
  <button class="ds-button" type="button">시작하기</button>
</main>
</div>
<script src="./theme.js"></script>`;
const pages = [
  {
    id: "getting-started",
    title: "Getting Started",
    description: "정적 파일 설치부터 제품 화면에 토큰과 테마를 연결하는 순서입니다.",
    body: `<section class="docs-block"><h2>1. 설치와 파일 연결</h2><p>빌드 도구 없이 사용할 수 있습니다. <code>npm run build</code>로 생성한 <code>dist/</code>에서 아래 CSS·JS 파일을 복사하고 상대 경로를 배포 경로에 맞추세요. 문서 개발 서버는 <code>npm run dev</code>로 실행합니다.</p><p>연결 순서: tokens.css → 제품 토큰 재정의(선택) → components.css → theme.css. 브랜드 재정의는 :root에 지정합니다.</p></section>${code(install)}<section class="docs-block"><h2>2. 토큰·테마·스코프</h2><p><code>--ds-color-primary</code>는 브랜드 원색입니다. 버튼과 선택 상태는 <code>--ds-color-action</code> / <code>--ds-on-action</code>을 사용합니다. 성공·경고·오류는 의미색 토큰으로 구분하세요.</p><p><code>.client-theme</code> / <code>.admin-theme</code>은 밀도, 바깥의 <code>data-color-mode="light|dark"</code>는 색상 모드를 정합니다. Palette에서 테마를 적용하고 Color의 CSS를 복사하면 제품에 동일한 조합을 연결할 수 있습니다.</p><h2>3. 필요한 동작만 연결</h2><ul><li>양식 검증: forms.js + data-ds-validate</li><li>알림: feedback.js / 레이어·탐색: layers.js</li><li>Client 블록: client.js / Admin 도구: admin.js</li><li>확장 입력: advanced-forms.js</li><li>Date Picker: Flatpickr CSS → components.css → theme.css, JS는 vendor/flatpickr/flatpickr.js → vendor/flatpickr/ko.js → date-picker.js → advanced-forms.js</li></ul><p>각 컴포넌트의 HTML 탭에는 의존 파일을 포함한 독립 실행 예제가 있습니다. 동적으로 삽입했다면 해당 런타임의 init(컨테이너)를 호출하세요. ds:* 이벤트에서 제품 API를 연결합니다.</p><p>JSP와 React에서도 동일한 HTML 클래스와 토큰을 사용할 수 있습니다. DOM 교체 후에는 필요한 예제 런타임을 초기화하세요.</p><a href="#theme-bridge">Scope / Token Bridge 보기</a></section>`,
  },
  {
    id: "patterns",
    title: "Patterns / Templates",
    description:
      "공통 컴포넌트를 조합한 여섯 가지 화면 패턴입니다. 모든 예제는 로컬에서 동작하며 인증·저장·결제를 전송하지 않습니다.",
    body:
      reservationDraft +
      patterns
        .map(
          ([id, title, description, markup, related]) =>
            `<section class="docs-block" id="pattern-${id}"><h2>${title}</h2><p>${description}</p><div class="docs-preview-frame"><div class="docs-preview-scroll"><div class="docs-preview-canvas" data-guide-canvas><div class="client-theme docs-preview-content" data-guide-scope>${markup}</div></div></div></div><a href="#${related}">관련 컴포넌트 →</a>${code(markup)}</section>`,
        )
        .join(""),
  },
  {
    id: "guidelines",
    title: "Guidelines",
    description: "접근성·상태 표현·UX 문구·한글 줄바꿈을 위한 구현 기준입니다.",
    body: `<section class="docs-block"><h2>접근성과 키보드</h2><p>제목 위계를 유지하고 main·nav·button·label 같은 의미 있는 HTML을 우선 사용하세요. 입력은 보이는 레이블과 연결하고 오류 설명은 aria-describedby, 오류 상태는 aria-invalid로 제공합니다.</p><p>Tab / Shift+Tab으로 읽기 순서대로 이동하고 포커스 표시를 유지하세요. 모달은 열릴 때 내부로 초점을 옮기고 Escape로 닫은 뒤 열기 버튼으로 복귀합니다. 달력은 방향키로 날짜를 이동하고 Enter로 선택합니다. 자동 검사 외에도 키보드·스크린 리더·확대 화면을 직접 확인하세요.</p><h2>상태 표현</h2><ul><li>오류: 색상 + 구체적 원인 + 복구 방법. 작성값을 보존합니다.</li><li>로딩: aria-busy와 진행 문구를 제공하고 중복 실행을 방지합니다.</li><li>빈 상태: 초기 데이터 없음과 검색 결과 없음을 구분하고 다음 행동을 제공합니다.</li><li>비활성: 이유를 주변에 설명합니다. 정적 카드에는 disabled를 넣지 않습니다.</li><li>성공: role=status로 결과를 알리고 다음 행동을 제시합니다.</li></ul><h2>UX 문구</h2><p>버튼은 “확인”보다 “변경사항 저장”, “주문 미리보기”처럼 결과가 드러나는 동사를 사용하세요. “잘못된 입력”보다 “이메일 주소에 @를 포함하세요”처럼 수정 방법을 쓰세요. 삭제 전에는 대상과 복구 가능 여부를 명확히 알립니다.</p><h2>한글 줄바꿈</h2><p>본문은 단어 단위 줄바꿈을 기본으로 하고 긴 URL·식별자는 넘침을 허용하지 않습니다. 제목에 강제 br을 넣어 모바일에서 의미를 끊지 마세요. 말줄임한 정보는 상세 화면이나 펼치기로 전체를 읽을 수 있게 합니다.</p></section>${code(".product-copy { word-break: keep-all; overflow-wrap: anywhere; line-height: 1.6; }\n.product-copy > * { min-width: 0; }")}<p><a href="#validation-tools">색상 대비·키보드 점검 도구 →</a></p>`,
  },
  {
    id: "validation-tools",
    title: "검증 도구",
    description: "불투명한 두 HEX 색상의 대비와 키보드·포커스 동작을 확인합니다.",
    body: `<section class="docs-block"><h2>색상 대비 확인</h2><form data-contrast-form><label>글자색 <input name="foreground" value="#222222" pattern="#[0-9a-fA-F]{6}" required></label><label>배경색 <input name="background" value="#ffffff" pattern="#[0-9a-fA-F]{6}" required></label><button type="submit" class="docs-control">대비 계산</button></form><p role="status" data-contrast-result></p><p data-contrast-preview>한글 텍스트 미리보기 · Aa 123</p><p>일반 텍스트 AA 4.5:1, 큰 텍스트 AA 3:1, 일반 텍스트 AAA 7:1 기준입니다. 큰 텍스트는 18pt 이상 또는 굵은 14pt 이상입니다. 테두리·아이콘 같은 필수 UI 표시는 인접 색상과 3:1을 확인하세요. 투명도·이미지·그라데이션은 실제 합성 색상을 따로 확인해야 합니다.</p></section><section class="docs-block"><h2>키보드·포커스 점검</h2><p>아래 영역으로 Tab 이동한 뒤 버튼 → 입력 → 펼치기를 조작하세요. Shift+Tab 역순 이동과 포커스 외곽선을 확인합니다.</p><div class="client-theme" data-focus-lab><button type="button" class="ds-button">점검 버튼</button><label>점검 입력 <input class="ds-input"></label><details><summary>Enter / Space로 펼치기</summary><a href="#component-date-picker">달력의 방향키·Escape 점검</a></details></div><p role="status" data-focus-result>포커스를 기다리는 중</p><fieldset><legend>수동 점검 기록</legend>${["모든 작업을 키보드로 실행했다", "포커스 순서와 외곽선을 확인했다", "레이어 닫기 후 초점이 복귀했다", "모바일·200% 확대에서 내용을 확인했다", "스크린 리더에서 레이블과 오류를 확인했다"].map((t) => `<label style="display:block"><input type="checkbox" data-review-check> ${t}</label>`).join("")}</fieldset><p role="status" data-review-result>0 / 5 확인</p><p>점검 기록은 현재 페이지 메모리에만 유지되며 접근성 인증을 의미하지 않습니다.</p></section>`,
  },
  {
    id: "changelog",
    title: "Changelog / 구현 현황",
    description: "배포 파일과 문서 변경사항, 후속 구현 범위를 확인합니다.",
    body: `<section class="docs-block"><h2>2026-10-22 · 8단계</h2><ul><li>Getting Started 설치·의존 파일·토큰·테마 가이드 추가</li><li>로그인, 검색·목록, 등록·수정, 결제, 대시보드, 게시판·FAQ 패턴 추가</li><li>접근성·상태·UX 문구·한글 줄바꿈 가이드 추가</li><li>색상 대비 계산과 키보드·포커스 점검 도구 추가</li><li>Date Picker 월 변경 중 포커스 유지 보완</li></ul><h2>구현 현황</h2><p>Beta는 실행 가능한 예제가 있는 항목입니다. 아래 준비 중 항목은 API 연동이나 별도 컴포넌트 구현이 필요한 후속 범위이며 완료 항목에 포함하지 않습니다.</p><ul data-planned-inventory></ul><h2>최종 검수 기준</h2><p>Client / Admin / Compare, Light / Dark, Desktop / Tablet / Mobile에서 예제와 코드 복사·내비게이션·양식 오류·레이어 초점 복귀를 확인합니다. 인증·서버 저장·실제 결제·주소 및 본인인증 서비스 연동은 제품 책임 범위입니다.</p></section>`,
  },
];
export { pages };
