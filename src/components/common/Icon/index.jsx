import "./index.css";
import { icons } from "./icons";

export function Icon({ name, size = "lg", label }) {
  const [, path] = icons[name];
  return (
    <svg className={`ds-icon ds-icon--${size}`} viewBox="0 0 24 24"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={path} />
    </svg>
  );
}
