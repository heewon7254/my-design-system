import "./index.css";

export function Chip({ children, selected, onRemove, className, ...props }) {
  const classes = ["ds-chip", onRemove && "ds-chip--remove", className];
  return (
    <button
      type="button"
      className={classes.filter(Boolean).join(" ")}
      aria-pressed={onRemove ? undefined : selected}
      aria-label={onRemove ? children + " 삭제" : undefined}
      onClick={onRemove}
      {...props}
    >
      {onRemove ? <span>{children}</span> : children}
    </button>
  );
}
