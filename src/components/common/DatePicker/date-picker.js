import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { DayPicker } from "@daypicker/react";
import { ko } from "@daypicker/react/locale";
import { iconMarkup } from "../Icon/icons";

(() => {
  const pickers = new Set();
  // 날짜 문자열 해석
  const parse = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(0);
    date.setHours(0, 0, 0, 0);
    date.setFullYear(year, month - 1, day);
    return year >= 1 &&
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
      ? date
      : undefined;
  };
  // 로컬 날짜를 ISO 형식으로 변환
  const localISO = (date) =>
    `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  function pruneDetached() {
    for (const state of pickers) {
      if (state.input.isConnected) continue;
      state.destroy();
      pickers.delete(state);
    }
  }

  let sequence = 0;
  function init(root = document) {
    pruneDetached();
    root.querySelectorAll("[data-af-datepicker]").forEach((input) => {
      if (input._dsDatePicker) return;
      const wrapper = input.closest(".ds-date-input") || document.createElement("div");
      if (!wrapper.contains(input)) {
        wrapper.className = "ds-date-input";
        input.replaceWith(wrapper);
        wrapper.append(input);
      }
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "ds-date-input__trigger";
      trigger.setAttribute("aria-label", "달력 열기");
      trigger.innerHTML = iconMarkup("month", "md");
      const calendar = document.createElement("div");
      calendar.className = "ds-af-datepicker-calendar";
      calendar.id = (input.id || "ds-date-" + ++sequence) + "-picker";
      calendar.setAttribute("popover", "manual");
      calendar.setAttribute("role", "dialog");
      calendar.setAttribute("aria-label", "날짜 선택");
      const mount = document.createElement("div");
      const footer = document.createElement("div");
      footer.className = "ds-datepicker-footer";
      calendar.append(mount, footer);
      wrapper.append(trigger, calendar);
      input.placeholder ||= "YYYY-MM-DD";
      input.autocomplete = "off";
      for (const control of [input, trigger]) {
        control.setAttribute("aria-haspopup", "dialog");
        control.setAttribute("aria-controls", calendar.id);
        control.setAttribute("aria-expanded", "false");
      }
      const controller = new AbortController();
      const { signal } = controller;
      let view;
      const isOpen = () => calendar.matches(":popover-open");
      // 날짜 형식과 선택 범위 검증
      const validate = () => {
        const value = input.value;
        const message = !value
          ? ""
          : !parse(value)
            ? "YYYY-MM-DD 형식의 올바른 날짜를 입력하세요."
            : input.min && value < input.min
              ? `${input.min} 이후 날짜를 선택하세요.`
              : input.max && value > input.max
                ? `${input.max} 이전 날짜를 선택하세요.`
                : "";
        input.setCustomValidity(message);
        return !message;
      };
      // 달력 팝오버 위치 계산
      function place() {
        if (!calendar?.matches(":popover-open")) return;
        const r = wrapper.getBoundingClientRect();
        const edge = 12;
        const gap = 8;
        const width = calendar.offsetWidth;
        calendar.style.maxHeight = `${Math.max(120, innerHeight - 24)}px`;
        const height = calendar.offsetHeight;
        const below = innerHeight - r.bottom - gap;
        const above = r.top - gap;
        const top = below >= height || below >= above ? r.bottom + gap : r.top - height - gap;
        calendar.style.left = `${Math.max(edge, Math.min(r.left, innerWidth - width - edge))}px`;
        calendar.style.top = `${Math.max(edge, Math.min(top, innerHeight - height - edge))}px`;
      }

      function close(restore = false) {
        if (!isOpen()) return;
        calendar.hidePopover();
        input.setAttribute("aria-expanded", "false");
        trigger.setAttribute("aria-expanded", "false");
        if (restore) input.focus({ preventScroll: true });
      }

      function commit(date) {
        const value = date ? localISO(date) : "";
        // React의 onChange와 독립 HTML의 폼 이벤트가 같은 값을 읽도록 한다.
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, value);
        close(true);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
        input.dispatchEvent(new CustomEvent("ds:date-change", { bubbles: true, detail: { value } }));
      }

      function renderMonth() {
        const min = parse(input.min);
        const max = parse(input.max);
        const selected = parse(input.value);
        let month = selected || new Date();
        if (min && month < min) month = min;
        if (max && month > max) month = max;
        const disabled = [];
        if (min) disabled.push({ before: min });
        if (max) disabled.push({ after: max });
        view ||= createRoot(mount);
        flushSync(() => view.render(createElement(DayPicker, {
          key: ++sequence,
          locale: ko,
          mode: "single",
          required: true,
          selected,
          defaultMonth: month,
          captionLayout: "dropdown",
          startMonth: min && max && min > max ? max : min || new Date(month.getFullYear() - 100, 0),
          endMonth: max || new Date(month.getFullYear() + 100, 11),
          disabled,
          onSelect: commit,
          onMonthChange: () => requestAnimationFrame(place),
        })));
        place();
      }

      function open(focusDay) {
        if (input.disabled || input.readOnly) return;
        for (const other of pickers) if (other.input !== input) other.close();
        if (!isOpen()) {
          calendar.showPopover();
          input.setAttribute("aria-expanded", "true");
          trigger.setAttribute("aria-expanded", "true");
        }
        renderMonth();
        if (focusDay) {
          const day = calendar.querySelector('.rdp-day_button[tabindex="0"]:enabled') ||
            calendar.querySelector(".rdp-day_button:enabled");
          day?.focus({ preventScroll: true });
        }
      }

      for (const [action, label] of [["clear", "지우기"], ["close", "닫기"]]) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ds-button ds-button--sm ds-button--outline ds-button--neutral";
        button.dataset.datepickerAction = action;
        button.textContent = label;
        button.onclick = () => action === "clear" ? commit() : close(true);
        footer.append(button);
      }
      input._dsDatePicker = {
        validate,
        refreshBounds() {
          validate();
          if (isOpen()) renderMonth();
        },
      };
      input.addEventListener("input", () => {
        validate();
        if (isOpen() && parse(input.value)) renderMonth();
      }, { signal });
      input.addEventListener("click", () => open(false), { signal });
      trigger.onclick = () => isOpen() ? close(true) : open(true);
      wrapper.addEventListener("keydown", (event) => {
        if (event.isComposing) return;
        if (event.key === "Escape" && isOpen()) {
          event.preventDefault();
          event.stopPropagation();
          close(true);
        } else if (event.target === input && event.key === "ArrowDown") {
          event.preventDefault();
          open(true);
        } else if (event.target === input && event.key === "Enter") {
          if (!validate()) event.preventDefault();
          close();
        }
      }, { signal });
      input.form?.addEventListener("reset", (event) => {
        setTimeout(() => {
          if (event.defaultPrevented || signal.aborted) return;
          close();
          validate();
        });
      }, { signal });
      function syncDisabled() {
        trigger.disabled = input.disabled || input.readOnly;
        if (trigger.disabled) close();
      }
      const observer = new MutationObserver(syncDisabled);
      observer.observe(input, { attributes: true, attributeFilter: ["disabled", "readonly"] });
      syncDisabled();
      validate();
      pickers.add({
        input, wrapper, close, place,
        destroy() {
          controller.abort();
          observer.disconnect();
          delete input._dsDatePicker;
          trigger.remove();
          calendar.remove();
          queueMicrotask(() => view?.unmount());
        },
      });
    });
  }
  function dismiss(event) {
    for (const picker of pickers) if (!picker.wrapper.contains(event.target)) picker.close();
  }
  function reposition() {
    for (const picker of pickers) picker.place();
  }
  document.addEventListener("pointerdown", dismiss, true);
  document.addEventListener("focusin", dismiss, true);
  window.addEventListener("resize", reposition);
  document.addEventListener("scroll", reposition, true);
  window.addEventListener("hashchange", () => {
    for (const picker of pickers) picker.close();
    pruneDetached();
  });
  window.DSDatePicker = { init, pruneDetached };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init());
  else init();
})();
