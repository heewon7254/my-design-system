import { useRef } from "react";
import { Button } from "../components/common/Button";
import { Badge } from "../components/common/Badge";
import { DetailHeader, DetailBody, DetailNavigation } from "../components/common/Detail";
import { ButtonGroup } from "../components/common/ButtonGroup";

export function NoticeDetail({ results, selected, onSelect, onBack }) {
  const index = results.findIndex(({ item }) => item === selected);
  const {
    item: [category, title, body],
    date,
  } = results[index];
  const heading = useRef(null);
  function read(item) {
    onSelect(item);
    heading.current.focus({ preventScroll: true });
    heading.current.scrollIntoView({ block: "start" });
  }
  function adjacent(entry) {
    if (!entry) return null;
    return { title: entry.item[1], date: entry.date, onClick: () => read(entry.item) };
  }
  return (
    <>
      <DetailHeader
        badge={<Badge className="ds-badge--brand">{category}</Badge>}
        title={title}
        headingRef={heading}
      >
        <dl>
          <dt>작성자</dt>
          <dd>운영팀</dd>
          <dt>등록일</dt>
          <dd>
            <time dateTime={date.replaceAll(".", "-")}>{date}</time>
          </dd>
        </dl>
      </DetailHeader>
      <DetailBody>
        <p>{body}</p>
      </DetailBody>
      <DetailNavigation
        label="공지사항 이동"
        previous={adjacent(results[index - 1])}
        next={adjacent(results[index + 1])}
      />
      <ButtonGroup>
        <Button size="lg" onClick={onBack}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path
              d="M1 4h2m3 0h11M1 9h2m3 0h11M1 14h2m3 0h11"
              stroke="currentColor"
              strokeWidth="1.7"
            />
          </svg>
          목록으로
        </Button>
      </ButtonGroup>
    </>
  );
}
