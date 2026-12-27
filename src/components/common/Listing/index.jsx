export { SearchForm, KeywordSearch } from "../Search";
import { Button } from "../Button";
import { Pagination } from "../Pagination";
import "./index.css";

export function Categories({ label = "분류", options, value, onChange }) {
  return (
    <div className="ds-categories" role="group" aria-label={label}>
      {options.map((option) => (
        <Button
          key={option}
          variant={option === value ? "primary" : "outline"}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        >
          {option || "전체"}
        </Button>
      ))}
    </div>
  );
}

export function ListHeader({ count, children, ref, summary }) {
  return (
    <div ref={ref} tabIndex={-1} className="ds-list-header">
      <span className="ds-result-count" role="status" aria-atomic="true">
        총 <strong>{count.toLocaleString("ko-KR")}</strong>건{summary}
      </span>
      {children}
    </div>
  );
}

export function SortOptions({ options, value, onChange }) {
  return (
    <div className="ds-list-header__sort" role="group" aria-label="정렬">
      {options.map((option) => (
        <button
          type="button"
          key={option}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function BoardList({ children }) {
  return <div className="ds-board-list">{children}</div>;
}
export function BoardItem({ badge, title, date, onClick }) {
  return (
    <button type="button" className="ds-board-list__item" onClick={onClick}>
      {badge}
      {title}
      <span>{date}</span>
    </button>
  );
}
export function CardList({ children }) {
  return <div className="ds-card-list">{children}</div>;
}
export function CardItem({ image, category, title, metadata, action, onClick }) {
  return (
    <button type="button" className="ds-card-list__item" onClick={onClick}>
      <img src={image} alt="" loading="lazy" />
      <span>{category}</span>
      <strong>{title}</strong>
      <small>
        {metadata}
        <b>{action}</b>
      </small>
    </button>
  );
}

export function NumberedPagination({ page, total, onChange }) {
  return (
    <Pagination className="ds-pagination--numbered" aria-label="페이지 이동">
      <Button
        variant="outline"
        disabled={page === 1}
        aria-label="이전 페이지"
        onClick={() => onChange(page - 1)}
      >
        ‹
      </Button>
      {Array.from({ length: total }, (_, i) => (
        <Button
          key={i}
          variant={page === i + 1 ? "primary" : "outline"}
          aria-current={page === i + 1 ? "page" : undefined}
          onClick={() => onChange(i + 1)}
        >
          {i + 1}
        </Button>
      ))}
      <Button
        variant="outline"
        disabled={page === total}
        aria-label="다음 페이지"
        onClick={() => onChange(page + 1)}
      >
        ›
      </Button>
    </Pagination>
  );
}
