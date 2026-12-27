import { lazy, Suspense } from "react";
import "./Preview.css";
import { useDesignSystem } from "../../common/useDesignSystem";
import { CommonExample } from "./CommonExample";
import { ThemeScope } from "../../common/ThemeScope";
import { scopeLabel } from "../../navigation/SettingsToolbar/SettingsToolbar";

const SplitPane = lazy(() =>
  import("../../common/SplitPane").then(({ SplitPane }) => ({ default: SplitPane })),
);

const reactExamples = new Set([
  "split-layout",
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
  "chip-filter",
  "segmented",
  "search",
  "selection",
  "switch",
  "table",
  "tabs",
  "textarea",
  "toast",
]);

export function Preview({ entry, settings, slot, markup, className }) {
  const host = useDesignSystem(settings);
  const compare = settings.scope === "compare";
  return (
    <div
      {...{ [slot]: "" }}
      ref={host}
      className={[className, compare && "docs-compare"].filter(Boolean).join(" ") || undefined}
    >
      {(compare ? ["client", "admin"] : [settings.scope]).map((scope) => {
        if (entry.scope !== "common" && entry.scope !== scope) {
          return (
            <div key={scope} className="docs-preview-unavailable">
              {scopeLabel[scope]} · {scopeLabel[entry.scope]} 전용 컴포넌트예요.
            </div>
          );
        }
        const scopedPreview = slot === "data-layout-preview" && entry.implementation.previewByScope?.[scope];
        const html = (scopedPreview || markup).replaceAll(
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
                {entry.key === "split-pane" ? (
                  <ThemeScope scope={scope} className="docs-preview-content">
                    <Suspense fallback={<p role="status">패널을 불러오는 중입니다.</p>}>
                      <SplitPane label="목록 너비">
                        <div className="docs-layout-cell">목록</div>
                        <div className="docs-layout-cell">상세 내용</div>
                      </SplitPane>
                    </Suspense>
                  </ThemeScope>
                ) : reactExamples.has(entry.key) ? (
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
