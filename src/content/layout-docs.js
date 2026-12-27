// 예시의 색상과 안내선은 문서에만 표시하고 복사용 HTML에서 제외한다.
const box = (text) => '<div class="docs-layout-cell">' + text + "</div>";
const cells = (...labels) => labels.map(box).join("");
function layout(description, tokens, guide, rows) {
  return {
    description,
    tokens,
    guide,
    preview: rows
      .map(
        ([name, value, html]) =>
          '<div class="docs-layout-row"><div class="docs-layout-key"><strong>' +
          name +
          "</strong><span>" +
          value +
          '</span></div><div class="docs-layout-sample">' +
          html +
          "</div></div>",
      )
      .join(""),
    markup: rows
      .map(
        ([name, , html]) =>
          "<!-- " + name + " -->\n" + html.replaceAll(' class="docs-layout-cell"', ""),
      )
      .join("\n\n"),
  };
}
const container = (max) =>
  '<div class="ds-container"' +
  (max ? ' style="--ds-container-max:' + max + '"' : "") +
  ">" +
  box("콘텐츠") +
  "</div>";
const stack = (modifier) =>
  '<div class="ds-stack' + modifier + '">' + cells("제목", "본문") + "</div>";
const cluster = (modifier) =>
  '<div class="ds-cluster' + modifier + '">' + cells("목록", "저장") + "</div>";
const section = (compact) =>
  '<section class="ds-section"' +
  (compact ? ' style="padding-block:var(--ds-space-16)"' : "") +
  '><h3 class="ds-section__title">예약 정보</h3><p>신청한 프로그램과 일정을 확인하세요.</p></section>';
const divider = (style) =>
  '<div><p>기본 정보</p><hr class="ds-divider"' +
  (style ? ' style="border-top-style:' + style + '"' : "") +
  "><p>추가 정보</p></div>";
const panes = (size) =>
  '<div class="ds-split"' +
  (size ? ' style="--ds-split-start:' + size + '%"' : "") +
  ">" +
  cells("목록", "상세 내용") +
  "</div>";

export const layouts = {
  container: layout(
    "본문의 최대 너비를 정하고 양쪽에 같은 여백을 둡니다.",
    ["--ds-container-max", "--ds-container-padding"],
    [
      "넓은 목록에는 기본 너비를, 읽기 중심의 본문과 입력 폼에는 좁은 너비를 사용합니다.",
      "사선은 좌우 패딩, 색이 채워진 부분은 콘텐츠 영역입니다. 화면이 좁으면 모두 같은 폭으로 줄어듭니다. Container 자체에는 배경이나 모서리 장식이 없습니다.",
    ],
    [
      ["기본", "최대 75rem", container()],
      ["본문", "최대 36rem", container("36rem")],
      ["입력 폼", "최대 24rem", container("24rem")],
    ],
  ),
  grid: layout(
    "같은 크기의 항목을 여러 열로 배치합니다.",
    ["--ds-grid-gutter", "--ds-grid-columns"],
    [
      "자동 배치는 열 하나에 최소 12rem을 확보하고, 공간이 부족하면 다음 줄로 넘깁니다.",
      "고정 열은 화면이 좁아져도 열 수를 유지합니다. 긴 제목이 잘리지 않는지 Mobile에서 확인하세요.",
    ],
    [
      [
        "자동 배치",
        "최소 12rem",
        '<div class="ds-grid ds-grid--auto">' + cells("01", "02", "03", "04") + "</div>",
      ],
      [
        "2열",
        "1 : 1",
        '<div class="ds-grid" style="--ds-grid-columns:2">' + cells("01", "02") + "</div>",
      ],
      [
        "3열",
        "1 : 1 : 1",
        '<div class="ds-grid" style="--ds-grid-columns:3">' + cells("01", "02", "03") + "</div>",
      ],
    ],
  ),
  stack: layout(
    "세로로 이어지는 요소 사이에 일정한 간격을 둡니다.",
    ["--ds-space-8", "--ds-space-16", "--ds-space-32"],
    [
      "같은 묶음의 항목에는 좁은 간격을, 서로 다른 내용 묶음에는 넓은 간격을 사용합니다.",
      "Compare에서 Client와 Admin의 간격 차이를 확인하세요. 자식에 위아래 여백을 더하면 실제 간격도 늘어납니다.",
    ],
    [
      ["기본", "간격 2단위", stack("")],
      ["Compact", "간격 1단위", stack(" ds-stack--compact")],
      ["Loose", "간격 4단위", stack(" ds-stack--loose")],
    ],
  ),
  cluster: layout(
    "여러 요소를 가로로 정렬하고 공간이 부족하면 줄을 바꿉니다.",
    ["--ds-space-16"],
    [
      "필터나 태그는 시작점에, 제출 버튼은 가운데에, 서로 다른 작업은 양쪽 끝에 정렬할 수 있습니다.",
      "시각적인 순서와 키보드 탐색 순서가 일치하도록 HTML에 표시 순서대로 배치하세요.",
    ],
    [
      ["시작 정렬", "기본", cluster("")],
      ["중앙 정렬", "Center", cluster(" ds-cluster--center")],
      ["양끝 정렬", "Between", cluster(" ds-cluster--between")],
    ],
  ),
  section: layout(
    "제목과 관련 내용을 한 구획으로 묶고 위아래에 여백을 둡니다.",
    ["--ds-space-32", "--ds-fs-xl", "--ds-space-16"],
    [
      "주제가 달라지는 지점에 섹션을 사용합니다. 사선은 구획 안쪽의 상하 여백입니다.",
      "문서의 제목 단계에 맞춰 h2, h3 등을 선택하고 글자 크기는 ds-section__title로 지정하세요.",
    ],
    [
      ["기본", "상하 4단위", section(false)],
      ["좁은 여백", "상하 2단위", section(true)],
    ],
  ),
  divider: layout(
    "콘텐츠의 주제가 바뀌는 위치를 선으로 구분합니다.",
    ["--ds-ui-border", "--ds-space-24"],
    [
      "같은 정보가 이어질 때는 선 없이 Stack으로 간격만 조절할 수 있습니다.",
      "주제 전환에는 hr을 사용하고, 장식용 선은 CSS 테두리로 표현하세요.",
    ],
    [
      ["실선", "Solid", divider("")],
      ["파선", "Dashed", divider("dashed")],
      ["점선", "Dotted", divider("dotted")],
    ],
  ),
  "split-layout": layout(
    "목록과 상세를 정해진 비율로 배치합니다. CSS Grid만 사용합니다.",
    ["--ds-split-start", "--ds-space-16"],
    [
      "왼쪽 너비는 --ds-split-start로 지정하고 오른쪽은 간격을 제외한 나머지 너비를 채웁니다.",
      "좁은 화면에서 목록 다음에 상세가 이어집니다. 사용자가 경계선을 조절해야 한다면 Split Pane을 사용하세요.",
    ],
    [
      ["기본", "목록 40%", panes()],
      ["상세 중심", "목록 30%", panes(30)],
      ["목록 중심", "목록 60%", panes(60)],
    ],
  ),
  "split-pane": {
    description: "목록과 상세 사이의 경계선을 드래그해 각 패널의 너비를 조절합니다.",
    tokens: ["--ds-control-border", "--ds-color-action", "--ds-color-focus", "--ds-space-16"],
    guide: [
      "경계선에 Tab으로 초점을 옮긴 뒤 ← 또는 → 키로 조절하세요. 왼쪽은 기본 40%이며 25%부터 65%까지 조절할 수 있습니다.",
      "컴포넌트 너비가 480px 이하이면 두 패널이 세로로 이어집니다. 고정 비율은 Split Layout을 사용하세요.",
      "React에서는 react-resizable-panels 기반의 SplitPane을 사용합니다. 독립 HTML에서는 두 패널 뒤에 배포 파일 split-pane.js를 한 번 연결하세요.",
    ],
    markup:
      '<div data-ds-split-pane data-default-size="40" data-min-size="25" data-max-size="65"><div class="ds-card">목록</div><div class="ds-card">상세 내용</div></div>',
    runtime: "split-pane.js",
    jsx: 'import { SplitPane } from "./components/common/SplitPane";\n\nexport function MasterDetail({ list, detail }) {\n  return (\n    <SplitPane defaultSize={40} minSize={25} maxSize={65} label="목록 너비">\n      <div>{list}</div>\n      <div>{detail}</div>\n    </SplitPane>\n  );\n}',
  },
};
