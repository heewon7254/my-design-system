import "./index.css";

export function DetailHeader({ badge, title, children, headingRef }) {
  return (
    <div className="ds-detail-header">
      {badge}
      <h3 ref={headingRef} tabIndex={-1}>
        {title}
      </h3>
      {children}
    </div>
  );
}
export function DetailBody({ children }) {
  return <div className="ds-detail-body">{children}</div>;
}
export function DetailNavigation({ label = "게시글 이동", previous, next }) {
  return (
    <nav className="ds-detail-navigation" aria-label={label}>
      {[-1, 1].map((step) => {
        const adjacent = step < 0 ? previous : next;
        const label = step < 0 ? "이전글" : "다음글";
        return (
          <button key={step} disabled={!adjacent} type="button" onClick={adjacent?.onClick}>
            <b>
              {label}
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
                <path
                  d={step < 0 ? "M3 10l5-5 5 5" : "M3 6l5 5 5-5"}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>
            </b>
            <span>{adjacent ? adjacent.title : label + "이 없습니다."}</span>
            {adjacent && <time>{adjacent.date}</time>}
          </button>
        );
      })}
    </nav>
  );
}
