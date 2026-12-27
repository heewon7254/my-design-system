import "./index.css";

const icons = {
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9h.01",
  warning: "M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3ZM12 9v4m0 3.5h.01",
  success: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM7 12l3 3 7-7",
  danger: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9l6 6m0-6-6 6",
};

export function Alert({ variant = "info", title, children, action, className, ...props }) {
  const classes = ["ds-alert", "ds-alert--" + variant, action && "ds-alert--action", className];
  return (
    <div className={classes.filter(Boolean).join(" ")} {...props}>
      <span className="ds-alert__icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={icons[variant]} />
        </svg>
      </span>
      <div>
        <strong>{title}</strong>
        {typeof children === "string" ? <p>{children}</p> : children}
      </div>
      {action && <div className="ds-alert__action">{action}</div>}
    </div>
  );
}
