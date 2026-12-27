export const appliedFilters = (showEmpty = false) => `<div class="ds-applied-filters" data-applied-filters${showEmpty ? "" : " hidden"}>
  <strong>선택한 조건</strong>
  <div class="ds-chip-list" data-chip-list></div>
  ${showEmpty ? '<span class="ds-help" data-chip-empty>선택한 조건이 없습니다.</span>' : ""}
  <button type="button" class="ds-button ds-button--sm ds-button--text" data-chip-clear hidden>전체 해제</button>
</div>`;
