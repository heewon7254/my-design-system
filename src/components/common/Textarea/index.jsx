import "../Input/index.css";
import "./index.css";

// 공용 여러 줄 입력 표시
export function Textarea({ as: Element = "textarea", className, ...props }) {
  return <Element className={className ? "ds-input " + className : "ds-input"} {...props} />;
}
