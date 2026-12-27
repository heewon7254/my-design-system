import { NoticeDetail } from "./NoticeDetail";
import { useRef, useState } from "react";
import { Badge } from "../components/common/Badge";
import { KeywordSearch } from "../components/common/Search";
import {
  Categories,
  ListHeader,
  SortOptions,
  BoardList,
  BoardItem,
  CardList,
  CardItem,
  NumberedPagination,
} from "../components/common/Listing";

const photos = import.meta.glob("../assets/portal/*.jpg", { eager: true, import: "default" });
const gallery = [
  ["자연 탐방", "햇살이 내려앉은 숲길 산책", "1441974231531"],
  ["독서 모임", "도서관에서 만나는 새로운 이야기", "1507842217343"],
  ["가족 미술 교실", "색으로 표현하는 우리 가족", "1513364776144"],
  ["자연 탐방", "산과 호수가 만나는 풍경", "1470770841072"],
  ["독서 모임", "함께 읽는 이달의 책", "1497633762265"],
  ["가족 미술 교실", "물감으로 그리는 나만의 풍경", "1460661419201"],
  ["자연 탐방", "안개 낀 능선을 따라 걷기", "1470071459604"],
  ["독서 모임", "책장 속 숨은 명작 찾기", "1512820790803"],
  ["가족 미술 교실", "손글씨로 마음을 전해요", "1455390582262"],
  ["자연 탐방", "초록 숲 생태 관찰 일지", "1473448912268"],
  ["독서 모임", "우리 동네 도서관 탐방", "1521587760476"],
  ["가족 미술 교실", "종이와 색연필로 꾸미는 하루", "1513475382585"],
].map(([category, title, id]) => [
  category,
  title,
  Object.entries(photos).find(([path]) => path.includes(id))[1],
]);

export function PortalListing({ posts, onSelect, selected, onBack }) {
  const items = posts || gallery;
  const [category, select] = useState("전체");
  const [query, search] = useState("");
  const [order, sort] = useState("최신순");
  const [page, move] = useState(1);
  const top = useRef(null);
  const results = items
    .map((item, i) => ({ item, date: "2026.12." + String(16 - i).padStart(2, "0") }))
    .filter(
      ({ item }) =>
        (category === "전체" || category === item[0]) &&
        item[1].toLowerCase().includes(query.trim().toLowerCase()),
    );
  if (order === "가나다순") results.sort((a, b) => a.item[1].localeCompare(b.item[1], "ko"));
  if (order === "오래된순") results.reverse();
  if (selected) return <NoticeDetail {...{ results, selected, onSelect, onBack }} />;
  const size = 6;
  const total = Math.ceil(results.length / size);
  function turn(n) {
    move(n);
    top.current.focus({ preventScroll: true });
    top.current.scrollIntoView({ block: "start" });
  }

  const visible = results.slice((page - 1) * size, page * size);
  function change(setter) {
    return (value) => {
      setter(value);
      move(1);
    };
  }
  return (
    <>
      <Categories
        options={["전체", ...new Set(items.map(([type]) => type))]}
        value={category}
        onChange={change(select)}
      />
      <KeywordSearch query={query} label="제목 검색" onSearch={change(search)} />
      <ListHeader ref={top} count={results.length}>
        <SortOptions
          options={["최신순", "오래된순", "가나다순"]}
          value={order}
          onChange={change(sort)}
        />
      </ListHeader>
      {posts ? (
        <BoardList>
          {visible.map(({ item, date }) => (
            <BoardItem
              key={item[1]}
              badge={<Badge>{item[0]}</Badge>}
              title={item[1]}
              date={date}
              onClick={() => onSelect(item)}
            />
          ))}
        </BoardList>
      ) : (
        <CardList>
          {visible.map(({ item, date }) => (
            <CardItem
              key={item[1]}
              image={item[2]}
              category={item[0]}
              title={item[1]}
              metadata={"등록일 " + date}
              action="예약하기 →"
              onClick={() => onSelect(item[0])}
            />
          ))}
        </CardList>
      )}
      {!results.length && <p>검색 결과가 없습니다. 다른 검색어나 분류를 선택해 주세요.</p>}
      {total > 0 && <NumberedPagination page={page} total={total} onChange={turn} />}
    </>
  );
}
