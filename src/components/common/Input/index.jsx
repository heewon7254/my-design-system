import "./index.css";

// 공용 입력 필드 표시
export function Input({ className, ...props }) {
  return <input className={className ? "ds-input " + className : "ds-input"} {...props} />;
}
