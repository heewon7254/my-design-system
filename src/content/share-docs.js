import css from "../components/common/Share/index.css?raw";

const icon = (shape) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
const share = icon('<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>');
const link = icon('<path d="m10 14 4-4m-5 0-3 3a4 4 0 0 0 5 6l3-3m1-2 3-3a4 4 0 0 0-5-6l-3 3"/>');
const status = '<p data-client-share-status role="status"></p>';
const inline = `<div class="ds-share" data-client-share-host>
  <div class="ds-cluster">
    <button type="button" class="ds-button" data-client-share>${share}공유하기</button>
    <button type="button" class="ds-button ds-button--outline" data-client-copy>${link}링크 복사</button>
  </div>
  ${status}
</div>`;
const row = (key, title) => `<tr>
  <td><a class="ds-link" href="#component-${key}" data-share-link>${title}</a></td>
  <td><button type="button" class="ds-button ds-button--icon ds-button--text" data-client-share aria-label="${title} 공유">${share}</button></td>
</tr>`;
const table = `<div class="ds-share" data-client-share-host>
  <table class="ds-table ds-table--dense" aria-label="컴포넌트 문서">
    <thead><tr><th scope="col">문서명</th><th scope="col">공유</th></tr></thead>
    <tbody>${row("button", "Button 사용 가이드")}${row("fab", "FAB 사용 가이드")}</tbody>
  </table>
  ${status}
</div>`;
const fixed = `<div class="ds-share ds-share--fixed" data-client-share-host>
  <button type="button" class="ds-button ds-button--icon" data-client-share aria-label="현재 페이지 공유">${share}</button>
  ${status}
</div>`;

const adminRow = (key, title) => `<tr>
  <td><a class="ds-link" href="#component-${key}" data-share-link>${title}</a></td>
  <td><button type="button" class="ds-button ds-button--sm ds-button--text ds-button--icon" data-client-copy aria-label="${title} 링크 복사">${link}</button></td>
</tr>`;
const adminInline = `<div class="ds-share" data-client-share-host>
  <div class="ds-cluster ds-cluster--between">
    <strong>Share 사용 가이드</strong>
    <button type="button" class="ds-button ds-button--outline" data-client-copy>${link}링크 복사</button>
  </div>
  ${status}
</div>`;
const adminTable = `<div class="ds-share" data-client-share-host>
  <table class="ds-table ds-table--dense" aria-label="관리자 문서">
    <thead><tr><th scope="col">관리 문서</th><th scope="col">링크 복사</th></tr></thead>
    <tbody>${adminRow("dashboard", "대시보드") }${adminRow("table-advanced", "테이블 관리") }${adminRow("permissions", "권한 관리")}</tbody>
  </table>
  ${status}
</div>`;

export const shareDocs = {
  previewByScope: {
    admin: `<div class="docs-share-gallery">
      <section><h3>상세 본문</h3>${adminInline}</section>
      <section><h3>테이블 행</h3>${adminTable}</section>
    </div>`,
  },
  markupByScope: {
    admin: `<!-- 상세 본문 -->\n${adminInline}\n<!-- 테이블 행 -->\n${adminTable}`,
  },
  description: "상세 화면에서는 현재 페이지를, 테이블에서는 선택한 행의 링크를 공유하거나 복사합니다.",
  runtime: "client.js",
  dependencies: ["feedback.js", "layers.js"],
  tokens: ["--ds-color-action", "--ds-on-action", "--ds-ui-surface", "--ds-ui-text", "--ds-ui-muted", "--ds-control-radius", "--ds-shadow-md"],
  preview: `<div class="docs-share-gallery">
    <section>
      <h3>상세 본문</h3>
      ${inline}
    </section>
    <section>
      <h3>테이블 행</h3>
      ${table}
    </section>
    <section>
      <h3>우측 하단 고정</h3>
      <div class="docs-share-viewport">
        <div class="docs-share-scroll" tabindex="0" role="region" aria-label="고정 버튼 스크롤 예시">
          <strong>디자인 시스템 시작하기</strong>
          <p>화면을 아래로 스크롤해 보세요. 공유 버튼은 오른쪽 아래에 고정됩니다.</p>
          ${["색상과 타이포그래피", "레이아웃 구성", "컴포넌트 사용법", "접근성 점검"].map((text, i) => `<div>0${i + 1}　${text}</div>`).join("")}
        </div>
        ${fixed}
      </div>
    </section>
  </div>`,
  markup: `<!-- 상세 본문 -->\n${inline}\n<!-- 테이블 행 -->\n${table}\n<!-- 우측 하단 고정 -->\n${fixed}`,
  css,
  script: `// client.js를 연결하면 공유와 링크 복사 버튼이 동작합니다.
// 행별 공유는 같은 행의 data-share-link 주소와 제목을 사용합니다.
DSClient.init(document);`,
};
