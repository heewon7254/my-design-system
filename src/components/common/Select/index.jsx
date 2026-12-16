import "./index.css";

// 공용 선택 상자 표시
export function Select({ as: Element = "select", className, ...props }) {
  return <Element className={className ? "ds-select " + className : "ds-select"} {...props} />;
}
