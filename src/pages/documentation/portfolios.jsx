export const portfolios = {
  button: {
    title: "1. 개요 및 변형·크기",
    overview: (
      <>
        <p>
          <strong>Client / Admin 스케일</strong> · Client는 Medium 높이 <strong>44px</strong>과
          넉넉한 여백으로 가독성과 터치 편의성을 높였고, Admin은 Medium 높이 <strong>36px</strong>과
          촘촘한 간격으로 정보 밀도를 높였습니다. 상단 Compare에서 두 밀도의 차이를 바로 비교할 수
          있게 구성했습니다.
        </p>
        <p>
          <strong>Variants &amp; Sizes</strong> · Primary·Outline·Text·삭제(위험 작업)·Glass
          스타일과 Small·Medium·Large 크기를 지원하며, 텍스트·아이콘 조합·아이콘 전용 형태를 모두 쓸
          수 있습니다.
        </p>
        <p>
          Admin 테이블의 행별 아이콘 버튼은 <code>size="sm"</code>, <code>variant="text"</code>,{" "}
          <code>iconOnly</code>를 함께 사용합니다. PC 기준 버튼은 28px, 아이콘은 16px이며
          <code>aria-label</code>에 행 이름과 작업을 함께 적습니다.
        </p>
      </>
    ),
    accessibility: (
      <>
        <p>
          처리 중에는 <code>aria-busy="true"</code>로 진행 상태를 알리고,{" "}
          <code>aria-disabled="true"</code>와 클릭 가드로 중복 실행을 막았습니다. 장식용 SVG
          아이콘은 <code>aria-hidden="true"</code>로 보조 기술에서 숨기고, 아이콘 전용 버튼은{" "}
          <code>aria-label</code>로 동작 이름을 제공했습니다. 저장 예제 버튼을 눌러 로딩 상태 전환을
          직접 확인할 수 있게 구현했습니다.
        </p>
      </>
    ),
    previewSlots: [
      { className: "docs-button-gallery", slot: "data-layout-variants" },
      { slot: "data-layout-preview" },
    ],
  },
  link: {
    title: "1. 개요 및 변형",
    overview: (
      <>
        <p>
          링크는 다른 페이지나 문서 안의 위치로 이동할 때 사용합니다. 밑줄 링크와 밑줄 없는 텍스트
          링크를 제공합니다.
        </p>
      </>
    ),
    accessibility: (
      <>
        <p>
          본문 링크는 밑줄을 유지해 구분력을 높이고, 키보드 포커스가 명확히 드러나도록 설계했습니다.
          새 탭으로 열리는 링크에는 스크린 리더가 읽을 수 있도록 ‘(새 탭)’이라는 문구를
          추가했습니다. 비활성 링크는 <code>href</code>를 제거하고 <code>aria-disabled="true"</code>
          를 적용해 잘못된 이동을 막았습니다.
        </p>
      </>
    ),
    previewSlots: [
      { className: "docs-link-preview", slot: "data-layout-preview" },
      { className: "docs-link-preview", slot: "data-core-states" },
    ],
  },
  segmented: {
    title: "1. 개요 및 변형",
    overview: <p>Client에서는 같은 공지사항을 목록이나 카드로 볼 수 있습니다. Admin에서는 일간·주간·월간 예약 통계를 비교할 수 있습니다. 아래 세 가지 버튼은 같은 선택을 공유합니다.</p>,
    accessibility: <p>Tab으로 그룹에 진입한 뒤 방향키로 선택합니다. 아이콘형에도 각 옵션의 이름을 제공하고, 보기 방식이나 기간이 바뀌면 결과를 알립니다.</p>,
    previewSlots: [{ slot: "data-layout-preview" }, null],
  },
  "chip-filter": {
    title: "1. 개요 및 변형",
    overview: <p>프로젝트 상태를 여러 개 선택해 보세요. 선택한 조건은 아래에 칩으로 표시됩니다. 태그 입력에서는 직접 작성한 값을 칩으로 관리할 수 있습니다.</p>,
    accessibility: <p>Tab으로 칩을 이동하고 Enter 또는 Space로 선택하거나 해제합니다. 삭제 버튼에는 항목 이름을 포함하고 마지막 조건을 해제하면 선택 영역으로 돌아갑니다.</p>,
    previewSlots: [{ slot: "data-layout-preview" }, null],
  },
  search: {
    title: "1. 개요 및 변형",
    overview: <p>‘예약’ 또는 ‘김민지’를 검색해 보세요. Admin에서는 필터를 열어 등록일, 업무 유형, 공개 범위 등으로 결과를 좁힐 수 있습니다. 검색 후에는 필터를 닫아도 적용된 조건이 칩으로 표시됩니다. ×로 한 조건씩 해제할 수 있습니다.</p>,
    accessibility: (
      <p>
        검색어 입력 후 Enter 또는 검색 버튼으로 실행합니다. 검색 항목과 입력란에 각각 이름을 제공하고
        검색 결과 수는 표 위의 공통 <code>ListHeader</code>에서 알립니다. 결과가 없으면 표에 안내를 표시합니다. 초기화하면 모든 조건을 해제합니다.
      </p>
    ),
    previewSlots: [{ slot: "data-layout-preview" }, null],
  },
  switch: {
    title: "1. 개요 및 변형",
    overview: <p>설정 이름이나 스위치를 눌러 상태를 변경해 보세요. 저장 버튼을 눌러야 반영되는 항목에는 Checkbox를 사용하세요.</p>,
    accessibility: (
      <p>
        <kbd>Tab</kbd>으로 이동하고 <kbd>Space</kbd>로 전환합니다. 설정 이름은 그대로 두고
        <code>checked</code>로 상태를 전달합니다. 아래 두 예시는 변경할 수 없는 설정입니다.
      </p>
    ),
    previewSlots: [{ slot: "data-layout-preview" }, { slot: "data-core-states" }],
  },
  share: {
    title: "1. 개요 및 변형",
    overview: <p>Client에서는 본문과 테이블 행, 우측 하단 고정 버튼으로 공유합니다. Admin에서는 상세 화면과 각 행에서 링크를 바로 복사합니다.</p>,
    accessibility: (
      <>
        <p>아이콘 버튼에는 공유할 대상까지 이름에 포함합니다. 고정 버튼은 하단 메뉴나 주요 작업을 가리지 않도록 배치하세요.</p>
        <p>기기의 공유 기능이 없으면 링크를 복사합니다. 복사 결과는 화면과 스크린 리더에 함께 전달합니다.</p>
      </>
    ),
    previewSlots: [{ slot: "data-layout-preview" }, null],
  },
  fab: {
    title: "1. 개요 및 변형",
    overview: (
      <>
        <p>
          고정 CTA나 모바일 내비게이션과 겹치지 않게 두고, 결제·구매 버튼 근처에는 여러 FAB를 함께
          두지 않도록 설계했습니다.
        </p>
      </>
    ),
    accessibility: (
      <>
        <p>
          아이콘 전용 요소에는 <code>aria-label</code>로 작업 이름을 넣고, 장식용 아이콘은{" "}
          <code>aria-hidden="true"</code>로 숨겼습니다. 키보드 순서 탐색과 비활성 실행 차단을
          적용했으며, 선택 상태(<code>aria-pressed</code>)와 처리 결과(<code>role="status"</code>)를
          전달하도록 구현했습니다. 오버레이를 여는 FAB는 <code>Escape</code>로 닫고 포커스를 FAB로
          되돌리도록 처리했습니다.
        </p>
      </>
    ),
    previewSlots: [{ slot: "data-layout-preview" }, null],
  },
  "back-to-top": {
    title: "1. 개요 및 동작",
    overview: (
      <>
        <p>
          클릭 시 콘텐츠의 시작점으로 스크롤과 포커스를 함께 이동합니다. 화면 스크롤이나 움직임에
          어지러움·불편함을 느끼는 사용자를 배려해, 모션 줄이기(
          <code>prefers-reduced-motion: reduce</code>) 설정 시에는 부드러운 이동 대신 바로 위치가
          바뀌도록 처리했습니다.
        </p>
      </>
    ),
    accessibility: (
      <>
        <p>
          최상단으로 이동한 뒤에는 시작 지점(주 제목)으로 초점을 옮겨 이어서 읽기 편하게 했고,
          키보드와 터치 모두에서 무리 없이 동작하도록 구성했습니다. 실행할 수 없는 상태에서는 동작을
          막고, 상태 변화는 근처 안내 영역에 전달하도록 했습니다.
        </p>
      </>
    ),
    previewSlots: [{ slot: "data-layout-preview" }, null],
  },
};
