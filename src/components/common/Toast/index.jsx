import "./index.css";

// 토스트 메시지 컨테이너 표시
export function Toast({ as: Element = "div", className, ...props }) {
  return <Element className={className ? "ds-toast " + className : "ds-toast"} {...props} />;
}
