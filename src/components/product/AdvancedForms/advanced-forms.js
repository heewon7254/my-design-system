/* 확장 입력의 파일과 선택값은 브라우저 안에서 처리합니다. */
// 확장 폼 이벤트 연결
(() => {
  "use strict";
  const bound = new WeakSet();
  const boundForms = new WeakSet();
  const uploads = new WeakMap();
  const combos = new Set();
  // 요소 중복 초기화 방지
  const once = (n, fn) => {
    if (!bound.has(n)) {
      bound.add(n);
      fn(n);
    }
  };
  // 컴포넌트 이벤트 발행
  const emit = (n, name, detail) =>
    n.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
  // HTML 요소 생성
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  // 삭제 버튼 생성
  const removeButton = (label, callback) => {
    const b = el("button", "×", "ds-af-remove");
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.addEventListener("click", callback);
    return b;
  };
  // 한글 입력 조합 중인지 확인
  const composing = (e) => e.isComposing || e.keyCode === 229;
  // 폼 초기화 동작 연결
  const onReset = (host, fn) =>
    host.closest("form")?.addEventListener("reset", (e) =>
      setTimeout(() => {
        if (!e.defaultPrevented) fn();
      }, 0),
    );
  // 날짜 문자열 해석
  const parse = (value) => new Date(`${value}T00:00:00Z`);
  // 날짜를 ISO 형식으로 변환
  const iso = (date) =>
    date.getUTCFullYear() < 1
      ? "0001-01-01"
      : date.getUTCFullYear() > 9999
        ? "9999-12-31"
        : date.toISOString().slice(0, 10);
  // 날짜에 일수 더하기
  const addDays = (value, days) => {
    const date = parse(value);
    date.setUTCDate(date.getUTCDate() + days);
    return iso(date);
  };
  // 날짜에 개월 수 더하기
  function addMonths(value, months) {
    const date = parse(value);
    const day = date.getUTCDate();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + months);
    const last = new Date(date);
    last.setUTCMonth(last.getUTCMonth() + 1);
    last.setUTCDate(0);
    date.setUTCDate(Math.min(day, last.getUTCDate()));
    return iso(date);
  }
  // 달력 동작 초기화
  function initCalendar(host) {
    const min = host.dataset.min || "0001-01-01";
    const max = host.dataset.max || "9999-12-31";
    // 범위 제한
    const clamp = (value) => (value < min ? min : value > max ? max : value);
    let selected = clamp(host.dataset.initial || iso(new Date()));
    let active = selected;
    let month = active.slice(0, 7);
    const title = host.querySelector("[data-af-month-title]");
    const body = host.querySelector("[data-af-days]");
    const value = host.querySelector("[data-af-date-value]");
    const status = host.querySelector("[data-af-calendar-status]");
    // 달력 날짜 형식 변환
    const format = (value) =>
      new Intl.DateTimeFormat("ko-KR", { dateStyle: "full", timeZone: "UTC" }).format(parse(value));
    // 선택한 월의 달력 표시
    function draw(focus = false) {
      const first = parse(month + "-01");
      const next = new Date(first);
      next.setUTCMonth(next.getUTCMonth() + 1);
      next.setUTCDate(0);
      title.textContent = `${first.getUTCFullYear()}년 ${first.getUTCMonth() + 1}월`;
      body.replaceChildren();
      const offset = first.getUTCDay();
      const days = next.getUTCDate();
      const today = new Date();
      const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      for (let week = 0; week < Math.ceil((offset + days) / 7); week++) {
        const row = el("tr");
        for (let weekday = 0; weekday < 7; weekday++) {
          const cell = el("td");
          const day = week * 7 + weekday - offset + 1;
          cell.setAttribute("role", "gridcell");
          if (day >= 1 && day <= days) {
            const date = `${month}-${String(day).padStart(2, "0")}`;
            const button = el("button", day);
            button.type = "button";
            button.dataset.afDay = date;
            button.disabled = date < min || date > max;
            button.tabIndex = date === active ? 0 : -1;
            button.setAttribute("aria-label", format(date));
            if (date === todayISO) button.setAttribute("aria-current", "date");
            cell.setAttribute("aria-selected", String(date === selected));
            cell.append(button);
          }
          row.append(cell);
        }
        body.append(row);
      }
      host.querySelector('[data-af-month="-1"]').disabled = month <= min.slice(0, 7);
      host.querySelector('[data-af-month="1"]').disabled = month >= max.slice(0, 7);
      value.value = selected;
      if (focus)
        [...body.querySelectorAll("button")].find((b) => b.dataset.afDay === active)?.focus();
    }
    // 달력 날짜 선택
    function select(date) {
      selected = active = date;
      status.textContent = `선택한 날짜: ${format(date)}`;
      draw(true);
      emit(host, "ds:calendar-change", { value: date });
    }
    host.addEventListener("click", (e) => {
      const day = e.target.closest("[data-af-day]");
      if (day && !day.disabled) {
        select(day.dataset.afDay);
        return;
      }
      const arrow = e.target.closest("[data-af-month]");
      if (arrow && !arrow.disabled) {
        active = clamp(addMonths(active, Number(arrow.dataset.afMonth)));
        month = active.slice(0, 7);
        draw();
        if (arrow.disabled)
          host.querySelector(`[data-af-month="${-Number(arrow.dataset.afMonth)}"]`).focus();
      }
    });
    host.addEventListener("keydown", (e) => {
      const day = e.target.closest("[data-af-day]");
      if (!day) return;
      let next;
      if (e.key === "ArrowRight")
        next = addDays(active, getComputedStyle(host).direction === "rtl" ? -1 : 1);
      if (e.key === "ArrowLeft")
        next = addDays(active, getComputedStyle(host).direction === "rtl" ? 1 : -1);
      if (e.key === "ArrowDown") next = addDays(active, 7);
      if (e.key === "ArrowUp") next = addDays(active, -7);
      if (e.key === "Home") next = addDays(active, -parse(active).getUTCDay());
      if (e.key === "End") next = addDays(active, 6 - parse(active).getUTCDay());
      if (e.key === "PageDown") next = addMonths(active, e.shiftKey ? 12 : 1);
      if (e.key === "PageUp") next = addMonths(active, e.shiftKey ? -12 : -1);
      if (next) {
        e.preventDefault();
        active = clamp(next);
        month = active.slice(0, 7);
        draw(true);
      }
    });
    onReset(host, () => {
      selected = active = clamp(host.dataset.initial || iso(new Date()));
      month = active.slice(0, 7);
      status.textContent = "";
      draw();
    });
    draw();
    status.textContent = `선택한 날짜: ${format(selected)}`;
  }
  // 콤보박스 동작 초기화
  function initCombo(host) {
    const input = host.querySelector("[data-af-combo-input]");
    const list = host.querySelector("[data-af-options]");
    const hidden = host.querySelector("[data-af-combo-value]");
    const chips = host.querySelector("[data-af-selected]");
    const status = host.querySelector("[data-af-combo-status]");
    const options = JSON.parse(host.querySelector("[data-af-combo-data]").textContent);
    const multi = host.hasAttribute("data-multiple");
    const max = Number(host.dataset.max) || 3;
    const initial = (host.dataset.initialSelected || "").split(",").filter(Boolean);
    let selected = new Set(initial);
    let active = -1;
    let visible = [];
    const state = { host, close, position };
    combos.add(state);
    // 콤보박스 옵션 목록 열기
    function open() {
      if (input.disabled || input.closest("fieldset:disabled")) return;
      list.showPopover();
      input.setAttribute("aria-expanded", "true");
      render();
      position();
    }
    // 콤보박스 옵션 목록 닫기
    function close() {
      if (list.matches(":popover-open")) list.hidePopover();
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      active = -1;
    }
    // 팝오버 위치 계산
    function position() {
      if (!list.matches(":popover-open")) return;
      const r = input.getBoundingClientRect();
      const height = list.offsetHeight;
      const edge = 8;
      list.style.width = `${Math.min(r.width, innerWidth - 16)}px`;
      list.style.left = `${Math.max(edge, Math.min(r.left, innerWidth - list.offsetWidth - edge))}px`;
      list.style.top = `${Math.max(edge, r.bottom + height + 6 > innerHeight - edge ? r.top - height - 6 : r.bottom + 6)}px`;
    }
    // 선택할 수 없는 옵션 판별
    const blocked = (option) =>
      option.disabled || (multi && selected.size >= max && !selected.has(option.value));
    // 콤보박스 선택을 제출값에 반영
    function sync() {
      hidden.value = multi ? JSON.stringify([...selected]) : [...selected][0] || "";
      input.required = host.hasAttribute("data-required") && !selected.size;
      input.setAttribute("aria-required", String(host.hasAttribute("data-required")));
      input.setCustomValidity(
        !selected.size && host.hasAttribute("data-required")
          ? "목록에서 팀을 선택하세요."
          : !multi &&
              selected.size &&
              input.value !== options.find((o) => selected.has(o.value))?.label
            ? "목록에서 팀을 선택하세요."
            : "",
      );
      chips.replaceChildren();
      if (multi)
        options
          .filter((o) => selected.has(o.value))
          .forEach((option) => {
            const chip = el("span", undefined, "ds-af-tag");
            chip.append(
              el("span", option.label),
              removeButton(`${option.label} 선택 해제`, () => {
                selected.delete(option.value);
                sync();
                render();
                input.dispatchEvent(new Event("change", { bubbles: true }));
                input.focus();
                emit(host, "ds:combobox-change", { values: [...selected] });
              }),
            );
            chips.append(chip);
          });
    }
    // 키보드로 탐색 중인 옵션 표시
    function setActive(next) {
      const available = visible.map((o, i) => (blocked(o) ? -1 : i)).filter((i) => i >= 0);
      if (!available.length) {
        active = -1;
        input.removeAttribute("aria-activedescendant");
        return;
      }
      active = available.includes(next) ? next : available[0];
      list
        .querySelectorAll("[role=option]")
        .forEach((n, i) => n.classList.toggle("is-active", i === active));
      const option = list.children[active];
      input.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    }
    // 검색어와 일치하는 옵션 표시
    function render() {
      const query = multi ? input.value : !selected.size ? input.value : "";
      visible = options.filter((o) =>
        o.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
      );
      list.replaceChildren();
      input.removeAttribute("aria-activedescendant");
      active = -1;
      visible.forEach((option, i) => {
        const item = el("div", option.label, "ds-af-option");
        item.id = `${list.id}-option-${i}`;
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", String(selected.has(option.value)));
        if (blocked(option)) item.setAttribute("aria-disabled", "true");
        item.dataset.afOption = i;
        list.append(item);
      });
      if (!visible.length) {
        const empty = el("div", "일치하는 팀이 없습니다.", "ds-af-option-empty");
        empty.setAttribute("role", "presentation");
        list.append(empty);
      }
      status.textContent = `선택 가능한 팀 ${visible.filter((o) => !blocked(o)).length}개${multi ? ` · ${selected.size}개 선택` : ""}`;
      position();
    }
    // 콤보박스 옵션 확정
    function choose(index) {
      const option = visible[index];
      if (!option || blocked(option)) return;
      if (multi) {
        if (selected.has(option.value)) selected.delete(option.value);
        else selected.add(option.value);
        input.value = "";
        sync();
        render();
      } else {
        selected = new Set([option.value]);
        input.value = option.label;
        sync();
        close();
      }
      input.dispatchEvent(new Event("change", { bubbles: true }));
      input.focus();
      status.textContent = multi ? `${selected.size}개 팀 선택` : `${option.label} 선택`;
      emit(host, "ds:combobox-change", { values: [...selected] });
    }
    input.addEventListener("click", open);
    input.addEventListener("input", () => {
      if (!multi) selected.clear();
      sync();
      open();
    });
    input.addEventListener("keydown", (e) => {
      if (composing(e)) return;
      const opened = list.matches(":popover-open");
      if (e.key === "Escape" && opened) {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }
      if (e.key === "Tab") {
        close();
        return;
      }
      if (e.key === "Enter" && opened) {
        e.preventDefault();
        if (active >= 0) choose(active);
        return;
      }
      if (
        !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key) ||
        (!opened && ["Home", "End"].includes(e.key))
      )
        return;
      e.preventDefault();
      if (!opened) open();
      const available = visible.map((o, i) => (blocked(o) ? -1 : i)).filter((i) => i >= 0);
      if (!available.length) return;
      const current = available.indexOf(active);
      const next =
        e.key === "Home"
          ? available[0]
          : e.key === "End"
            ? available.at(-1)
            : e.key === "ArrowDown"
              ? available[(current + 1) % available.length]
              : available[
                  current < 0
                    ? available.length - 1
                    : (current - 1 + available.length) % available.length
                ];
      setActive(next);
    });
    list.addEventListener("pointerdown", (e) => {
      if (e.target.closest("[data-af-option]")) e.preventDefault();
    });
    list.addEventListener("click", (e) => {
      const item = e.target.closest("[data-af-option]");
      if (item) choose(Number(item.dataset.afOption));
    });
    input.addEventListener("blur", () =>
      setTimeout(() => {
        if (!host.contains(document.activeElement)) close();
      }, 0),
    );
    onReset(host, () => {
      selected = new Set(initial);
      input.value = multi ? "" : options.find((o) => selected.has(o.value))?.label || "";
      sync();
      close();
      status.textContent = "";
    });
    if (!multi && selected.size)
      input.value = options.find((o) => selected.has(o.value))?.label || "";
    sync();
  }
  // 파일 업로드 동작 초기화
  function initUpload(host) {
    const input = host.querySelector("[data-af-file-input]");
    const zone = host.querySelector("[data-af-dropzone]");
    const list = host.querySelector("[data-af-file-list]");
    const status = host.querySelector("[data-af-file-status]");
    const state = { files: [] };
    uploads.set(host, state);
    const max = Number(host.dataset.maxFiles) || 3;
    const bytes = Number(host.dataset.maxBytes) || 2097152;
    // 파일 중복 확인 키 생성
    const key = (f) => `${f.name}|${f.size}|${f.lastModified}`;
    // 선택 파일과 삭제 버튼 표시
    function draw() {
      list.replaceChildren();
      state.files.forEach((file) => {
        const li = el("li");
        const text = el("span", `${file.name} · ${Math.max(1, Math.ceil(file.size / 1024))}KB`);
        li.append(
          text,
          removeButton(`${file.name} 제거`, () => {
            state.files = state.files.filter((f) => f !== file);
            draw();
            status.textContent = `${file.name} 제거 · 파일 ${state.files.length}개`;
            input.focus();
            emit(host, "ds:files-change", { files: [...state.files] });
          }),
        );
        list.append(li);
      });
      input.setCustomValidity(
        host.hasAttribute("data-required") && !state.files.length
          ? "파일을 한 개 이상 선택하세요."
          : "",
      );
    }
    // 파일 형식과 크기 검증 후 추가
    function add(files) {
      const messages = [];
      for (const file of files) {
        const ext = file.name.toLocaleLowerCase().split(".").at(-1);
        const expected = {
          png: "image/png",
          jpg: "image/jpeg",
          jpeg: "image/jpeg",
          pdf: "application/pdf",
        }[ext];
        if (!expected || (file.type && file.type !== expected)) {
          messages.push(`${file.name}: 허용하지 않는 파일 형식`);
          continue;
        }
        if (file.size > bytes) {
          messages.push(`${file.name}: 2MB 초과`);
          continue;
        }
        if (state.files.some((f) => key(f) === key(file))) {
          messages.push(`${file.name}: 이미 추가한 파일`);
          continue;
        }
        if (state.files.length >= max) {
          messages.push(`파일은 최대 ${max}개`);
          continue;
        }
        state.files.push(file);
      }
      input.value = "";
      draw();
      status.textContent = [...messages, `선택한 파일 ${state.files.length}개`].join(" · ");
      emit(host, "ds:files-change", { files: [...state.files] });
    }
    input.addEventListener("change", () => add([...input.files]));
    zone.addEventListener("dragover", (e) => {
      if ([...e.dataTransfer.types].includes("Files")) {
        e.preventDefault();
        zone.classList.add("is-dragging");
      }
    });
    zone.addEventListener("dragleave", (e) => {
      if (!zone.contains(e.relatedTarget)) zone.classList.remove("is-dragging");
    });
    zone.addEventListener("drop", (e) => {
      if ([...e.dataTransfer.types].includes("Files")) {
        e.preventDefault();
        zone.classList.remove("is-dragging");
        add([...e.dataTransfer.files]);
      }
    });
    onReset(host, () => {
      state.files = [];
      draw();
      status.textContent = "";
    });
    draw();
  }
  // 태그 입력 동작 초기화
  function initTags(host) {
    const input = host.querySelector("[data-af-tag-input]");
    const list = host.querySelector("[data-af-tag-list]");
    const hidden = host.querySelector("[data-af-tag-value]");
    const status = host.querySelector("[data-af-tag-status]");
    const initial = (host.dataset.initialTags || "").split(",").filter(Boolean);
    const max = Number(host.dataset.max) || 5;
    const length = Number(host.dataset.maxLength) || 20;
    let tags = [...initial];
    // 태그 중복 비교용 값 정규화
    const normalize = (value) => value.normalize("NFC").toLocaleLowerCase();
    // 태그 목록과 삭제 버튼 표시
    function draw() {
      list.replaceChildren();
      tags.forEach((tag) => {
        const remove = () => {
          tags = tags.filter((t) => t !== tag);
          draw();
          status.textContent = `${tag} 제거 · 태그 ${tags.length}개`;
          input.focus();
          emit(host, "ds:tags-change", { values: [...tags] });
        };
        const label = tag + " 태그 제거";
        if (host.hasAttribute("data-chip-input")) {
          list.append(window.DSChips.removable(tag, label, remove));
        } else {
          const chip = el("span", undefined, "ds-af-tag");
          chip.append(el("span", tag), removeButton(label, remove));
          list.append(chip);
        }
      });
      hidden.value = JSON.stringify(tags);
    }
    // 입력한 태그 검증 후 추가
    function add() {
      const value = input.value.trim().normalize("NFC");
      if (!value) {
        status.textContent = "태그를 입력하세요.";
        return;
      }
      if (value.length > length) {
        status.textContent = `태그는 ${length}자 이하로 입력하세요.`;
        return;
      }
      if (tags.some((tag) => normalize(tag) === normalize(value))) {
        status.textContent = "이미 추가한 태그입니다.";
        return;
      }
      if (tags.length >= max) {
        status.textContent = `태그는 최대 ${max}개입니다.`;
        return;
      }
      tags.push(value);
      input.value = "";
      draw();
      status.textContent = `${value} 추가 · 태그 ${tags.length}개`;
      emit(host, "ds:tags-change", { values: [...tags] });
    }
    host.querySelector("[data-af-tag-add]").addEventListener("click", () => {
      add();
      input.focus();
    });
    input.addEventListener("keydown", (e) => {
      if (composing(e)) return;
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        add();
      }
      if (e.key === "Backspace" && !input.value)
        list.querySelector("button:last-child") &&
          [...list.querySelectorAll("button")].at(-1).focus();
    });
    onReset(host, () => {
      tags = [...initial];
      input.value = "";
      draw();
      status.textContent = "";
    });
    draw();
  }
  // 색상 입력 동작 초기화
  function initColor(host) {
    const native = host.querySelector("[data-af-color-native]");
    const hex = host.querySelector("[data-af-color-hex]");
    const preview = host.querySelector("[data-af-color-preview]");
    const status = host.querySelector("[data-af-color-status]");
    // 선택 색상과 대비 미리보기 갱신
    function sync() {
      if (!/^#[0-9a-f]{6}$/i.test(hex.value)) return;
      const color = hex.value.toUpperCase();
      const rgb = color
        .slice(1)
        .match(/../g)
        .map((v) => parseInt(v, 16) / 255);
      const linear = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      const lum = linear.reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
      const black = (lum + 0.05) / 0.05;
      const white = 1.05 / (lum + 0.05);
      const foreground = black >= white ? "#000000" : "#FFFFFF";
      native.value = color;
      preview.style.backgroundColor = color;
      preview.style.color = foreground;
      status.textContent = `${color} · ${foreground === "\u0023000000" ? "검정" : "흰색"} 글자 · 대비 ${Math.max(black, white).toFixed(2)}:1`;
      emit(host, "ds:color-change", { value: color, foreground, contrast: Math.max(black, white) });
    }
    native.addEventListener("input", () => {
      hex.value = native.value.toUpperCase();
      hex.dispatchEvent(new Event("input", { bubbles: true }));
    });
    hex.addEventListener("input", sync);
    host.querySelectorAll("[data-af-color-preset]").forEach((b) =>
      b.addEventListener("click", () => {
        hex.value = b.dataset.afColorPreset;
        hex.dispatchEvent(new Event("input", { bubbles: true }));
      }),
    );
    onReset(host, sync);
    sync();
  }
  // 컴포넌트 동작 초기화
  function init(root = document) {
    for (const state of combos)
      if (!state.host.isConnected) {
        state.close();
        combos.delete(state);
      }
    root.querySelectorAll("[data-af-calendar]").forEach((h) => once(h, initCalendar));
    root.querySelectorAll("[data-af-combo]").forEach((h) => once(h, initCombo));
    root.querySelectorAll("[data-af-upload]").forEach((h) => once(h, initUpload));
    root.querySelectorAll("[data-af-tags]").forEach((h) => once(h, initTags));
    root.querySelectorAll("[data-af-color]").forEach((h) => once(h, initColor));
    root.querySelectorAll("[data-af-slider]").forEach((h) =>
      once(h, (host) => {
        const inputs = [...host.querySelectorAll("input[type=range]")];
        const output = host.querySelector("output");
        const dual = host.hasAttribute("data-dual");
        // 슬라이더 값과 범위 갱신
        function sync(changed) {
          if (dual) {
            const lower = inputs[0];
            const upper = inputs[1];
            if (Number(lower.value) > Number(upper.value)) {
              if (changed === lower) lower.value = upper.value;
              else upper.value = lower.value;
            }
          }
          inputs.forEach((input) => {
            input.style.setProperty(
              "--ds-range-fill",
              `${((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100}%`,
            );
            input.setAttribute("aria-valuetext", `${input.value}${dual ? "만원" : "퍼센트"}`);
          });
          output.value = dual
            ? `${inputs[0].value} ~ ${inputs[1].value}만원`
            : `${inputs[0].value}%`;
        }
        host.addEventListener("input", (e) => sync(e.target));
        onReset(host, () => sync());
        sync();
      }),
    );
    root.querySelectorAll("[data-af-date-range],[data-af-time-range]").forEach((h) =>
      once(h, (host) => {
        const start = host.querySelector("[data-af-date-start],[data-af-time-start]");
        const end = host.querySelector("[data-af-date-end],[data-af-time-end]");
        const min = end.min;
        // 종료일 최소값과 검증 상태 갱신
        function sync() {
          end.min = start.value && start.value > min ? start.value : min;
          end._dsDatePicker?.refreshBounds();
          start._dsDatePicker?.validate();
        }
        host.addEventListener("input", sync, true);
        host.addEventListener("change", sync, true);
        onReset(host, sync);
        sync();
      }),
    );
    root.querySelectorAll("[data-af-choices]").forEach((h) =>
      once(h, (host) => {
        // 선택한 필터 상태 표시
        function sync() {
          const values = [...host.querySelectorAll("[data-af-choice][aria-pressed=true]")].map(
            (b) => b.textContent,
          );
          host.querySelector("[data-af-choice-status]").textContent = values.length
            ? `선택: ${values.join(", ")}`
            : "전체 상태";
          const choices = host.querySelectorAll("[data-af-choice]");
          window.DSChips.render(
            host.querySelector("[data-applied-filters]"),
            values.map((value) => [value, value]),
            (key) => {
              for (const choice of choices) {
                if (key === null || choice.textContent === key) choice.setAttribute("aria-pressed", "false");
              }
              sync();
            },
            choices[0],
          );
          emit(host, "ds:filter-choice-change", { values });
        }
        host.addEventListener("click", (e) => {
          const choice = e.target.closest("[data-af-choice]");
          if (!choice) return;
          choice.setAttribute("aria-pressed", String(choice.getAttribute("aria-pressed") !== "true"));
          sync();
        });
        sync();
      }),
    );
    root.querySelectorAll("[data-af-segments]").forEach((h) =>
      once(h, (host) => {
        const radios = host.querySelectorAll('input[type="radio"]');
        function sync(value) {
          for (const radio of radios) radio.checked = radio.value === value;
          const posts = host.querySelector("[data-posts]");
          if (posts) posts.dataset.view = value;
          for (const chart of host.querySelectorAll("[data-period]")) {
            chart.hidden = chart.dataset.period !== value;
          }
          const caption = host.querySelector("[data-period]:not([hidden]) strong");
          host.querySelector("[data-af-segment-status]").textContent = caption
            ? value + " 예약 " + caption.textContent
            : value + " 보기";
        }
        host.addEventListener("change", (event) => sync(event.target.value));
        sync(host.querySelector(":checked").value);
      }),
    );
    root.querySelectorAll("[data-af-form]").forEach((form) => {
      if (boundForms.has(form)) return;
      boundForms.add(form);
      form.addEventListener("ds:form-valid", () => {
        const files = [...form.querySelectorAll("[data-af-upload]")].reduce(
          (sum, h) => sum + (uploads.get(h)?.files.length || 0),
          0,
        );
        const pairs = [...new FormData(form)].map(([key, value]) => `${key}: ${value}`);
        form.querySelector("[data-af-form-result]").textContent =
          `입력값 확인 · ${pairs.join(" · ")}${form.querySelector("[data-af-upload]") ? ` · 첨부 ${files}개` : ""}`;
      });
      onReset(form, () => (form.querySelector("[data-af-form-result]").textContent = ""));
    });
  }
  // 열린 팝오버 위치 갱신
  const reposition = () => {
    for (const state of combos) {
      if (!state.host.isConnected) {
        state.close();
        combos.delete(state);
      } else state.position();
    }
  };
  document.addEventListener("pointerdown", (e) => {
    for (const state of combos) if (!state.host.contains(e.target)) state.close();
  });
  window.addEventListener("resize", reposition);
  document.addEventListener("scroll", reposition, true);
  window.addEventListener("hashchange", () => {
    for (const state of combos) state.close();
  });
  window.DSAdvancedForms = {
    init,
    // 선택한 파일 목록 복사
    getFiles(host) {
      return [...(uploads.get(host)?.files || [])];
    },
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => init());
  else init();
})();
