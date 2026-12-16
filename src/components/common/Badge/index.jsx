import "./index.css";

// 공용 배지 표시
export function Badge({ as: Element = "span", className, ...props }) {
  return <Element className={className ? "ds-badge " + className : "ds-badge"} {...props} />;
}
