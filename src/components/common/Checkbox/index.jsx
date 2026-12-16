import "./index.css";

// 공용 체크박스와 레이블 표시
export function Checkbox({ children, className, inputProps, ...labelProps }) {
  return (
    <label className={className ? "ds-check " + className : "ds-check"} {...labelProps}>
      {inputProps && <input type="checkbox" {...inputProps} />}
      {children}
    </label>
  );
}
