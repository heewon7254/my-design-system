import { useState } from "react";
import { Icon } from "../../common/Icon";
import { icons, iconMarkup } from "../../common/Icon/icons";
import { CodeBlock } from "../../documentation/CodeBlock/CodeBlock";
import "./IconGuide.css";

const sizes = [
  ["sm", 16, "표 안의 보조 정보"],
  ["md", 20, "버튼과 입력란"],
  ["lg", 24, "기본 탐색 메뉴"],
  ["xl", 32, "주요 기능 바로가기"],
  ["2xl", 40, "빈 화면과 상태 안내"],
];

export function IconGuide({ copyResult }) {
  const [name, select] = useState("search");
  const [size, resize] = useState("md");
  const [query, search] = useState("");
  const [label] = icons[name];
  const matches = Object.entries(icons).filter(([key, [title]]) =>
    (key + title).includes(query.trim().toLowerCase()));
  return (
    <div className="icon-guide">
      <h2 className="section-title">아이콘 찾기</h2>
      <p>같은 기능에는 같은 아이콘을 사용합니다. 이름이나 용도로 찾고 크기를 선택하면 아래 코드에 반영됩니다.</p>
      <input className="ds-input" type="search" aria-label="아이콘 검색" placeholder="검색, 목록, day 등" value={query} onChange={e => search(e.target.value)} />
      <div className="icon-library">
        {matches.map(([key, [title]]) => (
          <button type="button" key={key} aria-pressed={key === name} onClick={() => select(key)}>
            <Icon name={key} />
            {title}
            <small>{key}</small>
          </button>
        ))}
      </div>
      {!matches.length && <p role="status">일치하는 아이콘이 없습니다. 다른 이름으로 검색해 주세요.</p>}
      <h2>크기 선택 · {label}</h2>
      <p>메뉴에는 기본 24px, 글자 옆에는 20px부터 사용해 보세요. 아래 용도는 이 프로젝트의 권장 기준입니다.</p>
      <div className="icon-library icon-library--sizes">
        {sizes.map(([key, px, use]) => (
          <button type="button" key={key} aria-pressed={key === size} onClick={() => resize(key)}>
            <Icon name={name} size={key} />
            {key} · {px}px
            <small>{use}</small>
          </button>
        ))}
      </div>
      <h3>React · 텍스트와 함께 사용</h3>
      <CodeBlock onResult={copyResult}><code>{`import { Icon } from "./components/common/Icon";

<span className="ds-cluster">
  <Icon name="${name}" size="${size}" />
  ${label}
</span>`}</code></CodeBlock>
      <h3>HTML · 아이콘 버튼</h3>
      <CodeBlock onResult={copyResult}><code>{`<button type="button" class="ds-button ds-button--icon" aria-label="${label}">
  ${iconMarkup(name, size).replaceAll("\n", "\n  ")}
</button>`}</code></CodeBlock>
      <p>HTML 예시에는 프로젝트의 tokens.css와 common.css가 필요합니다. 버튼 이름은 실제 동작에 맞게 바꾸세요.</p>
      <h2>제작과 사용 원칙</h2>
      <div className="icon-rules">
        <article>
          <div className="icon-keyline"><Icon name={name} /></div>
          <h3>24 × 24 그리드</h3>
          <p>점선은 사방 2px을 비운 작업 영역입니다. 원과 사각형이 비슷한 크기로 보이도록 여백을 조절하세요. 정면에서 본 단순한 실루엣을 사용합니다.</p>
        </article>
        <article>
          <Icon name="list" /> <Icon name="grid" /> <Icon name="blocked" />
          <h3>선과 모서리</h3>
          <p>24px에서 선은 1.6px로 맞추고 크기와 함께 비례 조정합니다. 선 끝과 연결부는 둥글게 처리합니다. 같은 그룹에는 선형과 채움형을 섞지 않고 금지선은 왼쪽 위에서 오른쪽 아래로 긋습니다.</p>
        </article>
        <article>
          <span className="icon-alignment"><Icon name="search" size="md" />검색</span>
          <h3>색상과 정렬</h3>
          <p>글자와 세로 중앙을 맞추고 currentColor로 글자색을 따릅니다. 배경 대비는 기본 3:1 이상, KRDS 선명한 화면에서는 7:1 이상을 확보합니다. 상태는 색과 문구를 함께 사용하세요.</p>
        </article>
        <article>
          <Icon name="info" />
          <h3>이름과 클릭 영역</h3>
          <p>글자와 의미가 겹치면 SVG는 화면 낭독기에서 숨깁니다. 아이콘만 있는 버튼에는 aria-label로 동작을 설명하고 터치 영역은 44 × 44px 이상을 권장합니다. 단독 이미지에는 Icon의 label을 지정하세요.</p>
        </article>
      </div>
      <p>참고 자료 · <a href="https://www.krds.go.kr/html/site/style/style_06.html" target="_blank" rel="noreferrer">KRDS 아이콘 가이드 (새 창)</a></p>
    </div>
  );
}
