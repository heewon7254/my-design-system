import "./index.css";

// 공용 페이지 이동 영역 표시
export function Pagination({ as: Element = "nav", className, ...props }) {
  return (
    <Element className={className ? "ds-pagination " + className : "ds-pagination"} {...props} />
  );
}
