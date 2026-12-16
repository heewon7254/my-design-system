/* 브라우저 기본 대화상자와 팝오버를 사용하는 탐색 동작입니다. */
// 레이어와 탐색 이벤트 연결
(() => {
  const bound = new WeakSet();
  const openers = new WeakMap();
  const pagers = new WeakMap();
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
  // 이전 조작 요소로 초점 복귀
  const restore = (node) => {
    if (node?.isConnected && !node.disabled) node.focus();
  };
  // 메뉴에서 이동 가능한 항목 조회
  const items = (menu) => [...menu.querySelectorAll('[role="menuitem"]:not(:disabled)')];
  // 팝오버 위치 계산
  function position(pop, anchor, point) {
    const rect = anchor.getBoundingClientRect();
    const gap = 6;
    const edge = 12;
    const width = pop.offsetWidth;
    const height = pop.offsetHeight;
    let left = point?.x ?? rect.left;
    let top = point?.y ?? rect.bottom + gap;
    if (top + height > innerHeight - edge) top = (point?.y ?? rect.top) - height - gap;
    pop.style.left = `${Math.max(edge, Math.min(left, innerWidth - width - edge))}px`;
    pop.style.top = `${Math.max(edge, Math.min(top, innerHeight - height - edge))}px`;
  }
  // 팝오버 닫기
  function hide(pop, focus = false) {
    if (pop?.matches(":popover-open")) pop.hidePopover();
    if (focus) restore(openers.get(pop));
  }
  // 팝오버 열기
  function show(pop, anchor, last = false, point) {
    if (!pop) return;
    openers.set(pop, anchor);
    pop.showPopover();
    position(pop, anchor, point);
    if (pop.matches("[data-ui-menu]")) (last ? items(pop).at(-1) : items(pop)[0])?.focus();
  }
  // 탭과 패널 전환
  function activateTab(host, tab) {
    host.querySelectorAll('[role="tab"]').forEach((t) => {
      const selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !selected;
    });
    emit(host, "ds:tab-change", { id: tab.id, panel: tab.getAttribute("aria-controls") });
  }
  // 페이지 번호와 목록 갱신
  function drawPager(host, state, focusPage) {
    const size = Number(host.querySelector("[data-ui-page-size]").value);
    const total = state.items.length;
    const pages = Math.max(1, Math.ceil(total / size));
    state.page = Math.max(1, Math.min(state.page, pages));
    const start = (state.page - 1) * size;
    const output = host.querySelector("[data-ui-page-output]");
    output.replaceChildren();
    state.items.slice(start, start + size).forEach((value) => {
      const li = document.createElement("li");
      li.textContent = String(value);
      output.append(li);
    });
    if (!total) {
      const li = document.createElement("li");
      li.textContent = "표시할 항목이 없습니다.";
      output.append(li);
    }
    host.querySelector("[data-ui-page-status]").textContent = total
      ? `전체 ${total}개 · ${start + 1}–${Math.min(start + size, total)}`
      : "전체 0개";
    const buttons = host.querySelector("[data-ui-page-buttons]");
    buttons.replaceChildren();
    // 항목 추가
    const add = (label, page, disabled, current = false) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ds-button ds-button--outline ds-button--neutral ds-page-button";
      button.textContent = label;
      button.dataset.uiPage = page;
      button.disabled = disabled;
      if (current) button.setAttribute("aria-current", "page");
      if (/^\d+$/.test(label)) button.setAttribute("aria-label", `${label} 페이지`);
      buttons.append(button);
    };
    add("이전", state.page - 1, state.page === 1 || !total);
    // 페이지가 많으면 처음과 마지막, 현재 페이지 주변을 표시합니다.
    const visible = Array.from({ length: pages }, (_, i) => i + 1).filter(
      (n) => n === 1 || n === pages || Math.abs(n - state.page) <= 1,
    );
    visible.forEach((n, i) => {
      if (i && n - visible[i - 1] > 1) {
        const gap = document.createElement("span");
        gap.textContent = "…";
        gap.setAttribute("aria-hidden", "true");
        buttons.append(gap);
      }
      add(String(n), n, !total, n === state.page);
    });
    add("다음", state.page + 1, state.page === pages || !total);
    if (focusPage !== undefined)
      restore(
        [...buttons.querySelectorAll("button")].find(
          (b) => Number(b.dataset.uiPage) === focusPage && !b.disabled,
        ) || buttons.querySelector("[aria-current]"),
      );
    emit(host, "ds:page-change", { page: state.page, pageSize: size, total });
  }
  // 컴포넌트 동작 초기화
  function init(root = document) {
    root.querySelectorAll("[data-ui-dialog]").forEach((dialog) =>
      once(dialog, (d) => {
        d.addEventListener("keydown", (e) => {
          if (e.key !== "Tab") return;
          const list = [
            ...d.querySelectorAll("button,input,select,textarea,a[href],[tabindex]"),
          ].filter((n) => !n.disabled && n.tabIndex >= 0 && n.getClientRects().length);
          if (!list.length) {
            e.preventDefault();
            d.focus();
            return;
          }
          if (e.shiftKey && document.activeElement === list[0]) {
            e.preventDefault();
            list.at(-1).focus();
          }
          if (!e.shiftKey && document.activeElement === list.at(-1)) {
            e.preventDefault();
            list[0].focus();
          }
        });
        d.addEventListener("close", () => {
          const result = d.closest("[data-ui-demo]")?.querySelector("[data-ui-result]");
          if (result)
            result.textContent =
              d.returnValue === "confirm" ? "예제의 변경사항을 적용했습니다." : "";
          restore(openers.get(d));
          emit(d, "ds:layer-close", { value: d.returnValue });
        });
        d.addEventListener("ds:form-valid", (e) => {
          if (e.target.matches("[data-ui-layer-form]")) d.close("confirm");
        });
        let outside = false;
        // 레이어 바깥 클릭 판별
        const isOutside = (e) => {
          const r = d.getBoundingClientRect();
          return (
            e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
          );
        };
        d.addEventListener("pointerdown", (e) => {
          outside = e.target === d && isOutside(e);
        });
        d.addEventListener("click", (e) => {
          if (d.hasAttribute("data-ui-light-dismiss") && outside && e.target === d && isOutside(e))
            d.close("dismiss");
          outside = false;
        });
      }),
    );
    root.querySelectorAll("[data-ui-menu],.ds-content-popover[popover]").forEach((pop) =>
      once(pop, (p) => {
        p.addEventListener("toggle", () =>
          document
            .querySelectorAll("[data-ui-menu-trigger],[data-ui-popover-trigger]")
            .forEach((t) => {
              if ((t.dataset.uiMenuTrigger || t.dataset.uiPopoverTrigger) === p.id)
                t.setAttribute("aria-expanded", String(p.matches(":popover-open")));
            }),
        );
        p.addEventListener("keydown", (e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            hide(p, true);
            return;
          }
          if (e.key === "Tab") {
            setTimeout(() => hide(p), 0);
            return;
          }
          if (!p.matches("[data-ui-menu]")) return;
          const list = items(p);
          const current = list.indexOf(document.activeElement);
          let next;
          if (e.key === "ArrowDown") next = (current + 1) % list.length;
          if (e.key === "ArrowUp") next = (current - 1 + list.length) % list.length;
          if (e.key === "Home") next = 0;
          if (e.key === "End") next = list.length - 1;
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && e.key !== " ") {
            const ordered = [...list.slice(current + 1), ...list.slice(0, current + 1)];
            const match = ordered.find((t) =>
              t.textContent.trim().toLocaleLowerCase().startsWith(e.key.toLocaleLowerCase()),
            );
            if (match) next = list.indexOf(match);
          }
          if (next !== undefined) {
            e.preventDefault();
            list[next]?.focus();
          }
        });
      }),
    );
    root.querySelectorAll("[data-ui-tabs]").forEach((host) =>
      once(host, (h) => {
        h.addEventListener("click", (e) => {
          const tab = e.target.closest('[role="tab"]');
          if (tab && !tab.disabled) activateTab(h, tab);
        });
        h.addEventListener("keydown", (e) => {
          const tab = e.target.closest('[role="tab"]');
          if (!tab) return;
          const list = [...h.querySelectorAll('[role="tab"]:not(:disabled)')];
          const index = list.indexOf(tab);
          const vertical =
            tab.closest('[role="tablist"]').getAttribute("aria-orientation") === "vertical";
          const rtl = getComputedStyle(h).direction === "rtl";
          let next;
          if (e.key === (vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"))
            next = (index + 1) % list.length;
          if (e.key === (vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"))
            next = (index - 1 + list.length) % list.length;
          if (e.key === "Home") next = 0;
          if (e.key === "End") next = list.length - 1;
          if (next !== undefined) {
            e.preventDefault();
            list.forEach((t) => (t.tabIndex = -1));
            list[next].tabIndex = 0;
            list[next].focus();
            if (h.dataset.uiActivation !== "manual") activateTab(h, list[next]);
          }
        });
      }),
    );
    root.querySelectorAll('[data-ui-accordion="single"] details').forEach((detail) =>
      once(detail, (d) =>
        d.addEventListener("toggle", () => {
          if (d.open)
            [...d.parentElement.children].forEach((other) => {
              if (other !== d && other.tagName === "DETAILS") other.open = false;
            });
        }),
      ),
    );
    root.querySelectorAll("[data-ui-pager]").forEach((host) =>
      once(host, (h) => {
        const state = {
          page: 1,
          items: JSON.parse(h.querySelector("[data-ui-page-items]").textContent),
        };
        pagers.set(h, state);
        h.addEventListener("click", (e) => {
          const button = e.target.closest("[data-ui-page]");
          if (button && !button.disabled) {
            state.page = Number(button.dataset.uiPage);
            drawPager(h, state, state.page);
          }
        });
        h.querySelector("[data-ui-page-size]").addEventListener("change", () => {
          state.page = 1;
          drawPager(h, state);
        });
        drawPager(h, state);
      }),
    );
  }
  document.addEventListener("click", (e) => {
    const close = e.target.closest("[data-ui-layer-close]");
    if (close) {
      close.closest("dialog")?.close("cancel");
      return;
    }
    const opener = e.target.closest("[data-ui-layer-open]");
    if (opener) {
      const dialog = document.getElementById(opener.dataset.uiLayerOpen);
      if (dialog && !document.querySelector("dialog:modal")) {
        openers.set(dialog, opener);
        dialog.returnValue = "";
        dialog.showModal();
      }
      return;
    }
    const trigger = e.target.closest("[data-ui-menu-trigger],[data-ui-popover-trigger]");
    if (trigger) {
      const pop = document.getElementById(
        trigger.dataset.uiMenuTrigger || trigger.dataset.uiPopoverTrigger,
      );
      if (pop?.matches(":popover-open")) hide(pop);
      else show(pop, trigger);
      return;
    }
    const action = e.target.closest("[data-ui-menu-action]");
    if (action) {
      const pop = action.closest("[data-ui-menu]");
      const result = pop.closest("[data-ui-demo]")?.querySelector("[data-ui-result]");
      if (result) result.textContent = `${action.textContent.trim()} 작업을 선택했습니다.`;
      emit(pop, "ds:menu-select", { action: action.dataset.uiMenuAction });
      hide(pop, true);
    }
  });
  document.addEventListener("keydown", (e) => {
    const trigger = e.target.closest("[data-ui-menu-trigger]");
    if (trigger && ["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      show(document.getElementById(trigger.dataset.uiMenuTrigger), trigger, e.key === "ArrowUp");
    }
    const zone = e.target.closest("[data-ui-context]");
    if (zone && (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10"))) {
      e.preventDefault();
      show(document.getElementById(zone.dataset.uiContext), zone);
    }
  });
  document.addEventListener("contextmenu", (e) => {
    const zone = e.target.closest("[data-ui-context]");
    if (zone) {
      e.preventDefault();
      show(document.getElementById(zone.dataset.uiContext), zone, false, {
        x: e.clientX,
        y: e.clientY,
      });
    }
  });
  window.addEventListener("hashchange", () => {
    document.querySelectorAll("[data-ui-dialog][open]").forEach((d) => d.close());
    document
      .querySelectorAll("[data-ui-menu]:popover-open,.ds-content-popover:popover-open")
      .forEach((p) => hide(p));
  });
  // 열린 팝오버 위치 갱신
  const reposition = () =>
    document
      .querySelectorAll("[data-ui-menu]:popover-open,.ds-content-popover:popover-open")
      .forEach((p) => {
        const anchor = openers.get(p);
        if (anchor?.isConnected) position(p, anchor);
        else hide(p);
      });
  window.addEventListener("resize", reposition);
  document.addEventListener("scroll", reposition, true);
  window.DSLayers = {
    init,
    // 페이지 이동 데이터 교체
    setItems(host, values) {
      const state = pagers.get(host);
      if (!state || !Array.isArray(values)) return;
      state.items = [...values];
      drawPager(host, state);
    },
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => init());
  else init();
})();
