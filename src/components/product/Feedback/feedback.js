/* 알림과 팝오버의 공통 동작을 브라우저에서 처리합니다. */
// 피드백 이벤트 연결
(() => {
  "use strict";
  const tips = new WeakMap();
  const activeTips = new Set();
  const progressTimers = new WeakMap();
  const icons = { success: "✓", warning: "!", danger: "×", info: "i" };
  const closeIcon =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  const iconPaths = {
    success: '<path d="m5 12 4 4L19 6"/>',
    warning: '<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v4m0 3h.01"/>',
    danger: '<path d="m7 7 10 10M17 7 7 17"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  };
  // 상태별 아이콘 생성
  function statusIcon(tone) {
    const icon = document.createElement("span");
    icon.className = "ds-toast__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">${iconPaths[tone] || iconPaths.info}</svg>`;
    return icon;
  }
  // 토스트 알림 표시
  function notify(source, { message, tone = "info", duration, actionLabel, onAction } = {}) {
    const scope = source.closest(".client-theme,.admin-theme") || document.body;
    let region = scope.querySelector("[data-ds-notifications]");
    if (!region) {
      region = document.createElement("div");
      region.className = "ds-toast-region";
      region.dataset.dsNotifications = "";
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-relevant", "additions");
      region.setAttribute("aria-label", "알림");
      scope.append(region);
    }
    tone = Object.hasOwn(icons, tone) ? tone : "info";
    const toast = document.createElement("div");
    toast.className = `ds-toast ds-toast--${tone}`;
    const icon = statusIcon(tone);
    const text = document.createElement("span");
    text.className = "ds-toast__message";
    text.textContent = message || "작업 결과를 확인하세요.";
    toast.append(icon, text);
    let timer = null;
    let started = 0;
    let closed = false;
    let remaining =
      actionLabel || tone === "danger"
        ? 0
        : duration === undefined
          ? 5000
          : Math.max(0, Number(duration) || 0);
    const persistent = remaining === 0;
    // 토스트를 닫고 초점 복원
    const close = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      const restore = toast.contains(document.activeElement);
      toast.remove();
      if (restore && source.isConnected) source.focus();
    };
    if (actionLabel) {
      const action = document.createElement("button");
      action.type = "button";
      action.className = "ds-button ds-button--text ds-button--sm";
      action.textContent = actionLabel;
      action.addEventListener("click", () => {
        onAction?.();
        close();
      });
      toast.append(action);
    }
    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.className = "ds-button ds-button--text ds-button--sm ds-toast__close";
    dismiss.setAttribute("aria-label", "알림 닫기");
    dismiss.innerHTML = closeIcon;
    dismiss.addEventListener("click", close);
    toast.append(dismiss);
    // 자동 닫기 타이머 일시정지
    const pause = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
        remaining = Math.max(0, remaining - (performance.now() - started));
      }
    };
    // 자동 닫기 타이머 재개
    const resume = () => {
      if (
        closed ||
        timer !== null ||
        persistent ||
        toast.matches(":hover") ||
        toast.contains(document.activeElement)
      )
        return;
      started = performance.now();
      timer = setTimeout(close, remaining);
    };
    toast.addEventListener("mouseenter", pause);
    toast.addEventListener("mouseleave", resume);
    toast.addEventListener("focusin", pause);
    toast.addEventListener("focusout", () => setTimeout(resume, 0));
    toast.dsClose = close;
    region.append(toast);
    while (region.children.length > 3) {
      const removable = [...region.children].find(
        (node) =>
          node !== toast && !node.contains(document.activeElement) && !node.matches(":hover"),
      );
      if (!removable) {
        close();
        break;
      }
      removable.dsClose();
    }
    resume();
    return { element: toast, close };
  }
  // 아바타 대체 표시 적용
  function fallback(image) {
    const avatar = image.closest("[data-ds-avatar]");
    if (!avatar) return;
    const replacement = avatar.querySelector("[data-ds-avatar-fallback]");
    if (replacement) {
      image.hidden = true;
      replacement.hidden = false;
    }
  }
  // 도움말 표시 상태 조회
  function stateFor(wrapper) {
    if (!tips.has(wrapper))
      tips.set(wrapper, { hover: false, focus: false, dismissed: false, timer: null });
    return tips.get(wrapper);
  }
  // 도움말 위치 계산
  function positionTip(wrapper) {
    const tip = wrapper.querySelector('[role="tooltip"]');
    const trigger = wrapper.querySelector("[aria-describedby]");
    if (!tip || !trigger) return;
    const anchor = trigger.getBoundingClientRect();
    const bounds = tip.getBoundingClientRect();
    const left = Math.max(
      12,
      Math.min(
        anchor.left + (anchor.width - bounds.width) / 2,
        window.innerWidth - bounds.width - 12,
      ),
    );
    const above = anchor.top - bounds.height - 10;
    const top =
      above >= 12 ? above : Math.min(anchor.bottom + 10, window.innerHeight - bounds.height - 12);
    tip.style.left = left + "px";
    tip.style.top = Math.max(12, top) + "px";
  }
  // 도움말 숨기기
  function hideTip(wrapper) {
    const state = stateFor(wrapper);
    clearTimeout(state.timer);
    const tip = wrapper.querySelector('[role="tooltip"]');
    if (typeof tip?.hidePopover === "function" && tip.matches(":popover-open")) tip.hidePopover();
    tip?.removeAttribute("data-ds-open");
    activeTips.delete(wrapper);
  }
  // 도움말 표시
  function showTip(wrapper) {
    const state = stateFor(wrapper);
    const tip = wrapper.querySelector('[role="tooltip"]');
    clearTimeout(state.timer);
    if (!tip || state.dismissed || (!state.hover && !state.focus)) return;
    if (typeof tip.showPopover === "function") {
      if (!tip.matches(":popover-open")) tip.showPopover();
    } else tip.dataset.dsOpen = "true";
    activeTips.add(wrapper);
    positionTip(wrapper);
  }
  // 도움말에서 포인터가 벗어날 때 처리
  function leaveTip(wrapper) {
    const state = stateFor(wrapper);
    clearTimeout(state.timer);
    if (!state.hover && !state.focus) {
      state.dismissed = false;
      state.timer = setTimeout(() => hideTip(wrapper), 150);
    }
  }
  // 컴포넌트 동작 초기화
  function init(container = document) {
    container.querySelectorAll("[data-ds-avatar] img").forEach((image) => {
      if (image.complete && !image.naturalWidth) fallback(image);
    });
    container.querySelectorAll("[data-ds-progress-demo]").forEach((box) => {
      const progress = box.querySelector("progress");
      const label = box.querySelector("[data-ds-progress-label]");
      if (progress && label)
        label.textContent = Math.round((progress.value / progress.max) * 100) + "%";
    });
    [...activeTips]
      .filter((wrapper) => !wrapper.isConnected)
      .forEach((wrapper) => {
        hideTip(wrapper);
      });
  }
  document.addEventListener(
    "error",
    (event) => {
      if (event.target.matches?.("[data-ds-avatar] img")) fallback(event.target);
    },
    true,
  );
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || button.matches(':disabled,[aria-disabled="true"]')) return;
    if (button.hasAttribute("data-ds-toast-trigger")) {
      const result = button
        .closest(".docs-preview-content,main")
        ?.querySelector("[data-ds-toast-action-result]");
      notify(button, {
        message: button.dataset.dsToastTrigger,
        tone: button.dataset.tone,
        duration: button.hasAttribute("data-duration")
          ? Number(button.dataset.duration)
          : undefined,
        actionLabel: button.dataset.action,
        // 토스트의 취소 동작 처리
        onAction: () => {
          if (result) result.textContent = "보관을 취소했습니다.";
        },
      });
    }
    if (button.hasAttribute("data-ds-alert-close")) {
      const alert = button.closest("[data-ds-inline-alert]");
      const result = alert.parentElement.querySelector("[data-ds-alert-result]");
      alert.hidden = true;
      if (result) {
        result.textContent = "안내를 닫았습니다.";
        result.tabIndex = -1;
        result.focus();
      }
    }
    if (button.hasAttribute("data-ds-empty-retry")) {
      const empty = button.closest(".ds-empty");
      empty.setAttribute("aria-busy", "true");
      window.DSForms?.setLoading(button, true);
      setTimeout(() => {
        empty.removeAttribute("aria-busy");
        window.DSForms?.setLoading(button, false);
        empty.querySelector("h3").textContent = "표시할 항목이 없습니다.";
        empty.querySelector("p").textContent =
          "조회가 완료되었습니다. 새 항목이 추가되면 이곳에 표시됩니다.";
        empty.querySelector(".ds-empty__icon").textContent = "∅";
        const result = empty.parentElement.querySelector("[data-ds-empty-result]");
        if (result) result.textContent = "조회가 완료되었습니다. 표시할 항목이 없습니다.";
      }, 800);
    }
    const box = button.closest("[data-ds-progress-demo]");
    if (box && button.matches("[data-ds-progress-start],[data-ds-progress-reset]")) {
      const progress = box.querySelector("progress");
      const output = box.querySelector("[data-ds-progress-label]");
      const result = box.querySelector("[data-ds-progress-result]");
      const start = box.querySelector("[data-ds-progress-start]");
      // 진행 예제 중지
      const stop = () => {
        clearInterval(progressTimers.get(box));
        progressTimers.delete(box);
        box.removeAttribute("aria-busy");
        window.DSForms?.setLoading(start, false);
      };
      if (button.hasAttribute("data-ds-progress-reset")) {
        stop();
        progress.value = 35;
        progress.textContent = "35%";
        output.textContent = "35%";
        result.textContent = "";
        return;
      }
      if (progressTimers.has(box)) return;
      progress.value = 0;
      output.textContent = "0%";
      result.textContent = "";
      box.setAttribute("aria-busy", "true");
      window.DSForms?.setLoading(start, true);
      const timer = setInterval(() => {
        if (!box.isConnected) {
          stop();
          return;
        }
        progress.value = Math.min(100, progress.value + 20);
        progress.textContent = progress.value + "%";
        output.textContent = progress.value + "%";
        if (progress.value >= 100) {
          stop();
          result.textContent = "준비가 완료되었습니다.";
        }
      }, 250);
      progressTimers.set(box, timer);
    }
  });
  document.addEventListener("focusin", (event) => {
    const wrapper = event.target.closest("[data-ds-tip]");
    if (!wrapper) return;
    stateFor(wrapper).focus = true;
    showTip(wrapper);
  });
  document.addEventListener("focusout", (event) => {
    const wrapper = event.target.closest("[data-ds-tip]");
    if (!wrapper || wrapper.contains(event.relatedTarget)) return;
    stateFor(wrapper).focus = false;
    leaveTip(wrapper);
  });
  document.addEventListener("pointerover", (event) => {
    const wrapper = event.target.closest("[data-ds-tip]");
    if (!wrapper) return;
    const state = stateFor(wrapper);
    state.hover = true;
    clearTimeout(state.timer);
    state.timer = setTimeout(() => showTip(wrapper), 150);
  });
  document.addEventListener("pointerout", (event) => {
    const wrapper = event.target.closest("[data-ds-tip]");
    if (!wrapper || wrapper.contains(event.relatedTarget)) return;
    stateFor(wrapper).hover = false;
    leaveTip(wrapper);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    for (const wrapper of [...activeTips]) {
      stateFor(wrapper).dismissed = true;
      hideTip(wrapper);
    }
  });
  // 열린 팝오버 위치 갱신
  const reposition = () => {
    for (const wrapper of activeTips) positionTip(wrapper);
  };
  window.addEventListener("resize", reposition);
  document.addEventListener("scroll", reposition, true);
  window.addEventListener("hashchange", () => {
    for (const wrapper of [...activeTips]) hideTip(wrapper);
  });
  window.DSFeedback = { init, notify, statusIcon, closeIcon };
  init();
})();
