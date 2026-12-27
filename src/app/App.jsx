import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Foundation } from "../pages/foundation/Foundation";
import { Sidebar } from "../components/navigation/Sidebar/Sidebar";
import { SettingsToolbar } from "../components/navigation/SettingsToolbar/SettingsToolbar";
import { entries } from "../content/catalog";
import { readRoute, readingSections } from "./navigation";
import { appliedPalette, paletteRoles } from "./preferences";
import { usePreviewTheme } from "./usePreviewTheme";

// 문서 앱의 상태와 화면 구성
export function App() {
  const { settings, changeSetting, applyPalette, restoreSettings } = usePreviewTheme();
  const [route, setRoute] = useState(readRoute);
  const [active, setActive] = useState(route.page);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const header = useRef(null);
  const menu = useRef(null);
  const search = useRef(null);

  // 모바일 메뉴 닫기
  const closeMenu = useCallback(() => setOpen(false), []);
  useLayoutEffect(() => {
    window.DS_DOCS = {
      state: settings,
      entries,
      // 현재 적용 색상 조회
      getAppliedPalette: () => appliedPalette(settings),
      getPaletteRoles: paletteRoles,
    };
    window.dispatchEvent(new Event("ds:docs-settings"));
  }, [settings]);

  useEffect(() => {
    // 문서 해시 변경 처리
    function onHashChange() {
      const next = readRoute();
      setRoute((current) => (current.id === next.id ? current : next));
      closeMenu();
    }
    // 브라우저 기록 이동 처리
    function onPopState() {
      restoreSettings();
      onHashChange();
    }
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onPopState);
    };
  }, [closeMenu, restoreSettings]);

  useLayoutEffect(() => {
    // 상단 헤더 높이 반영
    const update = () =>
      document.documentElement.style.setProperty(
        "--header-height",
        header.current.getBoundingClientRect().height + "px",
      );
    const observer = new ResizeObserver(update);
    observer.observe(header.current);
    update();
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.activePage = route.page;
    document.title = "My Design System - " + route.title;
    const target = document.getElementById(route.id);
    if (target && route.id !== route.page && route.id !== "top")
      target.scrollIntoView({ behavior: "instant", block: "start" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [route]);

  useLayoutEffect(() => {
    const sections = readingSections(route.page)
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    let frame;
    // 현재 읽는 문서 구역 갱신
    function update() {
      frame = undefined;
      const readingLine = Math.max(0, header.current.getBoundingClientRect().bottom) + 80;
      const height = document.scrollingElement.scrollHeight;
      const atBottom =
        height > window.innerHeight && window.scrollY + window.innerHeight >= height - 2;
      const selected = atBottom
        ? sections.at(-1)
        : sections.findLast((section) => section.getBoundingClientRect().top <= readingLine);
      const id = selected?.id || sections[0]?.id || route.page;
      setActive(id === "color-tokens" ? "color-selection" : id);
    }
    // 읽는 위치 갱신 예약
    function schedule() {
      frame ??= requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const resize = new ResizeObserver(schedule);
    resize.observe(document.querySelector(".content"));
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [route.page]);

  useEffect(() => {
    // 문서 검색과 메뉴 단축키 처리
    function shortcuts(event) {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (matchMedia("(max-width: 900px)").matches) {
          flushSync(() => setOpen(true));
        }
        search.current.focus();
      }
      if (event.key === "Escape" && menu.current.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menu.current.focus();
      }
    }
    document.addEventListener("keydown", shortcuts);
    return () => document.removeEventListener("keydown", shortcuts);
  }, [closeMenu]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);
  // 토스트 표시
  const showToast = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(""), 1400);
  }, []);

  // 본문 시작 위치로 이동
  function skipToContent(event) {
    event.preventDefault();
    const target = document.getElementById("main-content");
    target.focus();
    target.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={skipToContent}>
        본문으로 건너뛰기
      </a>
      <header className="topbar" ref={header}>
        <div className="topbar__inner">
          <div className="topbar__brand">
            <a className="brand" href="#top">
              <span className="brand__mark">DS</span>
              <span>My Design System</span>
            </a>
            <span className="version">v0.1.0</span>
          </div>
          <SettingsToolbar settings={settings} onSettingChange={changeSetting} />
          <button
            ref={menu}
            className="menu-button"
            type="button"
            aria-label="메뉴 열기"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            Menu
          </button>
        </div>
      </header>
      <Sidebar
        settings={settings}
        open={open}
        page={route.page}
        active={active}
        searchInput={search}
        onNavigate={closeMenu}
      />
      <Foundation
        page={route.page}
        settings={settings}
        onSettingChange={changeSetting}
        onApplyPalette={applyPalette}
        showToast={showToast}
      />
      <div className="toast" role="status" aria-live="polite" hidden={!toast}>
        {toast}
      </div>
    </>
  );
}
