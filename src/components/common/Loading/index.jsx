import "./index.css";

// 공용 로딩 표시
export function Loading({ as: Element = "span", className, ...props }) {
  return <Element className={className ? "ds-spinner " + className : "ds-spinner"} {...props} />;
}
