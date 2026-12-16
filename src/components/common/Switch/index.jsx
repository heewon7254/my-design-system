import "./index.css";

// 공용 스위치 입력 표시
export function Switch({ className, ...props }) {
  return (
    <input
      type="checkbox"
      role="switch"
      className={className ? "ds-switch " + className : "ds-switch"}
      {...props}
    />
  );
}
