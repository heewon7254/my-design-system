// 이름, 화면에서 읽는 의미, 24 × 24 좌표의 선 경로
export const icons = {
  list: ["목록", "M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12"],
  grid: ["카드", "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"],
  day: ["일간", "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M12 13v5"],
  week: ["주간", "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h8"],
  month: ["월간", "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1m3 0h1"],
  search: ["검색", "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5"],
  filter: ["필터", "M3 4h18l-7 8v6l-4 2v-8Z"],
  plus: ["추가", "M4 12h16M12 4v16"],
  edit: ["수정", "m4 16 13-13 4 4-13 13-5 1ZM14 6l4 4"],
  trash: ["삭제", "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"],
  download: ["다운로드", "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"],
  copy: ["복사", "M8 8h12v13H8zM4 16V3h11"],
  home: ["홈", "M3 11l9-8 9 8M5 10v11h5v-7h4v7h5V10"],
  menu: ["메뉴", "M3 5h18M3 12h18M3 19h18"],
  close: ["닫기", "M5 5l14 14M19 5 5 19"],
  back: ["뒤로", "M20 12H4m7-7-7 7 7 7"],
  next: ["다음", "m9 5 7 7-7 7"],
  expand: ["펼치기", "m5 9 7 7 7-7"],
  check: ["선택", "m4 12 5 5 11-11"],
  info: ["정보", "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.3"],
  warning: ["주의", "M12 3 2 21h20ZM12 10v5m0 3v.1"],
  blocked: ["사용 불가", "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM5 5l14 14"],
};

export function iconMarkup(name, size = "lg") {
  const [, path] = icons[name];
  return `<svg class="ds-icon ds-icon--${size}" viewBox="0 0 24 24" aria-hidden="true">
  <path d="${path}"/>
</svg>`;
}
