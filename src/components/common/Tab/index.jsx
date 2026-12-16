import "./index.css";

// 공용 탭 버튼 표시
export function Tab({ as: Element = "button", className, ...props }) {
  return (
    <Element type="button" className={className ? "ds-tab " + className : "ds-tab"} {...props} />
  );
}
