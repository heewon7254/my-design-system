// 사용자 화면 예제 정의
const DS_CLIENT_DOCS = (() => {
  /* 공용 토큰을 사용하며 브라우저 안에서 동작하는 사용자 화면 예제입니다. */
  // 버튼 생성
  const button = (text, attrs = "", variant = "") =>
    `<button type="button" class="ds-button ${variant}" ${attrs}>${text}</button>`;
  // 링크 마크업 생성
  const link = (text, href, variant = "") =>
    `<a class="ds-button ${variant}" href="${href}">${text}</a>`;
  // 아이콘 마크업 생성
  const icon = (path) =>
    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
  const heart = icon(
    '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  );
  const left = icon('<path d="m14 6-6 6 6 6"/>');
  const right = icon('<path d="m10 6 6 6-6 6"/>');
  // 닫기 아이콘 생성
  const close = () =>
    button(DSFeedback.closeIcon, 'data-ui-layer-close aria-label="닫기"', "ds-layer__close");
  // 상품 이미지 자리 표시
  const art = (kind = "bag") =>
    `<div class="ds-shop-art ds-shop-art--${kind}" aria-hidden="true"><svg width="120" height="120" viewBox="0 0 120 120" fill="none"><rect x="27" y="34" width="66" height="66" rx="9" fill="currentColor" opacity=".14"/><path d="M28 44h64l5 57H23l5-57Z" fill="currentColor" opacity=".38"/><path d="M43 45V32a17 17 0 0 1 34 0v13" stroke="currentColor" stroke-width="5"/><path d="M42 65h36" stroke="currentColor" stroke-width="3" opacity=".6"/></svg></div>`;
  // 수량 선택 마크업 생성
  const quantity = (value = 1, max = 5) =>
    `<div class="ds-quantity" data-client-quantity data-max="${max}"><button type="button" data-quantity-step="-1" aria-label="수량 줄이기">−</button><input class="ds-input" type="number" min="1" max="${max}" step="1" value="${value}" aria-label="구매 수량"><button type="button" data-quantity-step="1" aria-label="수량 늘리기">+</button></div><span class="ds-visually-hidden" data-quantity-status role="status"></span>`;
  // 상품 카드 마크업 생성
  const product = (sold = false) =>
    `<article class="ds-shop-card">${art()}<div class="ds-shop-card__body"><div class="ds-cluster ds-cluster--between"><span class="ds-badge">${sold ? "품절" : "일상의 기본"}</span>${button(heart, 'data-client-favorite aria-label="데일리 토트 관심상품" aria-pressed="false"', "ds-button--neutral ds-shop-icon")}</div><h3><a class="ds-link" href="#component-cart">데일리 토트</a></h3><p class="ds-shop-muted">가볍게 들고 다니는 데일리 가방</p><p class="ds-shop-price">₩32,000 <span class="ds-shop-muted">배송비 무료</span></p>${button(sold ? "재입고 준비 중" : "장바구니에 담기", sold ? "disabled" : "data-client-add", "ds-shop-full")}</div></article>`;
  // 구매 요약 마크업 생성
  const purchase = () =>
    `<div data-client-cart data-price="32000" class="ds-purchase-demo"><div class="ds-purchase-description"><span class="ds-shop-eyebrow">DAILY ESSENTIALS</span><h3>매일 함께할 가방</h3><p class="ds-shop-muted">수량을 바꾸고 주문 요약을 확인하세요.</p>${art()}</div><div class="ds-purchase-bar"><div><strong>데일리 토트</strong><p class="ds-shop-price" data-client-total>₩32,000</p></div><div>${quantity()}</div>${button("주문 요약 확인", 'data-ui-layer-open="{{id}}-order"', "ds-shop-full")}</div><dialog class="ds-dialog ds-layer" data-ui-dialog id="{{id}}-order" aria-labelledby="{{id}}-order-title"><header class="ds-layer__header"><h3 id="{{id}}-order-title">주문 요약</h3>${close()}</header><div class="ds-layer__body"><p>데일리 토트 · <span data-client-order-count>1</span>개</p><dl class="ds-description"><dt>상품 금액</dt><dd data-client-total>₩32,000</dd><dt>배송비</dt><dd>무료</dd><dt>합계</dt><dd><strong data-client-total>₩32,000</strong></dd></dl><p class="ds-help">구매 흐름 예제입니다. 결제 및 주문은 생성되지 않습니다.</p></div><footer class="ds-layer__actions">${button("계속 둘러보기", "data-ui-layer-close", "ds-button--outline ds-button--neutral")}</footer></dialog></div>`;
  // 캐러셀 마크업 생성
  const carousel = (single = false) =>
    `<section class="ds-client-carousel" data-client-carousel role="region" aria-roledescription="캐러셀" aria-label="추천 컬렉션"><div data-client-slides>${[
      ["오늘의 가벼운 시작", "자주 쓰는 물건을 담는 데일리 컬렉션."],
      ["차분한 공간, 나만의 취향", "오래 곁에 두고 싶은 생활의 기본."],
      ["작은 변화로 만드는 일상", "지금 필요한 것을 천천히 골라보세요."],
    ]
      .slice(0, single ? 1 : 3)
      .map(
        ([title, text], i) =>
          `<div class="ds-client-slide" role="group" aria-roledescription="슬라이드" aria-label="${i + 1} / ${single ? 1 : 3}" ${i ? "hidden" : ""}><div><span class="ds-shop-eyebrow">COLLECTION 0${i + 1}</span><h3>${title}</h3><p>${text}</p>${link("컬렉션 보기", "#component-product-card", "ds-button--outline")}</div>${art(i ? "warm" : "bag")}</div>`,
      )
      .join(
        "",
      )}</div><div class="ds-carousel-controls"><div class="ds-cluster">${button(left, 'data-client-slide-step="-1" aria-label="이전 슬라이드"', "ds-button--neutral ds-shop-icon")}${button(right, 'data-client-slide-step="1" aria-label="다음 슬라이드"', "ds-button--neutral ds-shop-icon")}<span class="ds-shop-muted" data-client-slide-count></span></div><div class="ds-carousel-dots">${Array.from({ length: single ? 1 : 3 }, (_, i) => button(`<span aria-hidden="true"></span>`, `data-client-slide-to="${i}" aria-label="${i + 1}번 슬라이드 보기" aria-pressed="${!i}"`, "ds-carousel-dot")).join("")}</div>${button("자동 넘김 시작", 'data-client-play aria-pressed="false"', "ds-button--text ds-button--sm ds-button--neutral")}</div><span class="ds-visually-hidden" role="status" data-client-slide-status></span></section>`;
  // 사용자 메뉴 마크업 생성
  const userMenu = () =>
    `<div class="ds-stack" data-ui-demo><div class="ds-cluster">${button('<span class="ds-avatar ds-avatar--sm" aria-hidden="true">민</span><span>김민수</span>' + right, 'data-ui-menu-trigger="{{id}}-account" id="{{id}}-account-trigger" aria-haspopup="menu" aria-controls="{{id}}-account" aria-expanded="false"', "ds-button--outline ds-button--neutral ds-account-trigger")}</div><div id="{{id}}-account" class="ds-menu ds-command-menu" data-ui-menu popover="auto" role="menu" aria-labelledby="{{id}}-account-trigger"><button type="button" role="menuitem" tabindex="-1" data-ui-menu-action="profile">내 프로필</button><button type="button" role="menuitem" tabindex="-1" data-ui-menu-action="orders">주문 내역</button><button type="button" role="menuitem" tabindex="-1" data-ui-menu-action="favorites">관심상품</button><hr class="ds-divider" role="separator"><button type="button" role="menuitem" tabindex="-1" data-ui-menu-action="signout">로그아웃</button></div><p data-ui-result role="status" class="ds-help"></p></div>`;
  // 검색 입력 또는 결과 처리
  const search = () =>
    `<div class="ds-stack" data-client-search-host>${button(icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>') + "상품 검색", 'data-ui-layer-open="{{id}}-search"', "ds-button--outline ds-button--neutral")}<dialog class="ds-dialog ds-layer ds-search-layer" id="{{id}}-search" data-ui-dialog aria-labelledby="{{id}}-search-title"><header class="ds-layer__header"><h3 id="{{id}}-search-title">무엇을 찾으세요?</h3>${close()}</header><div class="ds-layer__body"><form class="ds-client-search-form" data-client-search role="search"><label class="ds-visually-hidden" for="{{id}}-query">상품 이름</label><input id="{{id}}-query" name="query" class="ds-input" type="search" maxlength="80" placeholder="가방, 노트, 머그" autofocus><button class="ds-button" type="submit">검색</button></form><div class="ds-search-recent"><span class="ds-help">최근 검색</span><div class="ds-cluster" data-client-recent></div>${button("검색 기록 지우기", "data-client-clear-recent", "ds-button--text ds-button--sm ds-button--neutral")}</div><p class="ds-help" role="status" data-client-search-status></p><ul class="ds-list ds-list--plain" data-client-search-results></ul></div></dialog></div>`;
  // 리뷰 목록 마크업 생성
  const reviews = (empty = false) =>
    `<section class="ds-review-block" data-client-reviews aria-label="구매자 리뷰"><header class="ds-review-summary"><div><strong class="ds-review-score">${empty ? "—" : "4.5"}</strong><span class="ds-stars" aria-hidden="true">★★★★★</span><p class="ds-help">${empty ? "등록된 리뷰 없음" : "5점 만점 · 리뷰 2개"}</p></div><div class="ds-field"><label for="{{id}}-review-sort">리뷰 정렬</label><select id="{{id}}-review-sort" class="ds-select ds-select--sm" data-client-review-sort><option value="recent">최신순</option><option value="helpful">도움순</option></select></div></header><div data-client-review-list>${
      empty
        ? '<div class="ds-empty"><h3>첫 리뷰를 기다리고 있어요.</h3><p>사용 경험을 공유해 주세요.</p></div>'
        : [
            [
              "가볍고 수납이 편해요.",
              "출근할 때 매일 쓰고 있어요. 안쪽 포켓이 유용합니다.",
              "김*수",
              "2026-10-18",
              2,
            ],
            [
              "기본에 충실한 가방",
              "소재가 탄탄하고 어떤 옷에도 잘 어울립니다.",
              "이*연",
              "2026-10-12",
              7,
            ],
          ]
            .map(
              ([title, body, name, date, votes], i) =>
                `<article class="ds-review" data-review-date="${date}" data-review-votes="${votes}"><header class="ds-cluster ds-cluster--between"><span><strong>${name}</strong> <span class="ds-badge">구매 인증</span></span><time datetime="${date}" class="ds-help">${date}</time></header><p class="ds-stars" aria-label="5점 만점에 ${i ? 4 : 5}점">${i ? "★★★★☆" : "★★★★★"}</p><h3>${title}</h3><p>${body}</p>${button(`도움이 돼요 <span data-review-count>${votes}</span>`, 'data-client-review-helpful aria-pressed="false"', "ds-button--outline ds-button--sm ds-button--neutral")}</article>`,
            )
            .join("")
    }</div><p class="ds-visually-hidden" role="status" data-client-review-status></p></section>`;
  // 둘러보기 예제 마크업 생성
  const tour = () =>
    `<div class="ds-stack ds-client-tour" data-client-tour>${button("서비스 둘러보기", 'data-ui-layer-open="{{id}}-tour" data-client-tour-start', "ds-button--outline")}<dialog class="ds-dialog ds-layer" id="{{id}}-tour" data-ui-dialog aria-labelledby="{{id}}-tour-title"><header class="ds-layer__header"><h3 id="{{id}}-tour-title">처음 오셨나요?</h3>${close()}</header><div class="ds-layer__body"><p class="ds-shop-eyebrow" data-client-tour-count></p><div data-client-tour-body></div><p class="ds-visually-hidden" role="status" data-client-tour-status></p></div><footer class="ds-layer__actions">${button("이전", "data-client-tour-prev", "ds-button--outline ds-button--neutral")}${button("다음", "data-client-tour-next")}</footer></dialog><p class="ds-help" data-client-tour-result role="status"></p></div>`;
  // 단계형 입력 마크업 생성
  const wizard = () =>
    `<form class="ds-form" data-ds-validate data-client-wizard><ol class="ds-client-steps"><li aria-current="step">1. 기본 정보</li><li>2. 관심사</li><li>3. 완료</li></ol><section data-client-wizard-panel><h3>어떻게 불러드릴까요?</h3><div class="ds-field"><label for="{{id}}-nickname">닉네임 *</label><input class="ds-input" id="{{id}}-nickname" name="nickname" required maxlength="20" data-ds-label="닉네임" autocomplete="nickname"></div></section><section data-client-wizard-panel hidden><h3>관심 있는 소식을 골라주세요.</h3><label class="ds-check"><input type="checkbox" name="news">새 컬렉션 소식 받기 (선택)</label><p class="ds-help">선택하지 않아도 시작할 수 있습니다.</p></section><section data-client-wizard-panel hidden><h3>준비가 끝났어요.</h3><p data-client-wizard-welcome></p><p class="ds-help">입력은 이 예제 안에서만 유지됩니다.</p></section><div class="ds-cluster">${button("이전", "data-client-wizard-prev", "ds-button--outline ds-button--neutral")}<button type="submit" class="ds-button" data-client-wizard-next>다음</button></div><span class="ds-visually-hidden" role="status" data-client-wizard-status></span></form>`;
  // 필터 마크업 생성
  const filter = () =>
    `<div class="ds-stack ds-client-filter" data-client-filter>${button("필터 · 정렬", 'data-ui-layer-open="{{id}}-filter"', "ds-button--outline ds-button--neutral")}<dialog class="ds-dialog ds-layer ds-dialog--sheet" id="{{id}}-filter" data-ui-dialog aria-labelledby="{{id}}-filter-title"><header class="ds-layer__header"><h3 id="{{id}}-filter-title">상품 필터</h3>${close()}</header><form class="ds-form" data-ds-validate data-client-filter-form><div class="ds-layer__body"><fieldset class="ds-fieldset"><legend>카테고리</legend><label class="ds-check"><input type="radio" name="{{id}}-category" value="all" checked>전체</label><label class="ds-check"><input type="radio" name="{{id}}-category" value="bag">가방</label><label class="ds-check"><input type="radio" name="{{id}}-category" value="home">리빙</label></fieldset><div class="ds-field"><label for="{{id}}-sort">정렬</label><select class="ds-select" id="{{id}}-sort" name="sort"><option value="popular">추천순</option><option value="price">낮은 가격순</option></select></div></div><footer class="ds-layer__actions"><button type="reset" class="ds-button ds-button--outline ds-button--neutral">초기화</button><button class="ds-button" type="submit">적용</button></footer></form></dialog><p class="ds-help" role="status" data-client-filter-status></p><ul class="ds-list ds-list--plain" data-client-filter-results></ul></div>`;
  // 안내 배너 마크업 생성
  const notice = () =>
    `<section class="ds-client-notice" data-client-notice aria-label="쿠키 설정"><h3>쿠키 사용을 선택해 주세요.</h3><p>필수 기능 외의 쿠키는 동의한 경우에만 허용합니다.</p><div class="ds-cluster">${button("선택 설정", 'data-ui-layer-open="{{id}}-consent"', "ds-button--outline ds-button--neutral")}${button("필수만 허용", 'data-client-consent="essential"', "ds-button--outline ds-button--neutral")}${button("모두 허용", 'data-client-consent="all"')}</div><dialog class="ds-dialog ds-layer" id="{{id}}-consent" data-ui-dialog aria-labelledby="{{id}}-consent-title"><header class="ds-layer__header"><h3 id="{{id}}-consent-title">쿠키 선택 설정</h3>${close()}</header><div class="ds-layer__body"><label class="ds-check"><input type="checkbox" checked disabled>필수 기능 (항상 사용)</label><label class="ds-check"><input type="checkbox" data-client-consent-analytics>사용 통계 (선택)</label><p class="ds-help">이 예제는 추적 도구를 실행하거나 설정을 영구 저장하지 않습니다.</p></div><footer class="ds-layer__actions">${button("선택 저장", 'data-client-consent="selected"')}</footer></dialog><p class="ds-help" role="status" data-client-consent-status></p></section>`;
  const runtime = {
    runtime: "client.js",
    dependencies: ["feedback.js", "layers.js"],
    script:
      "// HTML에 forms.js, feedback.js, layers.js, client.js를 순서대로 연결하세요.\nDSClient.init(document);\n// ds:cart-change / ds:purchase-preview / ds:consent-change / ds:onboarding-complete 이벤트로 제품 로직을 연결합니다.\n// 이 예제는 결제·로그인·네트워크 요청을 수행하지 않습니다.",
  };
  // 컴포넌트 문서 항목 구성
  function doc(description, className, markup, variant, guide, related, extra = {}) {
    return {
      ...runtime,
      description,
      className,
      tokens: [
        "--ds-color-action",
        "--ds-on-action",
        "--ds-ui-text",
        "--ds-ui-muted",
        "--ds-ui-surface",
        "--ds-component-radius",
        "--ds-control-radius",
      ],
      markup,
      variant,
      states:
        '<p class="ds-help">위 예제에서 키보드와 터치로 동작을 확인하세요. 비활성 버튼은 실행되지 않으며 결과는 가까운 상태 영역에 표시됩니다.</p>',
      stateGuide: guide,
      anatomy: [
        "Container: 읽기 순서와 제목",
        "Content: 상태와 정보를 전달하는 본문",
        "Controls: 이름이 있는 링크·버튼·입력",
        "Status: 동작 결과를 전달하는 영역",
      ],
      a11y: "문서 순서대로 키보드로 접근합니다. 아이콘 버튼은 접근 가능한 이름을 제공하고 선택 상태는 aria-pressed로 전달합니다. 레이어는 Escape로 닫고 원래 버튼으로 복귀합니다.",
      do: "실제 콘텐츠와 다음 행동을 명확히 연결하고 작은 화면에서 줄바꿈을 허용하세요.",
      dont: "색상만으로 상태를 전달하거나 데모 동작을 실제 결제·계정 작업처럼 표현하지 마세요.",
      related,
      css: `.${className.split(" ")[0]} {
  color: var(--ds-ui-text);
}
/* 반응형 스타일은 components.css에 있고 브랜드와 모드 토큰은 theme.css에서 정의합니다. */`,
      ...extra,
    };
  }
  return {
    hero: doc(
      "핵심 메시지와 하나의 주 행동을 명확하게 전달하는 첫 화면 블록입니다.",
      "ds-client-hero",
      `<section class="ds-client-hero"><div><span class="ds-shop-eyebrow">THOUGHTFUL EVERYDAY</span><h3>가벼운 일상,<br>오래 가는 취향.</h3><p>매일 손이 가는 물건을 만나보세요.<br>좋은 기본으로 채우는 나만의 하루.</p><div class="ds-cluster">${link("컬렉션 둘러보기", "#component-product-card")}${link("브랜드 이야기", "#component-carousel", "ds-button--outline ds-button--neutral")}</div></div>${art()}</section>`,
      `<section class="ds-client-hero ds-client-hero--compact"><div><span class="ds-shop-eyebrow">NEW COLLECTION</span><h3>일상의 새로운 시작</h3><p>한 가지 메시지와 주 행동에 집중하세요.</p>${link("상품 보기", "#component-product-card")}</div></section>`,
      "정적 블록입니다. 이미지의 의미는 본문으로 전달하며 장식 이미지는 접근성 트리에서 제외합니다. 좁은 화면에서는 한 열로 바뀝니다.",
      ["product-card", "carousel", "gnb"],
      { script: null, runtime: null, dependencies: [] },
    ),
    carousel: doc(
      "추천 콘텐츠를 한 장씩 탐색합니다. 자동 재생은 사용자가 직접 시작합니다.",
      "ds-client-carousel",
      carousel(),
      carousel(true),
      "이전·다음·번호 버튼으로 이동합니다. 자동 넘김은 6초 간격이며 호버·내부 포커스·탭 비활성화 시 중지합니다. 모션 줄이기 설정에서는 자동 넘김을 제공하지 않습니다.",
      ["hero", "product-card", "button"],
    ),
    "product-card": doc(
      "상품 정보·가격·관심상품·장바구니 행동을 하나의 카드로 묶습니다.",
      "ds-shop-card",
      `<div class="ds-shop-demo" data-client-shop>${product()}<p class="ds-help" data-client-shop-status role="status"></p></div>`,
      `<div class="ds-shop-demo" data-client-shop>${product(true)}<p class="ds-help" data-client-shop-status role="status"></p></div>`,
      "관심상품은 토글 버튼, 상품명은 상세 링크입니다. 품절 시 담기 버튼을 비활성화합니다. 담기는 로컬 개수만 갱신하며 서버 장바구니와 연동하지 않습니다.",
      ["cart", "quantity", "review"],
    ),
    quantity: doc(
      "최소·최대 수량을 제한하면서 직접 입력과 증감을 함께 제공합니다.",
      "ds-quantity",
      `<div data-client-cart data-price="32000"><div class="ds-field"><span>구매 수량 · 최대 5개</span>${quantity()}</div><p>상품 금액 <strong data-client-total>₩32,000</strong></p></div>`,
      `<div data-client-cart data-price="32000">${quantity(1, 1)}<p class="ds-help">구매 가능 수량 1개</p></div>`,
      "정수 1~최대값을 허용합니다. 범위를 벗어나거나 소수를 입력하면 변경 완료 시 보정합니다. 경계에서는 증감 버튼을 비활성화합니다.",
      ["cart", "input"],
    ),
    cart: doc(
      "수량·배송비·최종 금액을 확인하고 다음 단계로 이동합니다.",
      "ds-purchase-demo",
      purchase(),
      '<div class="ds-empty"><h3>장바구니가 비어 있어요.</h3><p>마음에 드는 상품을 찾아보세요.</p>' +
        link("상품 둘러보기", "#component-product-card") +
        "</div>",
      "수량 변경 시 모든 금액과 주문 요약을 동기화합니다. 금액 예제는 배송비 무료, 할인 없음 기준입니다. 실제 세금·재고·주문 검증은 제품 서버에서 연결하세요.",
      ["product-card", "quantity"],
    ),
    "user-menu": doc(
      "개인 메뉴를 명시적인 계정 버튼에서 엽니다.",
      "ds-account-trigger",
      userMenu(),
      '<div class="ds-cluster">' +
        link("로그인", "#component-auth", "ds-button--outline") +
        "</div>",
      "로그인 상태 예제와 비로그인 링크를 구분합니다. 메뉴는 위·아래·Home·End로 이동하며 선택은 예제 이벤트만 발생시킵니다. 실제 로그아웃을 수행하지 않습니다.",
      ["dropdown", "avatar", "gnb"],
    ),
    "search-overlay": doc(
      "현재 화면 위에서 상품을 검색하고 가까운 결과로 이동합니다.",
      "ds-search-layer",
      search(),
      '<p class="ds-help">예제 검색어: 가방 · 노트 · 머그. “없는상품”으로 검색하면 빈 결과를 확인할 수 있습니다.</p>',
      "제출 시 로컬 상품을 검색합니다. 최근 검색은 현재 프리뷰 메모리에 최대 5개 유지하고 사용자가 지울 수 있습니다. 결과 없음·검색어 없음 상태도 제공합니다.",
      ["input", "modal", "empty"],
    ),
    review: doc(
      "평가 요약과 구매 경험을 제공하고 도움이 된 리뷰를 표시합니다.",
      "ds-review-block",
      reviews(),
      reviews(true),
      "최신순·도움순으로 정렬합니다. 도움 버튼은 한 번 누르면 +1, 다시 누르면 취소합니다. 평점·인증·날짜는 예제 데이터이며 실제 후기 서버에 기록하지 않습니다.",
      ["product-card", "avatar", "empty"],
    ),
    coachmark: doc(
      "사용자가 원할 때 시작하고 언제든 닫을 수 있는 짧은 온보딩입니다.",
      "ds-client-tour",
      tour(),
      '<p class="ds-help">첫 방문에 자동으로 열지 않습니다. 다시 시작하면 첫 단계부터 보여줍니다.</p>',
      "3단계를 이전·다음으로 탐색하고 마지막에 완료합니다. 진행 상황을 알리며 Escape·X로 중단할 수 있습니다. 완료 후 시작 버튼으로 복귀합니다.",
      ["stepper", "modal", "hero"],
    ),
    stepper: doc(
      "기본 정보와 선택 설정을 단계별로 입력합니다.",
      "ds-client-steps",
      wizard(),
      '<p class="ds-help">닉네임은 필수, 소식 수신은 선택입니다. 이전으로 돌아가도 입력을 보존합니다.</p>',
      '필수값 검증을 통과해야 다음으로 이동합니다. 숨긴 단계의 입력은 비활성화하여 검증과 Tab 순서에서 제외합니다. 현재 단계는 aria-current="step"으로 표시합니다.',
      ["form-layout", "coachmark", "result"],
    ),
    "mobile-filter": doc(
      "작은 화면에서 필터와 정렬을 한 시트 안에 모읍니다.",
      "ds-client-filter",
      filter(),
      '<p class="ds-help">가방만 선택하거나 낮은 가격순으로 정렬해 실제 결과 변화를 확인하세요.</p>',
      "선택 중에는 결과를 바꾸지 않고 적용 시 반영합니다. 초기화는 시트 안의 선택을 기본값으로 돌리며, 닫기·Escape는 마지막 적용 결과를 유지합니다.",
      ["bottom-sheet", "selection", "select"],
    ),
    gnb: doc(
      "상단 탐색과 푸터, 모바일 탐색의 기본 구조입니다.",
      "ds-client-nav",
      `<div class="ds-client-site"><header class="ds-client-nav"><a class="ds-client-logo" href="#component-hero">DAILY</a><nav aria-label="주 메뉴"><a href="#component-product-card">컬렉션</a><a href="#component-review">리뷰</a><a href="#component-cart">장바구니</a></nav></header><div class="ds-client-site__body"><h3>당신의 일상을 위한 선택</h3><p class="ds-shop-muted">상단 메뉴와 하단 정보 영역의 간격을 확인하세요.</p></div><footer class="ds-client-footer"><strong>DAILY</strong><nav aria-label="하단 메뉴"><a href="#component-faq">고객센터</a><a href="#component-cookie">개인정보·쿠키 설정</a></nav><small>© DAILY. 예제 브랜드.</small></footer></div>`,
      `<nav class="ds-mobile-nav" aria-label="모바일 주 메뉴"><a href="#component-hero" aria-current="page">홈</a><a href="#component-product-card">탐색</a><a href="#component-cart">장바구니</a><a href="#component-user-menu">내 정보</a></nav>`,
      "실제 링크를 사용하며 현재 페이지에만 aria-current를 표시합니다. 모바일 탐색은 프리뷰 내 배치이며 제품에 고정할 때는 본문 하단에 같은 높이의 여백을 확보하세요.",
      ["hero", "user-menu", "search-overlay"],
      { script: null, runtime: null, dependencies: [] },
    ),
    banner: doc(
      "짧은 소식과 다음 행동을 콘텐츠 흐름 안에서 알립니다.",
      "ds-client-banner",
      `<section class="ds-client-banner"><div><strong>새 컬렉션이 도착했어요.</strong><p>일상에 어울리는 새로운 색상을 만나보세요.</p></div>${link("컬렉션 보기", "#component-product-card", "ds-button--outline ds-button--neutral")}</section>`,
      `<section class="ds-client-banner"><div><strong>배송 일정 안내</strong><p>공휴일 주문은 다음 영업일부터 순차 발송됩니다.</p></div></section>`,
      "정적 안내에는 live 역할을 붙이지 않습니다. 브랜드 프로모션과 오류·경고 Alert를 구분하세요.",
      ["hero", "alert", "product-card"],
      { script: null, runtime: null, dependencies: [] },
    ),
    cookie: doc(
      "필수 기능과 선택 목적을 구분하고 사용자가 동의를 조절하게 합니다.",
      "ds-client-notice",
      notice(),
      '<p class="ds-help">필수만 허용·모두 허용·선택 저장을 같은 수준의 조작으로 제공합니다. 저장 후에도 선택 설정을 다시 열 수 있습니다.</p>',
      "동의 결과는 현재 예제에서만 유지합니다. 실제 제품은 동의 범위와 보관 정책에 맞게 서비스와 연결해야 합니다. 선택 쿠키는 기본 해제 상태입니다.",
      ["modal", "selection", "banner"],
    ),
    share: doc(
      "사용자 클릭으로 현재 링크를 공유하거나 복사합니다.",
      "ds-client-share",
      `<div class="ds-stack ds-client-share" data-client-share-host><div class="ds-cluster">${button("공유하기", "data-client-share", "ds-button--outline ds-button--neutral")}${button("링크 복사", "data-client-copy", "ds-button--outline ds-button--neutral")}</div><p class="ds-help" data-client-share-status role="status"></p></div>`,
      '<p class="ds-help">시스템 공유가 없으면 링크 복사를 시도합니다. 공유 취소는 실패 메시지로 표시하지 않습니다.</p>',
      "공유·복사는 클릭한 경우에만 수행합니다. 브라우저가 클립보드를 허용하지 않으면 수동 복사 안내를 제공합니다.",
      ["button", "toast", "product-card"],
    ),
    "back-to-top": {
      runtime: "client.js",
      description: "긴 콘텐츠의 시작점으로 포커스와 스크롤을 함께 이동합니다.",
      tokens: [
        "--ds-ui-border",
        "--ds-control-radius",
        "--ds-ui-surface",
        "--ds-color-focus",
        "--ds-color-action",
        "--ds-on-action",
        "--ds-component-elevation",
      ],
      markup: `<div class="ds-client-scroll-frame" data-client-scroll-frame>
  <section class="ds-client-scroll" data-client-scroll>
    <h3 tabindex="-1" data-client-scroll-top>컬렉션 둘러보기</h3>
${Array.from({ length: 5 }, (_, index) => `    <p class="ds-scroll-row">컬렉션 ${index + 1} · 일상의 작은 발견</p>`).join("\n")}
  </section>
  <button type="button" class="ds-button ds-client-top" data-client-top aria-label="맨 위로">
    ${icon('<path d="M12 20V4m-7 7 7-7 7 7"/>')}
  </button>
  <p class="ds-visually-hidden" role="status" data-client-top-status></p>
</div>`,
      css: `.ds-client-scroll-frame {
  position: relative;
}

.ds-client-scroll {
  max-height: 20rem;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 20px;
  border: 1px solid var(--ds-ui-border);
  border-radius: var(--ds-control-radius);
  background: var(--ds-ui-surface);
}

.ds-scroll-row {
  padding: 32px 0;
  border-bottom: 1px solid var(--ds-ui-border);
}

.ds-client-scroll-frame > .ds-client-scroll {
  padding-inline-end: 84px;
}

.ds-button.ds-client-top {
  position: absolute;
  right: 20px;
  bottom: 20px;
  width: 52px;
  height: 52px;
  padding: 0;
  border-radius: 50%;
  box-shadow: var(--ds-component-elevation);
}`,
      script: `const frame = document.querySelector('[data-client-scroll-frame]');
const container = frame.querySelector('[data-client-scroll]');
const start = container.querySelector('[data-client-scroll-top]');
const button = frame.querySelector('[data-client-top]');
const status = frame.querySelector('[data-client-top-status]');

button.addEventListener('click', () => {
  if (button.disabled || button.getAttribute('aria-disabled') === 'true') return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  start.focus({ preventScroll: true });
  container.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
  status.textContent = '콘텐츠 시작점으로 이동했습니다.';
});`,
    },
    fab: {
      description: "현재 화면의 대표·보조 행동을 아이콘과 명확한 이름으로 제공합니다.",
      tokens: [
        "--ds-color-action",
        "--ds-on-action",
        "--ds-ui-text",
        "--ds-ui-muted",
        "--ds-ui-surface",
        "--ds-component-radius",
        "--ds-control-radius",
      ],
      markup: `<div class="ds-fab-demo">
  <a class="ds-button ds-client-fab" href="#component-search-overlay" aria-label="상품 검색">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.7" stroke-linecap="round"
        stroke-linejoin="round" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="7"/>
      <path d="m15 15 6 6"/>
    </svg>
  </a>
  <p class="ds-help" role="status"></p>
</div>`,
      css: `.ds-fab-demo {
  position: relative;
  min-height: 180px;
  padding: 20px 20px 80px;
  border: 1px solid var(--ds-ui-border);
  border-radius: var(--ds-component-radius);
}

.ds-button.ds-client-fab {
  position: absolute;
  right: 20px;
  bottom: 20px;
  width: 52px;
  height: 52px;
  padding: 0;
  border-radius: 50%;
  box-shadow: var(--ds-component-elevation);
}`,
    },
    result: doc(
      "여러 단계 작업이 끝난 뒤 결과와 다음 행동을 제공합니다.",
      "ds-client-result",
      `<section class="ds-client-result"><span class="ds-toast__icon ds-toast--success" aria-hidden="true">${icon('<path d="m5 12 4 4L19 6"/>')}</span><h3>설정이 완료되었어요.</h3><p>이제 나에게 맞는 컬렉션을 둘러보세요.</p>${link("컬렉션 보기", "#component-product-card")}</section>`,
      `<section class="ds-client-result"><h3>요청을 처리하지 못했어요.</h3><p>잠시 후 다시 시도하거나 고객센터에 문의해 주세요.</p>${link("처음으로 돌아가기", "#component-hero", "ds-button--outline ds-button--neutral")}</section>`,
      "이동 후 처음 보이는 결과 페이지는 제목으로 맥락을 전달합니다. 실제 주문 번호나 결제 성공 여부는 서버 확인값으로만 표시하세요.",
      ["stepper", "empty", "alert"],
      { script: null, runtime: null, dependencies: [] },
    ),
  };
})();

export default DS_CLIENT_DOCS;
