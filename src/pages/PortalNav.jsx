import { useEffect, useLayoutEffect, useRef, useState } from "react";

export const sections = [
  ["소식·정보", ["board", "gallery"]],
  ["예약 서비스", ["booking", "calendar"]],
  ["고객지원", ["faq", "privacy"]],
];

export function PortalNav({ expanded, page, link }) {
  const nav = useRef(null);
  const [open, setOpen] = useState(null);
  const [desktop, setDesktop] = useState(() => matchMedia("(min-width: 1001px)").matches);
  useEffect(() => {
    const media = matchMedia("(min-width: 1001px)");
    function resize() {
      setDesktop(media.matches);
      setOpen(null);
    }
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    function dismiss(event) {
      if (!nav.current.contains(event.target)) setOpen(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);
  useLayoutEffect(() => setOpen(null), [expanded, page]);
  return (
    <nav
      id="pt-menu"
      ref={nav}
      aria-label="주 메뉴"
      className={expanded ? "is-open" : ""}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open !== null) {
          nav.current.querySelectorAll(".pt-category")[open].focus();
          setOpen(null);
        }
      }}
    >
      <ul
        className="pt-groups"
        data-open={open !== null}
        onMouseLeave={() => {
          if (desktop) setOpen(null);
        }}
      >
        {sections.map(([label, keys], index) => (
          <li
            key={label}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse" && desktop) setOpen(index);
            }}
          >
            <button
              type="button"
              className="pt-category"
              aria-label={label}
              aria-expanded={desktop ? open !== null : open === index}
              data-active={open === index}
              aria-controls={"pt-sub-" + index}
              data-current={keys.includes(page === "post" ? "board" : page)}
              onClick={(event) => {
                const hover = event.detail && desktop && matchMedia("(hover: hover)").matches;
                setOpen(open === index && !hover ? null : index);
              }}
            >
              {label}
            </button>
            <section
              id={"pt-sub-" + index}
              className="pt-sub"
              hidden={!desktop && open !== index}
              inert={desktop && open === null}
              onClick={() => setOpen(null)}
            >
              {keys.map(link)}
            </section>
          </li>
        ))}
      </ul>
      <div>
        {link("login")}
        {link("signup")}
      </div>
    </nav>
  );
}
