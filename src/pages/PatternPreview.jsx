import { useLayoutEffect, useState } from "react";
import { applyTheme, readPreferences } from "../app/preferences";
import { ThemeScope } from "../components/common/ThemeScope";
import { Button } from "../components/common/Button";
import { Client } from "./ClientPatterns";
import { PortalNav, sections } from "./PortalNav";
import { Breadcrumb } from "../components/common/Breadcrumb";
import { Admin, seed } from "./AdminPatterns";
import "./PatternPreview.css";

const clientMenu = {
  board: "공지사항",
  gallery: "갤러리",
  faq: "FAQ",
  booking: "예약",
  calendar: "예약 캘린더",
};
const adminMenu = { dashboard: "대시보드", list: "예약 관리", popup: "예약 등록" };
const titles = {
  ...clientMenu,
  ...adminMenu,
  home: "홈",
  login: "로그인",
  signup: "회원가입",
  privacy: "개인정보처리방침",
  post: "공지사항 상세",
  detail: "예약 상세",
};

function PageHeading({ page, go }) {
  const section = sections.find(([, keys]) => keys.includes(page === "post" ? "board" : page));
  return (
    <div className="portal-hero">
      <svg viewBox="0 0 1440 230" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 38Q210 25 380 160T840 245H0Z" fill="currentColor" opacity=".06" />
        <path d="M0 95Q170 60 355 180T820 250H0Z" fill="currentColor" opacity=".07" />
        <circle cx="1230" cy="85" r="40" fill="currentColor" opacity=".12" />
        <path d="M830 230Q1040 220 1200 135T1440 50V230Z" fill="currentColor" opacity=".08" />
        <path d="M1040 230Q1210 198 1310 136T1440 100V230Z" fill="currentColor" opacity=".09" />
      </svg>
      <h2>{titles[page]}</h2>
      <Breadcrumb aria-label="현재 위치">
        <ol>
          <li>
            <button onClick={() => go("home")} aria-label="홈으로">
              <svg
                width="17"
                height="17"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M2 9 10 2l8 7v9h-6v-6H8v6H2Z" />
              </svg>
            </button>
          </li>
          <li>
            <span aria-hidden="true">›</span>
            {section?.[0] || "회원 서비스"}
          </li>
          {page === "post" && (
            <li>
              <span aria-hidden="true">›</span>
              <button onClick={() => go("board")}>공지사항</button>
            </li>
          )}
          <li aria-current="page">
            <span aria-hidden="true">›</span>
            {titles[page]}
          </li>
        </ol>
      </Breadcrumb>
    </div>
  );
}

function Home() {
  return (
    <div className="pt-home">
      <svg
        width="76"
        height="76"
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        aria-hidden="true"
      >
        <rect x="5" y="9" width="54" height="44" rx="6" />
        <path d="M5 21h54M12 15h3m3 0h3m3 0h3M23 31l-6 6 6 6m18-12 6 6-6 6m-6-15-6 18" />
      </svg>
      <h1>메인 화면 준비 중입니다.</h1>
      <p>상단 메뉴에서 공지사항, 갤러리, 예약 등 다른 페이지를 둘러보세요.</p>
    </div>
  );
}

export function PatternPreview() {
  const [settings] = useState(readPreferences);
  const admin = settings.scope === "admin";
  const initial = admin ? "dashboard" : "home";
  const [rows, setRows] = useState(seed);
  const [page, setPage] = useState(initial);
  const [expanded, toggle] = useState(false);
  function go(next) {
    setPage(next);
    toggle(false);
  }
  useLayoutEffect(() => {
    applyTheme(settings);
  }, [settings]);
  useLayoutEffect(() => {
    document.title = titles[page] + " · Portal";
    window.scrollTo(0, 0);
  }, [page]);
  const link = (key) => (
    <button
      type="button"
      key={key}
      aria-current={page === key ? "page" : undefined}
      onClick={() => go(key)}
    >
      {titles[key]}
    </button>
  );
  const nav = (
    <nav id="pt-menu" aria-label="주 메뉴" className={expanded ? "is-open" : ""}>
      {Object.keys(adminMenu).map(link)}
    </nav>
  );
  return (
    <div data-color-mode={settings.mode}>
      <ThemeScope scope={admin ? "admin" : "client"} className="pattern-screen">
        <header>
          <button className="pt-logo" onClick={() => go(initial)} aria-label="홈">
            <strong>Portal</strong>
            {admin && " Admin"}
          </button>
          {!admin && <PortalNav expanded={expanded} page={page} link={link} />}
          {admin && <span>관리자</span>}
          <Button
            className="pt-toggle"
            variant="outline"
            aria-controls="pt-menu"
            aria-expanded={expanded}
            onClick={() => toggle(!expanded)}
          >
            {expanded ? "닫기" : "메뉴"}
          </Button>
        </header>
        <div className="pt-layout">
          {admin && nav}
          <main>
            {page === "home" ? (
              <Home />
            ) : (
              <article className="ds-flow" data-screen={page}>
                {admin ? <h2>{titles[page]}</h2> : <PageHeading page={page} go={go} />}
                {admin ? (
                  <Admin page={page} go={go} rows={rows} setRows={setRows} />
                ) : (
                  <Client page={page} go={go} />
                )}
              </article>
            )}
          </main>
        </div>
        <footer>
          <span>© Portal {admin ? "Admin" : ""}</span>
          {!admin && link("privacy")}
          <small>예시 화면입니다. 입력 정보는 서버에 저장되지 않습니다.</small>
        </footer>
      </ThemeScope>
    </div>
  );
}
