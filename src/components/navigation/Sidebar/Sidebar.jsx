import { PatternLauncher } from "../../../pages/PatternLauncher";
import "./Sidebar.css";
import { useEffect, useState } from "react";
import { entries, groups } from "../../../content/catalog";
import { colors, foundations, typography } from "../../../app/navigation";
import { ScopeBadge, scopeLabel } from "../SettingsToolbar/SettingsToolbar";

const guideLinks = {
  guidelines: "Guidelines",
  "validation-tools": "검증 도구",
  changelog: "Changelog / 구현 현황",
};
const extraFoundations = {
  "z-index": "Z-index",
  "focus-ring": "Focus Ring",
  "disabled-rules": "Disabled 규칙",
  "theme-bridge": "Scope / Token Bridge",
};

// 문서 이동 링크 표시
function NavLink({ id, active, children, variant = "nav-link", onNavigate }) {
  return (
    <a
      className={variant + (active === id ? " is-active" : "")}
      href={"#" + id}
      aria-current={active === id ? "location" : undefined}
      onClick={onNavigate}
    >
      {children}
    </a>
  );
}

// 메뉴 펼침 표시
function Chevron() {
  return <span className="nav-link__chevron" aria-hidden="true" />;
}

// 문서 메뉴와 검색 표시
export function Sidebar({ open, page, active, searchInput, onNavigate, settings }) {
  const [search, setSearch] = useState("");
  const [foundationOpen, setFoundationOpen] = useState(true);
  const [foundationGroups, setFoundationGroups] = useState({ typography: true, color: true });
  const [catalogueOpen, setCatalogueOpen] = useState(true);
  const [categories, setCategories] = useState({ Layout: true, Actions: true });

  const activeCategory = entries.find((entry) => entry.id === page)?.category;
  useEffect(() => {
    if (page === "typography" || page === "color")
      setFoundationGroups((groups) => ({ ...groups, [page]: true }));
    if (activeCategory) {
      setCatalogueOpen(true);
      setCategories((values) => ({ ...values, [activeCategory]: true }));
    }
  }, [page, activeCategory]);

  const query = search.trim().toLocaleLowerCase();
  const matches = entries.filter((entry) =>
    (entry.title + scopeLabel[entry.scope] + (entry.implementation ? "" : "준비 중"))
      .toLocaleLowerCase()
      .includes(query),
  );

  // 파운데이션 메뉴 펼침 전환
  function toggleFoundation(id) {
    onNavigate();
    if (page !== id) {
      location.hash = id;
    } else {
      if (location.hash !== "#" + id) location.hash = id;
      setFoundationGroups((values) => ({ ...values, [id]: !values[id] }));
    }
  }

  // 메뉴 링크 목록 생성
  const links = (items, variant) =>
    Object.entries(items).map(([id, label]) => (
      <li key={id}>
        <NavLink id={id} active={active} variant={variant} onNavigate={onNavigate}>
          {label}
        </NavLink>
      </li>
    ));

  return (
    <aside className={"sidebar" + (open ? " is-open" : "")} aria-label="디자인 시스템 메뉴">
      <nav>
        <div className="docs-search">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="5.5" />
            <path d="m15 15 4 4" />
          </svg>
          <input
            ref={searchInput}
            type="search"
            data-docs-search=""
            placeholder="이름 또는 기능 검색"
            aria-label="컴포넌트 검색"
            aria-keyshortcuts="Control+K Meta+K"
            autoComplete="off"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <kbd aria-hidden="true">{navigator.platform.startsWith("Mac") ? "⌘K" : "Ctrl K"}</kbd>
        </div>
        <p className="docs-search-result" data-search-result="" role="status" hidden={!query}>
          검색 결과 {matches.length}개
        </p>
        <NavLink id="getting-started" active={active} onNavigate={onNavigate}>
          Getting Started
        </NavLink>
        <ul className="nav-list">
          <li className="nav-tree">
            <button
              className="nav-link nav-link--toggle"
              type="button"
              data-nav-group-toggle="foundation"
              aria-expanded={foundationOpen}
              aria-controls="foundation-subnav"
              onClick={() => setFoundationOpen(!foundationOpen)}
            >
              <span>Foundation</span>
              <Chevron />
            </button>
            <ul
              className="nav-list nav-list--nested"
              id="foundation-subnav"
              hidden={!foundationOpen}
            >
              {[
                ["typography", "Typography", typography],
                ["color", "Color", colors],
              ].map(([id, label, items]) => (
                <li className="nav-tree" key={id}>
                  <button
                    type="button"
                    data-nav-toggle={id}
                    aria-controls={id + "-subnav"}
                    aria-expanded={foundationGroups[id]}
                    className={"nav-link nav-link--toggle" + (page === id ? " is-active" : "")}
                    onClick={() => toggleFoundation(id)}
                  >
                    <span>{label}</span>
                    <Chevron />
                  </button>
                  <ul className="subnav-list" id={id + "-subnav"} hidden={!foundationGroups[id]}>
                    {links(items, "subnav-link")}
                  </ul>
                </li>
              ))}
              {links({ ...foundations, ...extraFoundations })}
            </ul>
          </li>
        </ul>
        <details className="docs-catalogue nav-tree" open={Boolean(query) || catalogueOpen}>
          <summary
            className="nav-link nav-link--toggle"
            onClick={(event) => {
              event.preventDefault();
              if (!query) setCatalogueOpen((value) => !value);
            }}
          >
            <span>Components</span>
            <Chevron />
          </summary>
          <div className="nav-list--nested">
            {groups.map(([category]) => {
              const categoryEntries = entries.filter((entry) => entry.category === category);
              const visible = categoryEntries.some((entry) => matches.includes(entry));
              return (
                <details
                  key={category}
                  className="docs-nav-category"
                  hidden={!visible}
                  open={query ? visible : Boolean(categories[category])}
                >
                  <summary
                    className="nav-link nav-link--toggle"
                    onClick={(event) => {
                      event.preventDefault();
                      if (!query)
                        setCategories((values) => ({ ...values, [category]: !values[category] }));
                    }}
                  >
                    <span>{category}</span>
                    <Chevron />
                  </summary>
                  <ul className="subnav-list">
                    {categoryEntries.map((entry) => (
                      <li key={entry.id} data-catalogue-entry="" hidden={!matches.includes(entry)}>
                        <NavLink
                          id={entry.id}
                          active={active}
                          variant="subnav-link docs-component-link"
                          onNavigate={onNavigate}
                        >
                          <span>{entry.title}</span>
                          <ScopeBadge scope={entry.scope} />
                          {!entry.implementation && (
                            <span className="docs-planned" aria-label="준비 중">
                              준비 중
                            </span>
                          )}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </div>
        </details>
        <PatternLauncher settings={settings} onNavigate={onNavigate} />
        {Object.entries(guideLinks).map(([id, label]) => (
          <NavLink key={id} id={id} active={active} onNavigate={onNavigate}>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
