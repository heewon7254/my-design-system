import "./index.css";

export function SplitLayout({ ratio = 40, className, style, ...props }) {
  return (
    <div
      className={className ? "ds-split " + className : "ds-split"}
      style={{ "--ds-split-start": ratio + "%", ...style }}
      {...props}
    />
  );
}
