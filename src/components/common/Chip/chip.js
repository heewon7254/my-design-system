// 문서와 독립 HTML에서 같은 제거 버튼과 키보드 포커스 동작을 사용한다.
(() => {
  function removable(text, label, remove) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ds-chip ds-chip--remove";
    button.setAttribute("aria-label", label);
    button.title = text;
    const span = document.createElement("span");
    span.textContent = text;
    button.append(span);
    button.addEventListener("click", remove);
    return button;
  }

  function render(host, entries, onRemove, fallback) {
    const list = host.querySelector("[data-chip-list]");
    const clear = host.querySelector("[data-chip-clear]");
    const empty = host.querySelector("[data-chip-empty]");
    if (empty) empty.hidden = entries.length > 0;
    else host.hidden = !entries.length;
    clear.hidden = !entries.length;
    function remove(key, index) {
      onRemove(key);
      (list.children[index] || list.lastElementChild || fallback).focus();
    }
    clear.onclick = () => remove(null, 0);
    list.replaceChildren(...entries.map(([key, text], index) =>
      removable(text, text + " 조건 해제", () => remove(key, index)),
    ));
  }

  window.DSChips = { removable, render };
})();
