/* Flatpickr 4.6.13에 ISO 날짜 검증, 브라우저 팝오버, 테마를 연결합니다. */
// 날짜 선택기 연결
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
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  // 분리된 날짜 선택기 정리
  function pruneDetached() {
    for (const state of pickers)
      if (!state.input.isConnected) {
        state.instance.destroy();
        pickers.delete(state);
      }
  }
  // 컴포넌트 동작 초기화
  function init(root = document) {
    pruneDetached();
    if (!window.flatpickr) return;
    root.querySelectorAll("[data-af-datepicker]").forEach((input) => {
      if (input._flatpickr) return;
      const host = input.closest(".ds-field") || input.parentElement;
      const wrapper = document.createElement("div");
      const trigger = document.createElement("button");
      wrapper.className = "ds-date-input";
      input.replaceWith(wrapper);
      wrapper.append(input, trigger);
      trigger.type = "button";
      trigger.className = "ds-date-input__trigger";
      trigger.setAttribute("aria-label", "달력 열기");
      trigger.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18m-12 5h.01M12 16h.01M15 16h.01"/></svg>';
      input.type = "text";
      input.placeholder = "YYYY-MM-DD";
      input.autocomplete = "off";
      input.inputMode = "numeric";
      input.setAttribute("aria-haspopup", "dialog");
      trigger.setAttribute("aria-haspopup", "dialog");
      let instance;
      let returnFocus = false;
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
      function place(fp) {
        const calendar = fp.calendarContainer;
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
      // 달력의 선택 및 비활성 상태 반영
      const reflect = (fp) => {
        fp.calendarContainer.querySelectorAll(".flatpickr-day").forEach((day) => {
          day.setAttribute("role", "button");
          day.setAttribute("aria-pressed", String(day.classList.contains("selected")));
          day.setAttribute("aria-disabled", String(day.classList.contains("flatpickr-disabled")));
        });
        validate();
      };
      instance = flatpickr(input, {
        locale: flatpickr.l10ns.ko,
        dateFormat: "Y-m-d",
        ariaDateFormat: "Y년 n월 j일",
        allowInput: true,
        disableMobile: true,
        animate: false,
        monthSelectorType: "dropdown",
        minDate: input.min || undefined,
        maxDate: input.max || undefined,
        appendTo: host,
        ignoredFocusElements: [trigger],
        parseDate: parse,
        position: place,
        clickOpens: false,
        defaultDate: input.value || undefined,
        // 달력 버튼과 키보드 동작 연결
        onReady: (_, __, fp) => {
          const calendar = fp.calendarContainer;
          calendar.classList.add("ds-af-datepicker-calendar");
          calendar.setAttribute("popover", "manual");
          calendar.id = `${input.id}-picker`;
          calendar.setAttribute("role", "dialog");
          calendar.setAttribute("aria-label", "날짜 선택");
          [input, trigger].forEach((control) => {
            control.setAttribute("aria-controls", calendar.id);
            control.setAttribute("aria-expanded", "false");
          });
          const footer = document.createElement("div");
          footer.className = "ds-datepicker-footer";
          for (const [label, action] of [
            ["지우기", "clear"],
            ["닫기", "close"],
          ]) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "ds-button ds-button--sm ds-button--outline ds-button--neutral";
            button.textContent = label;
            button.dataset.datepickerAction = action;
            button.addEventListener("click", () => {
              if (action === "clear") fp.clear();
              returnFocus = true;
              fp.close();
            });
            footer.append(button);
          }
          calendar.append(footer);
          for (const [control, delta, label] of [
            [fp.prevMonthNav, -1, "이전 달"],
            [fp.nextMonthNav, 1, "다음 달"],
          ]) {
            control.setAttribute("role", "button");
            control.tabIndex = 0;
            control.setAttribute("aria-label", label);
            control.addEventListener("keydown", (e) => {
              if (["Enter", " "].includes(e.key)) {
                e.preventDefault();
                e.stopPropagation();
                if (!control.classList.contains("flatpickr-disabled")) fp.changeMonth(delta);
              }
            });
          }
          calendar.addEventListener(
            "keydown",
            (e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                returnFocus = true;
                fp.close();
              }
            },
            true,
          );
          calendar.addEventListener("focusout", (event) =>
            setTimeout(() => {
              if (
                !input.isConnected ||
                !fp.isOpen ||
                calendar.contains(document.activeElement) ||
                document.activeElement === input ||
                document.activeElement === trigger
              )
                return;
              // 월을 다시 그릴 때 날짜 요소가 바뀌므로 팝오버 안에서 키보드 초점을 복원합니다.
              if (document.activeElement === document.body && !event.target.isConnected) {
                (
                  calendar.querySelector(".selected:not(.flatpickr-disabled)") ||
                  calendar.querySelector(
                    ".flatpickr-day:not(.prevMonthDay):not(.flatpickr-disabled)",
                  )
                )?.focus();
                return;
              }
              fp.close();
            }, 0),
          );
          reflect(fp);
        },
        // 달력 표시와 확장 상태 반영
        onOpen: (_, __, fp) => {
          for (const state of pickers) if (state.instance !== fp) state.instance.close();
          fp.calendarContainer.showPopover();
          [input, trigger].forEach((control) => control.setAttribute("aria-expanded", "true"));
          reflect(fp);
          place(fp);
        },
        // 달력을 닫고 필요한 초점 복원
        onClose: (_, __, fp) => {
          if (fp.calendarContainer.matches(":popover-open")) fp.calendarContainer.hidePopover();
          [input, trigger].forEach((control) => control.setAttribute("aria-expanded", "false"));
          if (returnFocus) {
            returnFocus = false;
            input.focus({ preventScroll: true });
          }
          validate();
        },
        // 선택 날짜 변경 알림
        onChange: (_, __, fp) => {
          reflect(fp);
          input.dispatchEvent(
            new CustomEvent("ds:date-change", { bubbles: true, detail: { value: input.value } }),
          );
        },
        // 월 변경 후 달력 상태 갱신
        onMonthChange: (_, __, fp) => {
          reflect(fp);
          place(fp);
        },
        // 연도 변경 후 달력 상태 갱신
        onYearChange: (_, __, fp) => {
          reflect(fp);
          place(fp);
        },
      });
      // 선택 가능한 날짜 범위 갱신
      const refreshBounds = () => {
        const value = input.value;
        instance.set("minDate", input.min || null);
        instance.set("maxDate", input.max || null);
        input.value = value;
        validate();
      };
      input._dsDatePicker = { validate, refreshBounds };
      input.addEventListener("input", validate);
      input.addEventListener(
        "blur",
        (e) => {
          if (!validate()) e.stopImmediatePropagation();
        },
        true,
      );
      input.addEventListener(
        "keydown",
        (e) => {
          if (e.isComposing || e.keyCode === 229) return;
          if (e.key === "Enter" && !validate()) {
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
          }
          if (e.key === "Escape" && instance.isOpen) {
            e.preventDefault();
            e.stopImmediatePropagation();
            returnFocus = true;
            instance.close();
          }
          if (e.key === "ArrowDown" && !instance.isOpen) {
            e.preventDefault();
            e.stopImmediatePropagation();
            instance.open();
            const day =
              instance.calendarContainer.querySelector(".selected:not(.flatpickr-disabled)") ||
              instance.calendarContainer.querySelector(".today:not(.flatpickr-disabled)") ||
              instance.calendarContainer.querySelector(
                ".flatpickr-day:not(.prevMonthDay):not(.flatpickr-disabled)",
              );
            day?.focus();
          }
        },
        true,
      );
      input.addEventListener("click", () => instance.open());
      trigger.addEventListener("click", () => {
        if (instance.isOpen) {
          returnFocus = true;
          instance.close();
        } else {
          instance.open();
          (
            instance.calendarContainer.querySelector(".selected:not(.flatpickr-disabled)") ||
            instance.calendarContainer.querySelector(
              ".flatpickr-day:not(.prevMonthDay):not(.flatpickr-disabled)",
            )
          )?.focus();
        }
      });
      // 범위 입력의 최소·최대값을 복원한 뒤 날짜를 다시 적용합니다.
      input.closest("form")?.addEventListener("reset", (e) =>
        setTimeout(
          () =>
            setTimeout(() => {
              if (e.defaultPrevented || !input.isConnected) return;
              instance.setDate(input.defaultValue || [], false);
              validate();
              instance.close();
            }, 0),
          0,
        ),
      );
      pickers.add({ input, instance, place });
    });
  }
  // 열린 팝오버 위치 갱신
  const reposition = () => {
    for (const state of pickers) if (state.input.isConnected) state.place(state.instance);
  };
  window.addEventListener("resize", reposition);
  document.addEventListener("scroll", reposition, true);
  window.addEventListener("hashchange", () => {
    for (const state of pickers) state.instance.close();
  });
  window.DSDatePicker = { init, pruneDetached };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => init());
  else init();
})();
