import { iconMarkup } from "../components/common/Icon/icons";
import { appliedFilters } from "./chip-markup.js";
import css from "../components/common/Search/index.css?raw";
import script from "./search-example.js?raw";

const projects = [
  { title: "예약 시스템", owner: "김민지", team: "개발", status: "진행 중", date: "2026-04-12", type: "서비스", priority: "높음", visibility: "내부 공개", device: "PC", file: "있음" },
  { title: "예약 안내", owner: "이지원", team: "운영", status: "완료", date: "2026-04-30", type: "콘텐츠", priority: "보통", visibility: "전체 공개", device: "공통", file: "없음" },
  { title: "디자인 시스템", owner: "박서준", team: "디자인", status: "진행 중", date: "2026-05-08", type: "디자인", priority: "보통", visibility: "내부 공개", device: "공통", file: "있음" },
  { title: "공지사항", owner: "김민지", team: "운영", status: "대기", date: "2026-05-15", type: "콘텐츠", priority: "낮음", visibility: "전체 공개", device: "모바일", file: "없음" },
];

const results = (title) => `<div class="ds-list-header" data-initial-count="${projects.length}" tabindex="-1">
  <span class="ds-result-count" role="status" aria-atomic="true">총 <strong>${projects.length}</strong>건</span>
</div>
<div class="ds-table-wrap">
  <table class="ds-table ds-table--dense" aria-label="${title} 결과">
    <thead>
      <tr><th scope="col">프로젝트명</th><th scope="col">담당자</th><th scope="col">진행 상태</th></tr>
    </thead>
    <tbody>
      ${projects.map((project) => `<tr data-project='${JSON.stringify(project)}'>
        <td>${project.title}</td><td>${project.owner}</td><td>${project.status}</td>
      </tr>`).join("\n")}
      <tr hidden data-search-empty><td colspan="3">검색 결과가 없습니다. 조건을 변경해 주세요.</td></tr>
    </tbody>
  </table>
</div>`;
const icon = iconMarkup("search", "md");
const keyword = '<input class="ds-input" type="search" name="keyword" aria-label="검색어" placeholder="프로젝트명 또는 담당자">';
const submit = `<button class="ds-button" type="submit">${icon}검색</button>`;
const example = (type, title, contents) => `<div class="ds-search-example">
  <form class="ds-search-form ds-search-form--${type}" role="search" aria-label="${title}" data-search-example>
    ${contents}
  </form>
  ${type === "panel" ? appliedFilters() : ""}
  ${results(title)}
</div>`;
const basic = example("keyword", "기본 검색", `<label>${keyword}</label>
  <button class="ds-button" type="submit" aria-label="검색">${icon}</button>`);
const combined = example("combined", "항목별 검색", `<select class="ds-select" name="field" aria-label="검색 항목">
  <option value="">전체</option>
  <option value="title">프로젝트명</option>
  <option value="owner">담당자</option>
</select>
<input class="ds-input" type="search" name="keyword" aria-label="검색어" placeholder="검색어 입력">
${submit}`);
const condition = (title, name, values) => `<label class="ds-search-condition">
  <span>${title}</span>
  <select class="ds-select" name="${name}">
    <option value="">전체</option>
    ${values.map((value) => `<option>${value}</option>`).join("")}
  </select>
</label>`;
const panel = example("panel", "상세 조건 검색", `<label class="ds-search-condition">
  <span>검색어</span>
  <input class="ds-input" type="search" name="keyword" placeholder="검색어 입력">
</label>
${condition("담당 팀", "team", ["디자인", "개발", "운영"])}
${condition("진행 상태", "status", ["대기", "진행 중", "완료"])}
<div class="ds-search-actions">
  <button type="button" class="ds-button ds-button--text" data-search-toggle aria-expanded="true" aria-controls="{{id}}-filters">
    <span>필터 닫기</span>
    ${iconMarkup("expand", "sm")}
  </button>
  <button type="reset" class="ds-button ds-button--outline">초기화</button>
  ${submit}
</div>
<div class="ds-search-filters" id="{{id}}-filters">
  <label class="ds-search-condition">
    <span>담당자</span>
    <input class="ds-input" name="owner" placeholder="이름 입력">
  </label>
  ${condition("업무 유형", "type", ["서비스", "콘텐츠", "디자인"])}
  <div class="ds-search-condition ds-search-period" role="group" aria-label="등록일">
    <span>등록일</span>
    <div class="ds-search-dates">
      <input type="date" name="start" class="ds-input" aria-label="등록 시작일">
      <span aria-hidden="true">~</span>
      <input type="date" name="end" class="ds-input" aria-label="등록 종료일">
    </div>
  </div>
  ${condition("우선순위", "priority", ["높음", "보통", "낮음"])}
  ${condition("공개 범위", "visibility", ["전체 공개", "내부 공개"])}
  ${condition("대상 기기", "device", ["PC", "모바일", "공통"])}
  ${condition("첨부 파일", "file", ["있음", "없음"])}
</div>
<span class="ds-search-error" role="alert"></span>`);
const gallery = (items) => `<div class="ds-stack">${items.map(([title, html]) =>
  `<section><h3>${title}</h3>${html}</section>`).join("\n")}</div>`;
const client = gallery([["기본 검색", basic], ["항목 선택 검색", combined]]);
const admin = gallery([["항목 선택 검색", combined], ["검색 패널", panel]]);

export const searchDocs = {
  description: "검색 대상과 조건 수에 따라 단일 검색창, 항목 선택형, 다중 조건 패널을 사용합니다.",
  tokens: ["--ds-control-height-md", "--ds-control-radius", "--ds-ui-border", "--ds-ui-background", "--ds-color-action", "--ds-space-8", "--ds-space-16"],
  markup: client,
  markupByScope: { admin, compare: gallery([["기본 검색", basic], ["항목 선택 검색", combined], ["검색 패널", panel]]) },
  previewByScope: { admin },
  css,
  script,
  dependencies: ["chip.js"],
  runtime: "search-example.js",
  reactImport: "./content/search-example.js",
};
