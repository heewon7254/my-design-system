import "./index.css";

// 공용 카드 표시
export function Card({ as: Element = "article", className, ...props }) {
  return <Element className={className ? "ds-card " + className : "ds-card"} {...props} />;
}
