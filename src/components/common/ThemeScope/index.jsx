// 공용 컴포넌트에 화면 테마 적용
export function ThemeScope({ as: Element = "div", scope, className, ...props }) {
  const classes = [scope + "-theme", className].filter(Boolean).join(" ");
  return <Element className={classes} {...props} />;
}
