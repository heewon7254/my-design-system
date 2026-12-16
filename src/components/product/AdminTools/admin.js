/* 관리자 예제는 미리보기별로 분리된 임시 데이터를 사용합니다. */
// 관리자 도구 이벤트 연결
(() => {
  "use strict";
  const bound = new WeakSet();
  const tables = new WeakMap();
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
  // HTML 요소 생성
  const node = (tag, text, className) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (className) n.className = className;
    return n;
  };
  // 버튼 생성
  const button = (text, attribute, value) => {
    const b = node("button", text, "ds-button ds-button--sm ds-button--outline ds-button--neutral");
    b.type = "button";
    if (attribute) b.setAttribute(attribute, value ?? "");
    return b;
  };
  const names = { active: "진행 중", review: "검토 중", done: "완료", archived: "보관됨" };
  // 관리자 예제 데이터 생성
  const seed = () =>
    [
      "디자인 시스템",
      "고객 포털",
      "운영 대시보드",
      "모바일 앱",
      "결제 화면",
      "검색 개선",
      "리뷰 관리",
      "접근성 점검",
      "상품 카탈로그",
    ].map((name, i) => ({
      id: `p${i + 1}`,
      name,
      owner: ["김민수", "이서연", "박지훈"][i % 3],
      status: ["active", "review", "done"][i % 3],
      date: `2026-10-${String(19 - i).padStart(2, "0")}`,
    }));
  // 관리자 표 동작 초기화
  function initTable(h) {
    const mode = h.dataset.mode;
    const selectable = mode === "full" || mode === "bulk";
    const editable = mode === "full" || mode === "edit";
    const state = {
      rows: h.hasAttribute("data-empty") ? [] : seed(),
      query: "",
      status: "all",
      sort: "name",
      direction: 1,
      page: 1,
      size: 3,
      selected: new Set(),
      columns: new Set(["owner", "status", "date"]),
      edit: null,
      undo: null,
      views: new Map(),
    };
    tables.set(h, state);
    const body = h.querySelector("[data-admin-rows]");
    const status = h.querySelector("[data-admin-status]");
    const filter = h.querySelector("[data-admin-filter]");
    // 관리자 작업 상태 알림
    const announce = (text) => {
      status.textContent = text;
    };
    // 필터와 정렬을 적용한 행 조회
    const filtered = () =>
      state.rows
        .filter(
          (r) =>
            (state.status === "all" || r.status === state.status) &&
            `${r.name} ${r.owner}`.toLocaleLowerCase().includes(state.query.toLocaleLowerCase()),
        )
        .sort(
          (a, b) =>
            state.direction *
              String(a[state.sort]).localeCompare(String(b[state.sort]), "ko", { numeric: true }) ||
            a.id.localeCompare(b.id),
        );
    // 선택 행 상태 갱신
    function selection() {
      const pageRows = state.visible || [];
      const count = pageRows.filter((r) => state.selected.has(r.id)).length;
      const all = h.querySelector("[data-admin-select-page]");
      if (all) {
        all.checked = !!pageRows.length && count === pageRows.length;
        all.indeterminate = count > 0 && count < pageRows.length;
        all.disabled = !pageRows.length || !!state.edit;
      }
      const label = h.querySelector("[data-admin-selection-count]");
      if (label) label.textContent = `${state.selected.size}개 선택`;
      h.querySelectorAll("[data-admin-archive],[data-admin-clear-selection]").forEach(
        (b) => (b.disabled = !state.selected.size || !!state.edit),
      );
      body
        .querySelectorAll("[data-admin-row]")
        .forEach((tr) =>
          tr.classList.toggle("is-selected", state.selected.has(tr.dataset.adminRow)),
        );
    }
    // 편집 중 조작 제한
    function lock() {
      h.querySelectorAll("button,input,select,summary").forEach((control) => {
        if (control.closest("[data-admin-inline-form]")) return;
        if (!("disabled" in control)) return;
        if (state.edit) {
          if (!control.hasAttribute("data-admin-was-disabled"))
            control.dataset.adminWasDisabled = String(control.disabled);
          control.disabled = true;
        } else if (control.hasAttribute("data-admin-was-disabled")) {
          control.disabled = control.dataset.adminWasDisabled === "true";
          delete control.dataset.adminWasDisabled;
        }
      });
    }
    // 필터와 페이지에 맞춰 목록 표시
    function draw() {
      lock();
      const found = filtered();
      const pages = Math.max(1, Math.ceil(found.length / state.size));
      state.page = Math.min(pages, Math.max(1, state.page));
      const start = (state.page - 1) * state.size;
      state.visible = found.slice(start, start + state.size);
      body.replaceChildren();
      state.visible.forEach((row) => {
        const tr = node("tr");
        tr.dataset.adminRow = row.id;
        if (selectable) {
          const td = node("td");
          const check = node("input");
          const label = node("label", undefined, "ds-check ds-admin-check-target");
          td.className = "ds-admin-select-cell";
          check.type = "checkbox";
          check.dataset.adminSelect = row.id;
          check.checked = state.selected.has(row.id);
          check.setAttribute("aria-label", `${row.name} 선택`);
          label.append(check);
          td.append(label);
          tr.append(td);
        }
        const name = node("td");
        if (state.edit === row.id) {
          const form = node("form");
          form.className = "ds-admin-inline-form";
          form.dataset.adminInlineForm = row.id;
          form.dataset.dsValidate = "";
          form.noValidate = true;
          const input = node("input");
          input.className = "ds-input ds-input--sm";
          input.name = "name";
          input.value = row.name;
          input.required = true;
          input.maxLength = 40;
          input.dataset.dsLabel = "프로젝트 이름";
          input.setAttribute("aria-label", "프로젝트 이름");
          const save = button("저장");
          save.type = "submit";
          const cancel = button("취소", "data-admin-edit-cancel");
          form.append(input, save, cancel);
          name.append(form);
        } else {
          const content = node("div", undefined, "ds-admin-name-cell");
          content.append(node("strong", row.name));
          if (editable) {
            const edit = button("수정", "data-admin-edit", row.id);
            edit.setAttribute("aria-label", `${row.name} 이름 수정`);
            content.append(edit);
          }
          name.append(content);
        }
        tr.append(name);
        for (const key of ["owner", "status", "date"]) {
          const td = node("td");
          td.dataset.adminCol = key;
          td.hidden = !state.columns.has(key);
          if (key === "status") {
            const badge = node(
              "span",
              names[row.status] || row.status,
              `ds-badge ds-badge--${row.status === "done" ? "success" : row.status === "review" ? "warning" : row.status === "active" ? "info" : "neutral"}`,
            );
            td.append(badge);
          } else td.textContent = row[key];
          tr.append(td);
        }
        body.append(tr);
      });
      if (!found.length) {
        const tr = node("tr");
        const td = node("td", "조건에 맞는 프로젝트가 없습니다.", "ds-admin-no-rows");
        td.colSpan = 1 + state.columns.size + (selectable ? 1 : 0);
        tr.append(td);
        body.append(tr);
      }
      h.querySelectorAll("thead [data-admin-col]").forEach(
        (th) => (th.hidden = !state.columns.has(th.dataset.adminCol)),
      );
      h.querySelectorAll("[data-admin-sort]").forEach((b) => {
        const th = b.closest("th");
        if (b.dataset.adminSort === state.sort)
          th.setAttribute("aria-sort", state.direction === 1 ? "ascending" : "descending");
        else th.removeAttribute("aria-sort");
      });
      h.querySelector("[data-admin-table-range]").textContent = found.length
        ? `전체 ${found.length}개 · ${start + 1}–${Math.min(start + state.size, found.length)}`
        : "전체 0개";
      h.querySelector("[data-admin-page-number]").textContent = `${state.page} / ${pages}`;
      h.querySelector('[data-admin-page="-1"]').disabled = state.page === 1;
      h.querySelector('[data-admin-page="1"]').disabled = state.page === pages;
      if (filter)
        h.querySelector("[data-admin-filter-description]").textContent =
          `적용 조건: ${state.query || "모든 이름"} · ${state.status === "all" ? "전체 상태" : names[state.status]}`;
      selection();
      lock();
      window.DSForms?.init(h);
    }
    // 관리자 표의 검색과 상태 필터 적용
    function apply(query, kind) {
      if (state.edit) return;
      state.query = query.trim();
      state.status = kind;
      state.page = 1;
      state.selected.clear();
      draw();
      announce(`검색 결과 ${filtered().length}개`);
      emit(h, "ds:admin-change", { action: "filter", query: state.query, status: state.status });
    }
    // 행 편집 종료 처리
    function finishEdit(save, form) {
      const id = state.edit;
      const row = state.rows.find((r) => r.id === id);
      if (!row) return;
      if (save) {
        const value = form.elements.name.value.trim();
        if (!value) {
          form.elements.name.setCustomValidity("프로젝트 이름을 입력하세요.");
          form.elements.name.reportValidity();
          return;
        }
        row.name = value;
      }
      state.edit = null;
      lock();
      const found = filtered();
      const index = found.findIndex((r) => r.id === id);
      if (index >= 0) state.page = Math.floor(index / state.size) + 1;
      draw();
      const edit = [...h.querySelectorAll("[data-admin-edit]")].find(
        (b) => b.dataset.adminEdit === id,
      );
      (edit || filter?.elements.query || h.querySelector("[data-admin-sort]"))?.focus();
      announce(save ? "프로젝트 이름을 저장했습니다." : "이름 수정을 취소했습니다.");
      if (save) emit(h, "ds:admin-save", { row: { ...row } });
    }
    h.addEventListener("input", (e) => {
      if (e.target.closest("[data-admin-inline-form]")) e.target.setCustomValidity("");
    });
    h.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.edit) {
        e.preventDefault();
        finishEdit(false, e.target.closest("form"));
      }
    });
    h.addEventListener("ds:form-valid", (e) => {
      if (e.target.matches("[data-admin-inline-form]")) finishEdit(true, e.target);
    });
    h.addEventListener("change", (e) => {
      if (state.edit) return;
      if (e.target.matches("[data-admin-select]")) {
        const id = e.target.dataset.adminSelect;
        if (e.target.checked) state.selected.add(id);
        else state.selected.delete(id);
        selection();
        announce(`${state.selected.size}개 선택`);
      }
      if (e.target.matches("[data-admin-select-page]")) {
        state.visible.forEach((r) =>
          e.target.checked ? state.selected.add(r.id) : state.selected.delete(r.id),
        );
        body
          .querySelectorAll("[data-admin-select]")
          .forEach((c) => (c.checked = state.selected.has(c.dataset.adminSelect)));
        selection();
        announce(`${state.selected.size}개 선택`);
      }
      if (e.target.matches("[data-admin-page-size]")) {
        state.size = Number(e.target.value);
        state.page = 1;
        draw();
        announce(`페이지당 ${state.size}개 표시`);
      }
      if (e.target.matches("[data-admin-column]")) {
        const key = e.target.dataset.adminColumn;
        if (e.target.checked) state.columns.add(key);
        else {
          state.columns.delete(key);
          if (state.sort === key) {
            state.sort = "name";
            state.direction = 1;
          }
        }
        draw();
        announce("표시 열을 변경했습니다.");
      }
      if (e.target.matches("[data-admin-saved-views]")) {
        const view = state.views.get(e.target.value);
        h.querySelector("[data-admin-delete-view]").disabled = !view;
        if (view) {
          filter.elements.query.value = view.query;
          filter.elements.status.value = view.status;
          apply(view.query, view.status);
        }
      }
    });
    h.addEventListener("click", (e) => {
      const edit = e.target.closest("[data-admin-edit]");
      if (edit && !state.edit) {
        state.edit = edit.dataset.adminEdit;
        draw();
        const input = h.querySelector("[data-admin-inline-form] input");
        input.focus();
        input.select();
        return;
      }
      if (e.target.closest("[data-admin-edit-cancel]")) {
        finishEdit(false);
        return;
      }
      if (state.edit) return;
      const sort = e.target.closest("[data-admin-sort]");
      if (sort) {
        const key = sort.dataset.adminSort;
        state.direction = state.sort === key ? -state.direction : 1;
        state.sort = key;
        state.page = 1;
        draw();
        announce(
          `${sort.textContent.replace("↕", "").trim()} ${state.direction === 1 ? "오름차순" : "내림차순"}`,
        );
      }
      const page = e.target.closest("[data-admin-page]");
      if (page && !page.disabled) {
        state.page += Number(page.dataset.adminPage);
        draw();
        announce(`${state.page}페이지`);
      }
      if (e.target.closest("[data-admin-clear-selection]")) {
        state.selected.clear();
        body.querySelectorAll("[data-admin-select]").forEach((c) => (c.checked = false));
        selection();
        announce("선택을 해제했습니다.");
      }
      if (e.target.closest("[data-admin-archive]")) {
        const snapshot = new Map();
        state.rows.forEach((r) => {
          if (state.selected.has(r.id)) {
            snapshot.set(r.id, r.status);
            r.status = "archived";
          }
        });
        state.undo = snapshot;
        state.selected.clear();
        draw();
        announce(`${snapshot.size}개 항목을 보관했습니다.`);
        let undo = h.querySelector("[data-admin-undo]");
        if (!undo) {
          undo = button("보관 실행 취소", "data-admin-undo");
          h.querySelector("[data-admin-bulk]").append(undo);
        }
        undo.hidden = false;
        undo.focus();
        emit(h, "ds:admin-change", { action: "archive", ids: [...snapshot.keys()] });
      }
      if (e.target.closest("[data-admin-undo]") && state.undo) {
        state.rows.forEach((r) => {
          if (state.undo.has(r.id)) r.status = state.undo.get(r.id);
        });
        state.undo = null;
        e.target.closest("[data-admin-undo]").hidden = true;
        draw();
        h.querySelector("[data-admin-select-page]")?.focus();
        announce("보관 작업을 취소했습니다.");
        emit(h, "ds:admin-change", { action: "undo-archive" });
      }
      if (e.target.closest("[data-admin-delete-view]")) {
        const select = h.querySelector("[data-admin-saved-views]");
        state.views.delete(select.value);
        renderViews();
        announce("선택한 보기를 삭제했습니다.");
        select.focus();
      }
    });
    if (filter) {
      filter.addEventListener("submit", (e) => {
        e.preventDefault();
        apply(filter.elements.query.value, filter.elements.status.value);
      });
      filter.addEventListener("reset", () => {
        if (state.edit) return;
        setTimeout(() => apply("", "all"), 0);
      });
    }
    // 저장된 보기 목록 갱신
    function renderViews(selected = "") {
      const select = h.querySelector("[data-admin-saved-views]");
      if (!select) return;
      select.replaceChildren(new Option("선택하세요", ""));
      state.views.forEach((_, name) => select.add(new Option(name, name)));
      select.value = selected;
      h.querySelector("[data-admin-delete-view]").disabled = !selected;
    }
    h.querySelector("[data-admin-save-view]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.edit) return;
      const input = e.target.elements.viewName;
      const name = input.value.trim();
      if (!name) {
        input.setCustomValidity("보기 이름을 입력하세요.");
        input.reportValidity();
        return;
      }
      if (state.views.size >= 5 && !state.views.has(name)) {
        announce("보기는 최대 5개까지 저장할 수 있습니다.");
        return;
      }
      state.views.set(name, { query: state.query, status: state.status });
      renderViews(name);
      announce(`“${name}” 보기를 저장했습니다.`);
    });
    h.querySelector("[name=viewName]")?.addEventListener("input", (e) =>
      e.target.setCustomValidity(""),
    );
    state.draw = draw;
    draw();
  }
  // 컴포넌트 동작 초기화
  function init(root = document) {
    root.querySelectorAll("[data-admin-table]").forEach((h) => once(h, initTable));
    root.querySelectorAll("[data-admin-shell]").forEach((h) =>
      once(h, (host) =>
        host.querySelector("[data-admin-nav-toggle]").addEventListener("click", (e) => {
          const button = e.currentTarget;
          const nav = host.querySelector("nav");
          nav.hidden = !nav.hidden;
          button.setAttribute("aria-expanded", String(!nav.hidden));
          button.textContent = nav.hidden ? "메뉴 펼치기" : "메뉴 접기";
          host.classList.toggle("is-collapsed", nav.hidden);
        }),
      ),
    );
    root.querySelectorAll("[data-admin-chart]").forEach((h) =>
      once(h, (host) => {
        const data = [
          ["5월", 12],
          ["6월", 18],
          ["7월", 15],
          ["8월", 24],
          ["9월", 21],
          ["10월", 28],
        ];
        // 선택 기간의 차트와 표 갱신
        function draw() {
          const rows = data.slice(-Number(host.querySelector("select").value));
          const bars = host.querySelector("[data-admin-bars]");
          const body = host.querySelector("[data-admin-chart-data]");
          bars.replaceChildren();
          body.replaceChildren();
          const max = Math.max(...rows.map((r) => r[1]));
          rows.forEach(([month, value]) => {
            const column = node("div", undefined, "ds-admin-bar-column");
            const number = node("strong", value);
            const bar = node("span", undefined, "ds-admin-bar");
            const label = node("span", month);
            bar.style.setProperty("--bar-size", `${(value / max) * 100}%`);
            column.append(number, bar, label);
            bars.append(column);
            const tr = node("tr");
            tr.append(node("th", month), node("td", value));
            tr.firstChild.scope = "row";
            body.append(tr);
          });
          host.querySelector("[data-admin-chart-summary]").textContent =
            `최근 ${rows.length}개월 합계 ${rows.reduce((sum, r) => sum + r[1], 0)}개 · 최대 ${max}개`;
        }
        host.querySelector("select").addEventListener("change", draw);
        draw();
      }),
    );
    root.querySelectorAll("[data-admin-editor]").forEach((h) =>
      once(h, (host) =>
        host.querySelector("form").addEventListener("ds:form-valid", (e) => {
          const form = e.target;
          const name = form.elements.project.value.trim();
          const owner = form.elements.owner.value.trim();
          if (!name || !owner) {
            const input = !name ? form.elements.project : form.elements.owner;
            input.setCustomValidity("공백 없이 내용을 입력하세요.");
            input.reportValidity();
            input.addEventListener("input", () => input.setCustomValidity(""), { once: true });
            return;
          }
          const output = host.querySelector("[data-admin-editor-preview]");
          const dl = node("dl", undefined, "ds-description");
          output.replaceChildren(dl);
          [
            ["프로젝트", name],
            ["담당자", owner],
            ["설명", form.elements.description.value || "—"],
          ].forEach(([key, value]) => dl.append(node("dt", key), node("dd", value)));
          host.querySelector("[data-admin-status]").textContent = "현재 예제에 저장했습니다.";
          emit(host, "ds:admin-save", {
            name,
            owner,
            description: form.elements.description.value,
          });
        }),
      ),
    );
    root.querySelectorAll("[data-admin-sortable]").forEach((h) =>
      once(h, (host) =>
        host.addEventListener("click", (e) => {
          const control = e.target.closest("[data-admin-move]");
          if (!control || control.disabled) return;
          const li = control.closest("li");
          const list = li.parentElement;
          const delta = Number(control.dataset.adminMove);
          const other = delta === -1 ? li.previousElementSibling : li.nextElementSibling;
          if (!other) return;
          if (delta === -1) list.insertBefore(li, other);
          else list.insertBefore(other, li);
          [...list.children].forEach((item, i) => {
            item.querySelector('[data-admin-move="-1"]').disabled = i === 0;
            item.querySelector('[data-admin-move="1"]').disabled = i === list.children.length - 1;
          });
          (control.disabled ? li.querySelector(`[data-admin-move="${-delta}"]`) : control).focus();
          const order = [...list.children].map((item) => item.querySelector("strong").textContent);
          host.querySelector("[data-admin-status]").textContent =
            `${li.querySelector("strong").textContent} · ${[...list.children].indexOf(li) + 1}번째로 이동했습니다.`;
          emit(host, "ds:order-change", { order });
        }),
      ),
    );
    root.querySelectorAll("[data-admin-permissions]").forEach((h) =>
      once(h, (host) => {
        // 부모 권한 체크 상태 갱신
        function sync() {
          host.querySelectorAll("[data-admin-permission-all]").forEach((all) => {
            const boxes = [
              ...host.querySelectorAll(
                `[data-admin-permission="${all.dataset.adminPermissionAll}"]`,
              ),
            ];
            const checked = boxes.filter((c) => c.checked).length;
            all.checked = checked === boxes.length;
            all.indeterminate = checked > 0 && checked < boxes.length;
          });
        }
        sync();
        host.addEventListener("change", (e) => {
          if (e.target.matches("[data-admin-permission-all]"))
            host
              .querySelectorAll(
                `[data-admin-permission="${e.target.dataset.adminPermissionAll}"]:not(:disabled)`,
              )
              .forEach((c) => (c.checked = e.target.checked));
          sync();
          const values = [...host.querySelectorAll("[data-admin-permission]")].map((c) => ({
            role: c.dataset.adminPermission,
            name: c.getAttribute("aria-label"),
            allowed: c.checked,
          }));
          host.querySelector("[data-admin-status]").textContent = "로컬 권한 선택을 변경했습니다.";
          emit(host, "ds:permission-change", { values });
        });
      }),
    );
    root.querySelectorAll("[data-admin-transfer]").forEach((h) =>
      once(h, (host) => {
        const from = host.querySelector("[data-admin-transfer-from]");
        const to = host.querySelector("[data-admin-transfer-to]");
        // 이동 버튼 사용 가능 여부 갱신
        function sync() {
          host.querySelector("[data-admin-transfer-move=add]").disabled =
            !from.querySelector(":checked");
          host.querySelector("[data-admin-transfer-move=remove]").disabled =
            !to.querySelector(":checked");
          host.querySelector("[data-admin-assigned-count]").textContent = to.children.length;
        }
        host.addEventListener("change", sync);
        host.addEventListener("click", (e) => {
          const button = e.target.closest("[data-admin-transfer-move]");
          if (!button || button.disabled) return;
          const source = button.dataset.adminTransferMove === "add" ? from : to;
          const target = source === from ? to : from;
          const moved = [...source.querySelectorAll(":checked")];
          moved.forEach((c) => {
            c.checked = false;
            target.append(c.closest("label"));
          });
          [...target.children]
            .sort(
              (a, b) =>
                Number(a.querySelector("input").value) - Number(b.querySelector("input").value),
            )
            .forEach((n) => target.append(n));
          sync();
          const focus = source.querySelector("input") || target.querySelector("input");
          focus?.focus();
          host.querySelector("[data-admin-status]").textContent =
            `${moved.length}명 ${source === from ? "추가" : "제외"} · 배정 ${to.children.length}명`;
          emit(host, "ds:transfer-change", {
            assigned: [...to.querySelectorAll("input")].map((c) => c.value),
          });
        });
        sync();
      }),
    );
    root.querySelectorAll("[data-admin-json]").forEach((h) =>
      once(h, (host) => {
        const sample = {
          id: "project-128",
          name: "디자인 시스템",
          status: "active",
          owner: "김민수",
          tags: ["UI", "접근성"],
        };
        let compact = false;
        // JSON 표시 형식 갱신
        const draw = () =>
          (host.querySelector("code").textContent = JSON.stringify(sample, null, compact ? 0 : 2));
        draw();
        host.querySelector("[data-admin-json-format]").addEventListener("click", (e) => {
          compact = !compact;
          e.currentTarget.setAttribute("aria-pressed", String(compact));
          e.currentTarget.textContent = compact ? "들여쓰기 보기" : "간결하게 보기";
          draw();
        });
        host.querySelector("[data-admin-json-copy]").addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(host.querySelector("code").textContent);
            host.querySelector("[data-admin-status]").textContent = "JSON을 복사했습니다.";
          } catch {
            host.querySelector("[data-admin-status]").textContent =
              "복사할 수 없습니다. 코드 영역에서 직접 선택해 복사하세요.";
          }
        });
      }),
    );
    root.querySelectorAll("[data-admin-tree]").forEach((h) =>
      once(h, (host) =>
        host.addEventListener("click", (e) => {
          const item = e.target.closest("[data-admin-tree-item]");
          if (!item) return;
          host
            .querySelectorAll("[data-admin-tree-item]")
            .forEach((b) => b.setAttribute("aria-pressed", String(b === item)));
          host.querySelector("[data-admin-status]").textContent = `${item.textContent} 선택`;
        }),
      ),
    );
    root.querySelectorAll("[data-admin-command]").forEach((h) =>
      once(h, (host) => {
        const input = host.querySelector("[data-admin-command-query]");
        const links = [...host.querySelectorAll("[data-admin-command-link]")];
        const result = host.querySelector("[data-admin-command-status]");
        // 검색어에 맞는 관리자 명령 표시
        function search() {
          let count = 0;
          links.forEach((a) => {
            a.parentElement.hidden = !a.textContent.includes(input.value.trim());
            if (!a.parentElement.hidden) count++;
          });
          result.textContent = count ? `명령 ${count}개` : "일치하는 명령이 없습니다.";
        }
        input.addEventListener("input", search);
        search();
        host.addEventListener("keydown", (e) => {
          if (
            (e.ctrlKey || e.metaKey) &&
            e.key.toLowerCase() === "k" &&
            !host.querySelector("dialog").open
          ) {
            e.preventDefault();
            host.querySelector("[data-ui-layer-open]").click();
            return;
          }
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
          if (e.target === input && !["ArrowDown", "ArrowUp"].includes(e.key)) return;
          const visible = links.filter((a) => !a.parentElement.hidden);
          if (!visible.length) return;
          const index = visible.indexOf(document.activeElement);
          let next =
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? visible.length - 1
                : e.key === "ArrowDown"
                  ? (index + 1) % visible.length
                  : (index - 1 + visible.length) % visible.length;
          e.preventDefault();
          visible[next].focus();
        });
      }),
    );
    root.querySelectorAll("[data-admin-notifications]").forEach((h) =>
      once(h, (host) => {
        // 읽지 않은 알림 수 갱신
        function sync() {
          const unread = host.querySelectorAll("[data-admin-read]:not(:disabled)").length;
          host.querySelector("[data-admin-unread-count]").textContent = unread;
          host.querySelector("[data-admin-read-all]").disabled = !unread;
          host.querySelector("[data-admin-status]").textContent = `읽지 않은 알림 ${unread}개`;
        }
        // 알림을 읽음 상태로 표시
        const read = (b) => {
          b.disabled = true;
          b.textContent = "읽음";
          b.closest("li").querySelector("[data-admin-read-label]").textContent = "읽음";
        };
        host.addEventListener("click", (e) => {
          const b = e.target.closest("[data-admin-read]");
          if (b && !b.disabled) {
            read(b);
            sync();
          }
          if (e.target.closest("[data-admin-read-all]")) {
            host.querySelectorAll("[data-admin-read]").forEach(read);
            sync();
          }
        });
        sync();
      }),
    );
  }
  window.DSAdmin = {
    init,
    // 검증한 데이터로 표 갱신
    setRows(host, rows) {
      const state = tables.get(host);
      if (!state || state.edit || !Array.isArray(rows)) return false;
      const ids = new Set();
      if (
        rows.some(
          (r) =>
            !r ||
            typeof r.id !== "string" ||
            !r.id ||
            ids.has(r.id) ||
            !ids.add(r.id) ||
            !["name", "owner", "date"].every((key) => typeof r[key] === "string") ||
            !Object.hasOwn(names, r.status),
        )
      )
        return false;
      state.rows = rows.map((r) => ({ ...r }));
      state.selected.clear();
      state.page = 1;
      state.undo = null;
      const undo = host.querySelector("[data-admin-undo]");
      if (undo) undo.hidden = true;
      state.draw();
      return true;
    },
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => init());
  else init();
})();
