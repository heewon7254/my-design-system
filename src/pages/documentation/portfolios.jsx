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
