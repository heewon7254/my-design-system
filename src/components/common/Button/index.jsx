import "./index.css";

// 변형과 크기를 적용한 공용 버튼 표시
export function Button({ as: Element = "button", variant, size, iconOnly, className, ...props }) {
  const classes = [
    "ds-button",
    variant && variant !== "primary" && "ds-button--" + variant,
    size && size !== "md" && "ds-button--" + size,
    iconOnly && "ds-button--icon",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Element type={Element === "button" ? "button" : undefined} className={classes} {...props} />
  );
}
