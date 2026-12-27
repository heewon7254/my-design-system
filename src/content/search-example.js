// 예제 데이터로 각 검색 폼의 결과만 갱신합니다.
(() => {
  function update(form, filters) {
    const query = (filters.get("keyword") || "").trim().toLowerCase();
    const field = filters.get("field");
    const start = filters.get("start");
    const end = filters.get("end");
    const example = form.closest(".ds-search-example");
    const error = form.querySelector(".ds-search-error");
    if (error) error.textContent = "";
    if (start && end && start > end) {
      error.textContent = "종료일은 시작일 이후로 선택해 주세요.";
      form.querySelector(".ds-search-filters").hidden = false;
      syncToggle(form);
      form.elements.end.focus();
      return;
    }
    const owner = (filters.get("owner") || "").trim();
    const fields = ["team", "status", "type", "priority", "visibility", "device", "file"];
    let count = 0;
    for (const row of example.querySelectorAll("[data-project]")) {
      const item = JSON.parse(row.dataset.project);
      const text = field ? item[field] : item.title + " " + item.owner;
      const matches = text.toLowerCase().includes(query)
        && item.owner.includes(owner)
        && (!start || start <= item.date)
        && (!end || end >= item.date)
        && fields.every((key) => !filters.get(key) || filters.get(key) === item[key]);
      row.hidden = !matches;
      if (matches) count++;
    }
    example.querySelector(".ds-result-count strong").textContent = count.toLocaleString("ko-KR");
    example.querySelector("[data-search-empty]").hidden = count !== 0;
    const host = example.querySelector("[data-applied-filters]");
    if (!host) return;

    // 검색 당시의 조건만 변경해 편집 중인 다른 필드가 결과에 섞이지 않도록 한다.
    const entries = [];
    for (const [key, value] of filters) {
      if (!value.trim()) continue;
      const control = form.elements.namedItem(key);
      const label = control.getAttribute("aria-label") || control.closest("label").querySelector("span").textContent;
      entries.push([key, label + " · " + value.trim()]);
    }
    window.DSChips.render(host, entries, (key) => {
      if (key === null) return form.reset();
      filters.delete(key);
      form.elements.namedItem(key).value = "";
      update(form, filters);
      syncToggle(form);
    }, form.querySelector('[type="submit"]'));
  }

  function syncToggle(form, reset = false) {
    const button = form.querySelector("[data-search-toggle]");
    if (!button) return;
    const filters = form.querySelector(".ds-search-filters");
    const controls = filters.querySelectorAll("input, select");
    const active = reset ? 0 : [...controls].filter((control) => control.value.trim()).length;
    button.setAttribute("aria-expanded", String(!filters.hidden));
    button.querySelector("span").textContent = filters.hidden
      ? "필터 열기" + (active ? " (" + active + ")" : "")
      : "필터 닫기";
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-search-toggle]");
    if (!button) return;
    const filters = button.form.querySelector(".ds-search-filters");
    filters.hidden = !filters.hidden;
    syncToggle(button.form);
  });
  document.addEventListener("submit", (event) => {
    if (!event.target.matches("[data-search-example]")) return;
    event.preventDefault();
    update(event.target, new FormData(event.target));
  });
  document.addEventListener("reset", (event) => {
    if (!event.target.matches("[data-search-example]")) return;
    update(event.target, new FormData());
    syncToggle(event.target, true);
  });
})();
