import "./index.css";

// 공용 아바타 표시
export function Avatar({ as: Element = "span", className, ...props }) {
  return <Element className={className ? "ds-avatar " + className : "ds-avatar"} {...props} />;
}
