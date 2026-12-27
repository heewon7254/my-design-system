import css from "../components/product/AdvancedForms/Segmented.css?raw";

import { iconMarkup } from "../components/common/Icon/icons";
const names = { 목록: "list", 카드: "grid", 일간: "day", 주간: "week", 월간: "month" };

function control(key, options, variant, title) {
  const buttons = options.map((value, index) => {
    const icon = iconMarkup(names[value], "md");
    return `<label title="${value}">
      <input type="radio" name="{{id}}-${key}-${variant}" value="${value}" aria-label="${value}" ${index ? "" : "checked"}>
      <span>${variant === "text" ? "" : icon}${variant === "icon" ? "" : value}</span>
    </label>`;
  });
  return `<fieldset class="ds-af-segment-fieldset">
    <legend>${title}</legend>
    <div class="ds-af-segments">${buttons.join("")}</div>
  </fieldset>`;
}

const posts = [
  ["모집", "겨울 독서 모임 참여자 모집", "12.18"],
  ["안내", "예약 서비스 이용 방법", "12.16"],
  ["행사", "가족 미술 교실 작품 전시", "12.12"],
  ["공지", "연말 자료실 운영 시간", "12.10"],
];
const list = `<ul class="ds-segment-posts" data-posts data-view="목록">
  ${posts.map(([category, title, date]) => `<li><small>${category}</small><strong>${title}</strong><time datetime="2026-${date.replace(".", "-")}">${date}</time></li>`).join("")}
</ul>`;

const periods = [
  ["일간", "12월 14일 ~ 20일", ["월", "화", "수", "목", "금", "토", "일"], [24, 36, 28, 42, 35, 58, 49]],
  ["주간", "12월", ["1주", "2주", "3주", "4주"], [184, 232, 272, 214]],
  ["월간", "7월 ~ 12월", ["7월", "8월", "9월", "10월", "11월", "12월"], [648, 820, 576, 730, 804, 902]],
];
const charts = periods.map(([period, range, labels, values], i) => {
  const total = values.reduce((sum, n) => sum + n, 0);
  return `<figure class="ds-segment-chart" data-period="${period}" ${i ? "hidden" : ""}>
    <figcaption>${range}<strong>총 ${total.toLocaleString("ko-KR")}건</strong></figcaption>
    <ul>${values.map((n, j) => `<li><b>${n}</b><div style="height:${Math.round(n / Math.max(...values) * 100)}px"></div>${labels[j]}</li>`).join("")}</ul>
  </figure>`;
}).join("");

function demo(admin) {
  const key = admin ? "period" : "view";
  const options = admin ? periods.map(([period]) => period) : ["목록", "카드"];
  return `<section class="ds-segment-demo" data-af-segments>
    ${control(key, options, "both", admin ? "예약 현황 · 아이콘 + 텍스트" : "공지사항 · 아이콘 + 텍스트")}
    ${admin ? charts : list}
    <div class="ds-segment-variants">
      ${control(key, options, "text", "텍스트형")}
      ${control(key, options, "icon", "아이콘형")}
    </div>
    <span class="ds-visually-hidden" role="status" data-af-segment-status></span>
  </section>`;
}
const client = demo(false);
const admin = demo(true);
export const segmented = {
  description: "한 번에 하나의 옵션을 선택해 보기 방식이나 통계 기간을 바꿉니다.",
  runtime: "advanced-forms.js",
  script: "// advanced-forms.js를 연결한 뒤 초기화합니다.\nDSAdvancedForms.init(document);",
  tokens: ["--ds-color-action", "--ds-ui-border", "--ds-control-radius"],
  css,
  markup: client,
  previewByScope: { client, admin },
  markupByScope: { admin, compare: client + admin },
};
