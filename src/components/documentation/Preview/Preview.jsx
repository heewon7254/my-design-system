import "./Preview.css";
import { useEffect, useLayoutEffect, useRef } from "react";
import { CommonExample } from "./CommonExample";
import { ThemeScope } from "../../common/ThemeScope";
import { scopeLabel } from "../../navigation/SettingsToolbar/SettingsToolbar";

const reactExamples = new Set([
  "avatar",
  "badge",
  "breadcrumb",
  "button",
  "card",
  "date-picker",
  "form-layout",
  "input",
  "link",
  "modal",
  "pagination",
  "progress",
  "select",
  "selection",
  "table",
  "tabs",
  "textarea",
  "toast",
]);

// 미리보기 동작 초기화
function initializeExamples(section) {
  const apis = [
    window.DSForms,
    window.DSFeedback,
    window.DSLayers,
    window.DSClient,
    window.DSAdmin,
    window.DSDatePicker,
    window.DSAdvancedForms,
  ];
  apis.forEach((api) => api.init(section));
}

// 테마별 예제 미리보기 표시
export function Preview({ entry, settings, slot, markup, className }) {
  const host = useRef(null);
  const compare = settings.scope === "compare";
  useLayoutEffect(() => {
    initializeExamples(host.current);
  }, [settings]);
  useEffect(() => () => window.DSDatePicker.pruneDetached(), [settings]);
  return (
    <div
      {...{ [slot]: "" }}
      ref={host}
      className={[className, compare && "docs-compare"].filter(Boolean).join(" ") || undefined}
      onInput={(event) => {
        const input = event.target;
        if (input.matches("[data-layout-split]"))
          input
            .closest(".ds-stack")
            .querySelector(".ds-split")
            .style.setProperty("--ds-split-start", input.value + "%");
      }}
    >
      {(compare ? ["client", "admin"] : [settings.scope]).map((scope) => {
        if (entry.scope !== "common" && entry.scope !== scope) {
          return (
            <div key={scope} className="docs-preview-unavailable">
              {scopeLabel[scope]} · {scopeLabel[entry.scope]} 전용 컴포넌트예요.
            </div>
          );
        }
        const html = markup.replaceAll(
          "{{id}}",
          [entry.id, scope, slot.replace("data-", "")].join("-"),
        );
        return (
          <div
            className="docs-preview-frame"
            key={[scope, settings.device, settings.mode, settings.palette].join(":")}
          >
            <div className="docs-preview-label">
              {scopeLabel[scope]} · {settings.device} · {settings.mode}
            </div>
            <div className="docs-preview-scroll">
              <div
                className="docs-preview-canvas"
                data-color-mode={settings.mode}
                data-device={settings.device}
              >
                {reactExamples.has(entry.key) ? (
                  <ThemeScope scope={scope} className="docs-preview-content">
                    <CommonExample markup={html} />
                  </ThemeScope>
                ) : (
                  /* 독립 실행 예제와 동일한 HTML에 기존 동작을 연결합니다. */
                  <ThemeScope
                    scope={scope}
                    className="docs-preview-content"
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
