/* 사용자 화면의 상호작용을 처리하고 주문 관련 동작을 이벤트로 알립니다. */
// 사용자 화면 예제 이벤트 연결
(() => {
  const bound = new WeakSet();
  const carousels = new Set();
  // 요소 중복 초기화 방지
  const once = (node, fn) => {
    if (!bound.has(node)) {
      bound.add(node);
      fn(node);
    }
  };
  // 컴포넌트 이벤트 발행
  const emit = (node, name, detail) =>
    node.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
  // 금액 형식 변환
  const money = (value) =>
    new Intl.NumberFormat("ko-KR", {
      style: "currency",
      currency: "KRW",
      maximumFractionDigits: 0,
    }).format(value);
  const products = [
    { name: "데일리 토트 가방", category: "bag", price: 32000 },
    { name: "포켓 노트", category: "home", price: 8000 },
    { name: "데일리 머그", category: "home", price: 16000 },
  ];
  // 모션 줄이기 설정 확인
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 장바구니 금액 갱신
  function updateCart(host, count) {
    host
      .querySelectorAll("[data-client-total]")
      .forEach((n) => (n.textContent = money(Number(host.dataset.price) * count)));
    host.querySelectorAll("[data-client-order-count]").forEach((n) => (n.textContent = count));
    emit(host, "ds:cart-change", { quantity: count, total: Number(host.dataset.price) * count });
  }
  // 컴포넌트 동작 초기화
  function init(root = document) {
    for (const state of carousels)
      if (!state.host.isConnected) {
        state.stop();
        carousels.delete(state);
      }
    root.querySelectorAll("[data-client-quantity]").forEach((host) =>
      once(host, (h) => {
        const input = h.querySelector("input");
        const minus = h.querySelector('[data-quantity-step="-1"]');
        const plus = h.querySelector('[data-quantity-step="1"]');
        const max = Number(h.dataset.max) || 5;
        // 수량과 입력 범위 상태 갱신
        function sync(commit = false, announce = false) {
          let count = Number(input.value);
          if (!commit && (!input.value || !Number.isInteger(count) || count < 1 || count > max))
            return;
          count = Math.max(1, Math.min(max, Math.round(Number.isFinite(count) ? count : 1)));
          input.value = count;
          minus.disabled = count === 1;
          plus.disabled = count === max;
          const cart = h.closest("[data-client-cart]");
          if (cart) updateCart(cart, count);
          const status = h.nextElementSibling;
          if (announce && status?.matches("[data-quantity-status]"))
            status.textContent = `수량 ${count}개`;
        }
        h.addEventListener("click", (e) => {
          const button = e.target.closest("[data-quantity-step]");
          if (button && !button.disabled) {
            input.value = (Number(input.value) || 1) + Number(button.dataset.quantityStep);
            sync(true, true);
          }
        });
        input.addEventListener("input", () => sync());
        input.addEventListener("change", () => sync(true, true));
        sync(true);
      }),
    );
    root.querySelectorAll("[data-client-cart] dialog").forEach((d) =>
      once(d, (dialog) =>
        dialog.addEventListener("close", () =>
          emit(dialog.closest("[data-client-cart]"), "ds:purchase-preview", {
            quantity: Number(
              dialog.closest("[data-client-cart]").querySelector("[data-client-quantity] input")
                .value,
            ),
          }),
        ),
      ),
    );
    root.querySelectorAll("[data-client-carousel]").forEach((host) =>
      once(host, (h) => {
        const slides = [...h.querySelector("[data-client-slides]").children];
        const dots = [...h.querySelectorAll("[data-client-slide-to]")];
        const play = h.querySelector("[data-client-play]");
        let index = 0;
        let timer = null;
        const state = {
          host: h,
          // 캐러셀 자동 넘김 중지
          stop: () => {
            clearInterval(timer);
            timer = null;
            play.textContent = "자동 넘김 시작";
            play.setAttribute("aria-pressed", "false");
          },
        };
        carousels.add(state);
        // 캐러셀 슬라이드 전환
        function show(next, manual = true) {
          index = (next + slides.length) % slides.length;
          slides.forEach((slide, i) => (slide.hidden = i !== index));
          dots.forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === index)));
          h.querySelector("[data-client-slide-count]").textContent =
            `${index + 1} / ${slides.length}`;
          if (manual)
            h.querySelector("[data-client-slide-status]").textContent =
              `${index + 1} / ${slides.length} · ${slides[index].querySelector("h3").textContent}`;
        }
        h.addEventListener("click", (e) => {
          const step = e.target.closest("[data-client-slide-step]");
          const dot = e.target.closest("[data-client-slide-to]");
          if (step || dot) {
            state.stop();
            show(
              dot
                ? Number(dot.dataset.clientSlideTo)
                : index + Number(step.dataset.clientSlideStep),
            );
          }
          if (e.target.closest("[data-client-play]")) {
            if (timer) state.stop();
            else if (!reduce() && slides.length > 1) {
              play.textContent = "자동 넘김 중지";
              play.setAttribute("aria-pressed", "true");
              timer = setInterval(() => {
                if (!h.isConnected || h.closest("[hidden]") || document.hidden || reduce()) {
                  state.stop();
                  return;
                }
                show(index + 1, false);
              }, 6000);
            }
          }
        });
        h.addEventListener("mouseenter", state.stop);
        h.addEventListener("focusin", state.stop);
        h.querySelectorAll("[data-client-slide-step]").forEach(
          (b) => (b.disabled = slides.length < 2),
        );
        // 자동 넘김 허용 상태 갱신
        const updateMotion = () => {
          play.disabled = reduce() || slides.length < 2;
          if (play.disabled) state.stop();
        };
        // 공용 미디어 쿼리 리스너에서 연결된 예제의 모션 설정을 갱신합니다.
        state.motion = updateMotion;
        show(0, false);
        updateMotion();
      }),
    );
    root.querySelectorAll("[data-client-search-host]").forEach((host) =>
      once(host, (h) => {
        const form = h.querySelector("[data-client-search]");
        const input = form.elements.query;
        const result = h.querySelector("[data-client-search-results]");
        const recent = h.querySelector("[data-client-recent]");
        let terms = [];
        // 검색 결과 표시
        function render(query = "") {
          const term = query.trim();
          const found = products.filter((p) => p.name.includes(term));
          result.replaceChildren();
          found.forEach((p) => {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.className = "ds-search-result ds-link";
            a.href = "./index.html#component-product-card";
            a.textContent = `${p.name} · ${money(p.price)}`;
            li.append(a);
            result.append(li);
          });
          h.querySelector("[data-client-search-status]").textContent = term
            ? `“${term}” 검색 결과 ${found.length}개`
            : "추천 상품 3개";
          if (!found.length) {
            const li = document.createElement("li");
            li.className = "ds-search-result ds-shop-muted";
            li.textContent = "검색 결과가 없습니다. 다른 검색어를 입력해 주세요.";
            result.append(li);
          }
          if (term) {
            terms = [term, ...terms.filter((t) => t !== term)].slice(0, 5);
            drawRecent();
          }
        }
        // 최근 검색어 목록 갱신
        function drawRecent() {
          recent.replaceChildren();
          terms.forEach((term) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "ds-button ds-button--outline ds-button--sm ds-button--neutral";
            b.textContent = term;
            b.addEventListener("click", () => {
              input.value = term;
              render(term);
              input.focus();
            });
            recent.append(b);
          });
          h.querySelector("[data-client-clear-recent]").disabled = !terms.length;
        }
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          render(input.value);
        });
        h.querySelector("[data-client-clear-recent]").addEventListener("click", () => {
          terms = [];
          drawRecent();
          input.focus();
        });
        render();
        drawRecent();
      }),
    );
    root.querySelectorAll("[data-client-reviews]").forEach((host) =>
      once(host, (h) => {
        const list = h.querySelector("[data-client-review-list]");
        h.querySelector("[data-client-review-sort]").addEventListener("change", (e) => {
          const articles = [...list.querySelectorAll("[data-review-date]")];
          articles.sort((a, b) =>
            e.target.value === "helpful"
              ? Number(b.dataset.reviewVotes) - Number(a.dataset.reviewVotes)
              : b.dataset.reviewDate.localeCompare(a.dataset.reviewDate),
          );
          articles.forEach((a) => list.append(a));
          h.querySelector("[data-client-review-status]").textContent =
            e.target.value === "helpful"
              ? "도움이 많은 순으로 정렬했습니다."
              : "최신순으로 정렬했습니다.";
        });
      }),
    );
    root.querySelectorAll("[data-client-tour]").forEach((host) =>
      once(host, (h) => {
        const dialog = h.querySelector("dialog");
        const prev = h.querySelector("[data-client-tour-prev]");
        const next = h.querySelector("[data-client-tour-next]");
        let index = 0;
        const steps = [
          ["취향을 발견해 보세요.", "컬렉션에서 일상에 필요한 상품을 살펴보세요."],
          ["마음에 드는 상품을 모아보세요.", "관심상품 버튼으로 나만의 목록을 만들 수 있어요."],
          ["준비가 끝났어요.", "검색과 장바구니에서 원하는 상품을 찾아보세요."],
        ];
        // 둘러보기 단계 표시
        function show() {
          h.querySelector("[data-client-tour-count]").textContent = `시작 가이드 ${index + 1} / 3`;
          const body = h.querySelector("[data-client-tour-body]");
          body.replaceChildren();
          const title = document.createElement("h4");
          const text = document.createElement("p");
          title.textContent = steps[index][0];
          text.textContent = steps[index][1];
          body.append(title, text);
          prev.disabled = index === 0;
          next.textContent = index === 2 ? "완료" : "다음";
          h.querySelector("[data-client-tour-status]").textContent =
            `${index + 1} / 3 · ${steps[index][0]}`;
        }
        h.querySelector("[data-client-tour-start]").addEventListener("click", () => {
          index = 0;
          show();
        });
        prev.addEventListener("click", () => {
          index = Math.max(0, index - 1);
          show();
        });
        next.addEventListener("click", () => {
          if (index === 2) {
            dialog.close("complete");
            h.querySelector("[data-client-tour-result]").textContent = "둘러보기를 완료했습니다.";
            emit(h, "ds:onboarding-complete", { type: "tour" });
          } else {
            index++;
            show();
          }
        });
        show();
      }),
    );
    root.querySelectorAll("[data-client-wizard]").forEach((form) =>
      once(form, (f) => {
        const panels = [...f.querySelectorAll("[data-client-wizard-panel]")];
        const steps = [...f.querySelectorAll(".ds-client-steps li")];
        const next = f.querySelector("[data-client-wizard-next]");
        const prev = f.querySelector("[data-client-wizard-prev]");
        let index = 0;
        // 단계형 입력 패널 전환
        function show(focus = false) {
          panels.forEach((p, i) => {
            p.hidden = i !== index;
            p.querySelectorAll("input,select,textarea").forEach((n) => (n.disabled = i !== index));
          });
          steps.forEach((s, i) => {
            if (i === index) s.setAttribute("aria-current", "step");
            else s.removeAttribute("aria-current");
          });
          prev.hidden = index === 0;
          next.textContent = index === 2 ? "다시 시작" : "다음";
          f.querySelector("[data-client-wizard-status]").textContent = `${index + 1} / 3 단계`;
          if (focus) {
            const heading = panels[index].querySelector("h3");
            heading.tabIndex = -1;
            heading.focus();
          }
        }
        prev.addEventListener("click", () => {
          index = Math.max(0, index - 1);
          show(true);
        });
        f.addEventListener("ds:form-valid", () => {
          if (index === 2) {
            f.reset();
            index = 0;
          } else {
            index++;
            if (index === 2) {
              f.querySelector("[data-client-wizard-welcome]").textContent =
                `${f.elements.nickname.value.trim()}님, 환영합니다.`;
              emit(f, "ds:onboarding-complete", {
                type: "wizard",
                newsletter: f.elements.news.checked,
              });
            }
          }
          show(true);
        });
        show();
      }),
    );
    root.querySelectorAll("[data-client-filter]").forEach((host) =>
      once(host, (h) => {
        const form = h.querySelector("form");
        const dialog = h.querySelector("dialog");
        let applied = { category: "all", sort: "popular" };
        // 선택한 조건의 상품 목록 표시
        function draw() {
          const result = h.querySelector("[data-client-filter-results]");
          const found = products.filter(
            (p) => applied.category === "all" || p.category === applied.category,
          );
          if (applied.sort === "price") found.sort((a, b) => a.price - b.price);
          result.replaceChildren();
          found.forEach((p) => {
            const li = document.createElement("li");
            li.className = "ds-search-result";
            li.textContent = `${p.name} · ${money(p.price)}`;
            result.append(li);
          });
          h.querySelector("[data-client-filter-status]").textContent =
            `상품 ${found.length}개 · ${applied.sort === "price" ? "낮은 가격순" : "추천순"}`;
        }
        form.addEventListener("ds:form-valid", () => {
          applied = {
            category: form.querySelector("[type=radio]:checked").value,
            sort: form.elements.sort.value,
          };
          draw();
          dialog.close("apply");
        });
        dialog.addEventListener("close", () => {
          form
            .querySelectorAll("[type=radio]")
            .forEach((r) => (r.checked = r.value === applied.category));
          form.elements.sort.value = applied.sort;
        });
        draw();
      }),
    );
  }
  document.addEventListener("click", async (e) => {
    const favorite = e.target.closest("[data-client-favorite]");
    if (favorite) {
      const selected = favorite.getAttribute("aria-pressed") !== "true";
      favorite.setAttribute("aria-pressed", String(selected));
      const status = favorite
        .closest("[data-client-shop]")
        ?.querySelector("[data-client-shop-status]");
      if (status)
        status.textContent = selected ? "관심상품에 추가했습니다." : "관심상품에서 해제했습니다.";
    }
    const add = e.target.closest("[data-client-add]");
    if (add) {
      const host = add.closest("[data-client-shop]");
      const count = Number(host.dataset.count || 0) + 1;
      host.dataset.count = count;
      host.querySelector("[data-client-shop-status]").textContent =
        `장바구니에 담았습니다. 총 ${count}개`;
      emit(host, "ds:cart-change", { quantity: count, total: count * 32000 });
    }
    const helpful = e.target.closest("[data-client-review-helpful]");
    if (helpful) {
      const selected = helpful.getAttribute("aria-pressed") !== "true";
      const article = helpful.closest("[data-review-votes]");
      const count = Number(article.dataset.reviewVotes) + (selected ? 1 : -1);
      article.dataset.reviewVotes = count;
      helpful.setAttribute("aria-pressed", String(selected));
      helpful.querySelector("[data-review-count]").textContent = count;
      helpful
        .closest("[data-client-reviews]")
        .querySelector("[data-client-review-status]").textContent = selected
        ? "도움이 된 리뷰로 표시했습니다."
        : "도움 표시를 취소했습니다.";
    }
    const top = e.target.closest("[data-client-top]");
    if (top && !top.matches(':disabled, [aria-disabled="true"]')) {
      const frame = top.closest("[data-client-scroll-frame]");
      const host =
        frame?.querySelector("[data-client-scroll]") || top.closest("[data-client-scroll]");
      const heading = host.querySelector("[data-client-scroll-top]");
      heading.focus({ preventScroll: true });
      host.scrollTo({ top: 0, behavior: reduce() ? "instant" : "smooth" });
      const status = (frame || host).querySelector("[data-client-top-status]");
      if (status) status.textContent = "콘텐츠 시작점으로 이동했습니다.";
    }
    const consent = e.target.closest("[data-client-consent]");
    if (consent) {
      const host = consent.closest("[data-client-notice]");
      const check = host.querySelector("[data-client-consent-analytics]");
      if (consent.dataset.clientConsent !== "selected")
        check.checked = consent.dataset.clientConsent === "all";
      const analytics = check.checked;
      host.querySelector("[data-client-consent-status]").textContent = analytics
        ? "필수 기능과 사용 통계를 허용했습니다."
        : "필수 기능만 허용했습니다.";
      const dialog = host.querySelector("dialog");
      if (dialog.open) dialog.close("saved");
      emit(host, "ds:consent-change", { essential: true, analytics });
    }
    const share = e.target.closest("[data-client-share],[data-client-copy]");
    if (share) {
      const status = share
        .closest("[data-client-share-host]")
        .querySelector("[data-client-share-status]");
      const link = share.closest("tr")?.querySelector("a[data-share-link]");
      const url = link?.href || location.href;
      const title = link?.textContent.trim() || document.title;
      share.disabled = true;
      try {
        if (share.hasAttribute("data-client-share") && navigator.share) {
          await navigator.share({ title, url });
          status.textContent = "공유했습니다.";
        } else {
          await navigator.clipboard.writeText(url);
          status.textContent = link ? title + " 링크를 복사했습니다." : "링크를 복사했습니다.";
        }
      } catch (error) {
        status.textContent =
          error.name === "AbortError"
            ? "공유를 취소했습니다."
            : "주소를 직접 복사해 주세요. " + url;
      } finally {
        share.disabled = false;
        share.focus();
      }
    }
  });
  // 모든 캐러셀의 자동 넘김 중지
  const stopAll = () => {
    for (const state of carousels) {
      state.stop();
      if (!state.host.isConnected) carousels.delete(state);
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
  });
  window.addEventListener("hashchange", stopAll);
  window.addEventListener("pagehide", stopAll);
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => {
    for (const state of carousels) {
      if (!state.host.isConnected) {
        state.stop();
        carousels.delete(state);
      } else state.motion();
    }
  });
  window.DSClient = { init };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => init());
  else init();
})();
