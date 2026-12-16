import "./index.css";

// 공용 표 표시
export function Table({ as: Element = "table", className, ...props }) {
  return <Element className={className ? "ds-table " + className : "ds-table"} {...props} />;
}
