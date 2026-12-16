import "./index.css";

// 공용 대화상자 표시
export function Modal({ as: Element = "dialog", className, ...props }) {
  return <Element className={className ? "ds-layer " + className : "ds-layer"} {...props} />;
}
