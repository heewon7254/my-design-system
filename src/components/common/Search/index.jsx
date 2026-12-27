import { Button } from "../Button";
import { Input } from "../Input";
import "./index.css";

export function SearchForm({ children, ...props }) {
  return (
    <form role="search" className="ds-search-form ds-search-form--filters" {...props}>
      {children}
    </form>
  );
}

export function KeywordSearch({ query, onSearch, label = "검색어" }) {
  return (
    <form
      className="ds-search-form ds-search-form--keyword"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(event.currentTarget.elements.keyword.value);
      }}
    >
      <label>
        <Input
          type="search"
          name="keyword"
          defaultValue={query}
          aria-label={label}
          placeholder="검색어를 입력하세요"
          onChange={(event) => {
            if (!event.target.value) onSearch("");
          }}
        />
      </label>
      <Button type="submit" aria-label="검색">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7.5" />
          <path d="m16 16 6 6" />
        </svg>
      </Button>
    </form>
  );
}
