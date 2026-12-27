import "./CodeBlock.css";
import { useEffect, useId, useRef, useState } from "react";

// 텍스트를 클립보드에 기록
export async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.style.position = "fixed";
  field.style.opacity = "0";
  field.readOnly = true;
  document.body.append(field);
  try {
    field.select();
    if (!document.execCommand("copy")) throw new Error("Clipboard unavailable");
  } finally {
    field.remove();
  }
}

// 복사 상태와 완료 피드백 관리
function useCopy(text, onResult) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  // 복사 동작 실행
  async function handleCopy() {
    try {
      await copyText(typeof text === "function" ? text() : text);
      clearTimeout(timer.current);
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 1200);
      onResult?.(true);
    } catch {
      onResult?.(false);
    }
  }
  return { copied, handleCopy };
}

// 코드 복사 아이콘 버튼 표시
export function CopyButton({ text, onResult, ...props }) {
  const { copied, handleCopy } = useCopy(text, onResult);
  const label = copied ? "복사 완료" : "코드 복사";
  return (
    <button
      type="button"
      className="code-copy-button"
      onClick={handleCopy}
      aria-label={label}
      data-tooltip={label}
      {...props}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {copied ? (
          <path d="m5 12 4 4L19 6" />
        ) : (
          <>
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
          </>
        )}
      </svg>
    </button>
  );
}

// 복사 가능한 코드 영역 표시
export function CodeBlock({ children, collapsible, onResult, ...props }) {
  const generatedId = useId();
  const id = props.id || generatedId;
  const [expanded, setExpanded] = useState(false);
  const shell = useRef(null);
  const block = useRef(null);
  // 코드 영역 펼침 상태 전환
  function toggle() {
    if (expanded) {
      if (shell.current.getBoundingClientRect().top < 0)
        shell.current.scrollIntoView({ behavior: "instant" });
      block.current.scrollTop = 0;
    }
    setExpanded(!expanded);
  }
  const copy = (
    <CopyButton
      data-copy-block=""
      text={() => block.current.querySelector("code").textContent.trim()}
      onResult={onResult}
    />
  );
  return (
    <div ref={shell} className={collapsible ? "code-shell code-shell--collapsible" : "code-shell"}>
      {collapsible && (
        <div className="code-toolbar">
          <button
            type="button"
            className="studio-button code-expand-button"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={toggle}
          >
            {expanded ? "접기" : "펼치기"}
          </button>
          {copy}
        </div>
      )}
      <pre
        {...props}
        ref={block}
        id={id}
        className={expanded ? "code-block is-expanded" : "code-block"}
        data-code-collapsible={collapsible ? "" : undefined}
      >
        {children}
      </pre>
      {!collapsible && copy}
    </div>
  );
}

// 예제 코드 탭 표시
export function ExampleTabs({ id, label, title, examples }) {
  const [active, setActive] = useState(0);
  const [message, setMessage] = useState("");
  const tabList = useRef(null);
  // 키보드로 코드 탭 이동
  function navigate(event, index) {
    const last = examples.length - 1;
    const destinations = {
      Home: 0,
      End: last,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabList.current.children[next].focus();
  }
  return (
    <section className="docs-block">
      <h2>{title}</h2>
      <div className="docs-code-tabs" role="tablist" aria-label={label + " 코드"} ref={tabList}>
        {examples.map(([name], index) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={id + "-code-" + index + "-tab"}
            aria-controls={id + "-code-" + index}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            data-code-tab=""
            onClick={() => setActive(index)}
            onKeyDown={(event) => navigate(event, index)}
          >
            {name}
          </button>
        ))}
      </div>
      {examples.map(([name, code], index) => (
        <div
          key={name}
          className="docs-code-panel code-shell"
          data-code-language={name}
          id={id + "-code-" + index}
          role="tabpanel"
          aria-labelledby={id + "-code-" + index + "-tab"}
          hidden={index !== active}
        >
          <pre className="docs-code code-block" tabIndex={0}>
            <code>{code}</code>
          </pre>
          <CopyButton
            data-docs-copy=""
            text={code}
            onResult={(ok) =>
              setMessage(
                ok
                  ? "코드를 복사했습니다."
                  : "자동 복사를 사용할 수 없습니다. 코드 영역을 선택해 복사하세요.",
              )
            }
          />
        </div>
      ))}
      <p className="docs-copy-result" role="status">
        {message}
      </p>
    </section>
  );
}

// 토큰값 복사 버튼 표시
export function CopyValueButton({ value, onResult, className = "copy-btn", ...props }) {
  const { copied, handleCopy } = useCopy(value, onResult);
  return (
    <button
      type="button"
      className={className}
      data-copy-value={value}
      onClick={handleCopy}
      {...props}
    >
      {copied ? "완료" : "복사"}
    </button>
  );
}
