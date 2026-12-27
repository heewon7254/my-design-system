// 예제 코드만 정리하고 실제 미리보기 마크업은 그대로 유지한다.
export function formatExampleHtml(source) {
  const template = document.createElement("template");
  template.innerHTML = source.trim();

  function indent(parent, depth) {
    const pad = "  ".repeat(depth);
    for (const child of Array.from(parent.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        child.data = child.data.replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g, "");
        if (!child.data) {
          child.remove();
          continue;
        }
      }
      if (depth || child.previousSibling) {
        parent.insertBefore(document.createTextNode("\n" + pad), child);
      }
      // 공백에 의미가 있는 내용과 텍스트만 있는 태그는 한 단위로 유지한다.
      if (child.children?.length && !child.matches("pre, code, textarea, script, style, title")) {
        indent(child, depth + 1);
        child.append("\n" + pad);
      }
    }
  }

  indent(template.content, 0);
  return template.innerHTML;
}
