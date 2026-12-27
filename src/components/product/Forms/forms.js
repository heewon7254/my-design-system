/* 폼 검증과 상태를 브라우저에서 처리합니다. */
// 입력 검증 이벤트 연결
(() => {
  "use strict";
  let sequence = 0;
  const busy = new WeakMap();
  const errors = new WeakMap();
  const partialInputs = new WeakSet();
  // 작업 진행 상태 설정
  function setLoading(button, loading) {
    if (loading && !busy.has(button)) {
      busy.set(button, {
        busy: button.getAttribute("aria-busy"),
        disabled: button.getAttribute("aria-disabled"),
      });
      button.setAttribute("aria-busy", "true");
      button.setAttribute("aria-disabled", "true");
    } else if (!loading && busy.has(button)) {
      const original = busy.get(button);
      for (const [attr, value] of [
        ["aria-busy", original.busy],
        ["aria-disabled", original.disabled],
      ]) {
        if (value === null) button.removeAttribute(attr);
        else button.setAttribute(attr, value);
      }
      busy.delete(button);
    }
  }
  // 입력 오류 표시 제거
  function clearError(field) {
    const error = errors.get(field);
    if (!error) return;
    error.node.remove();
    if (error.description === null) field.removeAttribute("aria-describedby");
    else field.setAttribute("aria-describedby", error.description);
    if (error.invalid === null) field.removeAttribute("aria-invalid");
    else field.setAttribute("aria-invalid", error.invalid);
    errors.delete(field);
  }
  // 필드 이름 확인
  function label(field) {
    return (
      field.dataset.dsLabel ||
      field.labels?.[0]?.querySelector("span")?.textContent.trim() ||
      field.labels?.[0]?.textContent.trim() ||
      field.name ||
      "입력값"
    );
  }
  // 필드 값 검증
  function validate(form, focus) {
    const fields = Array.from(form.elements).filter((field) => field.willValidate);
    const invalid = [];
    for (const field of fields) {
      clearError(field);
      if (field.validity.valid) continue;
      if (!field.id) field.id = `ds-field-${++sequence}`;
      const message = field.validity.valueMissing
        ? `${label(field)} 항목을 입력하거나 선택하세요.`
        : field.validity.typeMismatch
          ? `${label(field)} 형식을 확인하세요.`
          : field.validationMessage;
      const node = document.createElement("p");
      node.className = "ds-help ds-help--error";
      node.id = `ds-error-${++sequence}`;
      node.textContent = message;
      errors.set(field, {
        node,
        description: field.getAttribute("aria-describedby"),
        invalid: field.getAttribute("aria-invalid"),
      });
      field.setAttribute("aria-invalid", "true");
      field.setAttribute(
        "aria-describedby",
        [field.getAttribute("aria-describedby"), node.id].filter(Boolean).join(" "),
      );
      const control = field.closest(".ds-date-input, .ds-check") || field;
      control.after(node);
      invalid.push({ field, message });
    }
    if (invalid.length && focus) invalid[0].field.focus();
    return invalid.length === 0;
  }
  // 입력 글자 수 갱신
  function count(input) {
    const output = input.closest(".ds-field")?.querySelector("[data-ds-count]");
    if (output) output.textContent = `${input.value.length} / ${input.maxLength}자`;
  }
  // 컴포넌트 동작 초기화
  function init(container = document) {
    if (container.matches?.("[data-ds-validate]")) container.noValidate = true;
    container.querySelectorAll("[data-ds-validate]").forEach((form) => {
      form.noValidate = true;
    });
    container.querySelectorAll("[data-ds-counter]").forEach(count);
    container.querySelectorAll("[data-ds-indeterminate]").forEach((input) => {
      if (!partialInputs.has(input)) {
        input.indeterminate = true;
        partialInputs.add(input);
      }
    });
  }
  document.addEventListener(
    "click",
    (event) => {
      const button = event.target.closest(".ds-button");
      if (!button) return;
      if (button.matches('[aria-disabled="true"],:disabled')) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      if (button.hasAttribute("data-ds-demo-loading")) {
        setLoading(button, true);
        setTimeout(() => {
          setLoading(button, false);
          const result = button
            .closest(".docs-preview-content, main")
            ?.querySelector("[data-ds-loading-result]");
          if (result) result.textContent = "로딩 예제가 완료되었습니다.";
        }, 1000);
      }
    },
    true,
  );
  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!form.matches("[data-ds-validate]")) return;
    event.preventDefault();
    form.dataset.dsValidated = "true";
    const result = form.querySelector("[data-ds-form-result]");
    const valid = validate(form, true);
    if (result) result.textContent = valid ? "입력값이 유효합니다." : "";
    if (valid) form.dispatchEvent(new CustomEvent("ds:form-valid", { bubbles: true }));
  });
  document.addEventListener("input", (event) => {
    const field = event.target;
    if (field.matches("[data-ds-counter]")) count(field);
    const form = field.closest("[data-ds-validate]");
    if (form?.dataset.dsValidated) validate(form, false);
    if (form) {
      const result = form.querySelector("[data-ds-form-result]");
      if (result) result.textContent = "";
    }
  });
  document.addEventListener("change", (event) => {
    const form = event.target.closest("[data-ds-validate]");
    if (form?.dataset.dsValidated) validate(form, false);
  });
  document.addEventListener("reset", (event) => {
    const form = event.target;
    if (!form.matches("[data-ds-validate]")) return;
    setTimeout(() => {
      if (event.defaultPrevented) return;
      Array.from(form.elements).forEach(clearError);
      delete form.dataset.dsValidated;
      const result = form.querySelector("[data-ds-form-result]");
      if (result) result.textContent = "";
      form.querySelectorAll("[data-ds-counter]").forEach(count);
    }, 0);
  });
  window.DSForms = { init, setLoading };
  init();
})();
