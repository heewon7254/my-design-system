import "./index.css";

// 현재 위치 경로 표시
export function Breadcrumb({ as: Element = "nav", className, ...props }) {
  return (
    <Element className={className ? "ds-breadcrumb " + className : "ds-breadcrumb"} {...props} />
  );
}
