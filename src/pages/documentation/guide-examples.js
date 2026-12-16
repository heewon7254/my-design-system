import { contrast } from "../../utils/color";

const projectTitles = ["디자인 시스템 시작하기", "토큰 사용법", "접근성 점검"];
// 원화 금액 형식 변환
const won = (value) => value.toLocaleString("ko-KR") + "원";

// 대비 검사 결과 갱신
function updateContrast(root) {
  const form = root.querySelector("[data-contrast-form]");
  if (!form || !form.checkValidity()) return;
  const { foreground, background } = form.elements;
  const ratio = contrast(foreground.value, background.value);
  // 대비 기준 충족 여부 표시
  const meets = (limit) => (ratio >= limit ? "통과" : "미달");
  root.querySelector("[data-contrast-result]").textContent =
    ratio.toFixed(2) +
    ":1 · 일반 AA " +
    meets(4.5) +
    " · 큰 글자 AA " +
    meets(3) +
    " · 일반 AAA " +
    meets(7);
  const preview = root.querySelector("[data-contrast-preview]");
  preview.style.color = foreground.value;
  preview.style.backgroundColor = background.value;
}

// 패턴 실행 결과 표시
function showPatternResult(form) {
  const kind = form.dataset.pattern;
  const result = form.querySelector("[data-pattern-result]");
  switch (kind) {
    case "search":
    case "board": {
      const search = form.elements.query.value.trim();
      const items = projectTitles.filter((title) => title.includes(search));
      form.querySelector("[data-pattern-list]").replaceChildren(
        ...items.map((title) => {
          const item = document.createElement("li");
          item.textContent = title;
          return item;
        }),
      );
      result.textContent = items.length
        ? "검색 결과 " + items.length + "개"
        : "검색 결과가 없습니다. 다른 검색어를 입력하세요.";
      break;
    }
    case "dashboard": {
      const period = form.elements.period.value;
      const count = period === "7" ? 24 : 96;
      form.querySelector("[data-pattern-metric]").textContent =
        "주문 " + count + "건 · 최근 " + period + "일";
      form.querySelector("[data-pattern-period]").textContent = "최근 " + period + "일";
      form.querySelector("[data-pattern-count]").textContent = count + "건";
      result.textContent = "조회 기간을 적용했습니다.";
      break;
    }
    case "login":
      result.textContent = "입력을 확인했습니다. 실제 인증은 제품 API를 연결하세요.";
      break;
    case "edit":
      result.textContent = "저장 예제가 완료되었습니다. 새로고침하면 작성값이 사라집니다.";
      break;
    case "checkout":
      result.textContent =
        "주문 미리보기: " +
        won(Number(form.elements.quantity.value) * 12000) +
        ". 실제 결제는 진행하지 않습니다.";
      break;
  }
}

// 가이드 예제 이벤트 연결
export function bindGuideExamples(root) {
  const controller = new AbortController();
  // 해제 가능한 이벤트 등록
  const on = (type, listener) =>
    root.addEventListener(type, listener, { signal: controller.signal });
  on("submit", (event) => {
    if (!event.target.matches("[data-contrast-form]")) return;
    event.preventDefault();
    updateContrast(root);
  });
  on("ds:form-valid", (event) => {
    if (event.target.matches("[data-pattern]")) showPatternResult(event.target);
  });
  on("input", (event) => {
    const form = event.target.closest("[data-pattern]");
    if (!form) return;
    form.querySelector("[data-pattern-result]").textContent = "";
    if (form.dataset.pattern === "checkout") {
      form.querySelector("[data-pattern-total]").textContent = event.target.validity.valid
        ? won(Number(form.elements.quantity.value) * 12000)
        : "수량을 확인하세요.";
    }
  });
  on("reset", (event) => {
    if (event.target.matches("[data-pattern]"))
      event.target.querySelector("[data-pattern-result]").textContent = "";
  });
  on("focusin", (event) => {
    const control = event.target;
    if (control.closest("[data-focus-lab]")) {
      const label = control.labels?.[0]?.textContent || control.textContent || control.tagName;
      root.querySelector("[data-focus-result]").textContent = "현재 포커스: " + label;
    }
  });
  on("change", (event) => {
    if (event.target.matches("[data-review-check]")) {
      const checked = root.querySelectorAll("[data-review-check]:checked").length;
      root.querySelector("[data-review-result]").textContent = checked + " / 5 확인";
    }
  });
  updateContrast(root);
  return () => controller.abort();
}
