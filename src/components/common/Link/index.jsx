import "./index.css";

// 공용 링크 표시
export function Link({ as: Element = "a", className, ...props }) {
  return <Element className={className ? "ds-link " + className : "ds-link"} {...props} />;
}
