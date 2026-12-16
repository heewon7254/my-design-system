import "./SettingsToolbar.css";
import { devices, modes, scopes } from "../../../app/preferences";

export const scopeLabel = { client: "Client", admin: "Admin", compare: "Compare", common: "공통" };
// 대상 화면 배지 표시
export function ScopeBadge({ scope }) {
  return (
    <span className="docs-badge" data-badge={scope}>
      {scopeLabel[scope]}
    </span>
  );
}

const deviceLabel = { desktop: "Desktop", tablet: "Tablet · 768", mobile: "Mobile · 375" };
const modeLabel = { light: "Light", dark: "Dark" };

// 미리보기 설정 도구 모음 표시
export function SettingsToolbar({ settings, onSettingChange }) {
  return (
    <div className="docs-toolbar">
      <div className="docs-toolbar__controls">
        <div className="docs-segment" role="group" aria-label="프리뷰 스코프">
          {scopes.map((scope) => (
            <button
              key={scope}
              type="button"
              data-docs-scope={scope}
              aria-pressed={settings.scope === scope}
              className={settings.scope === scope ? "is-active" : undefined}
              onClick={() => onSettingChange("scope", scope)}
            >
              {scopeLabel[scope]}
            </button>
          ))}
        </div>
        <label>
          Device{" "}
          <select
            data-docs-device=""
            value={settings.device}
            onChange={(event) => onSettingChange("device", event.target.value)}
          >
            {devices.map((device) => (
              <option key={device} value={device}>
                {deviceLabel[device]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Mode{" "}
          <select
            data-docs-mode=""
            value={settings.mode}
            onChange={(event) => onSettingChange("mode", event.target.value)}
          >
            {modes.map((mode) => (
              <option key={mode} value={mode}>
                {modeLabel[mode]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <a className="docs-applied-theme" href="#color-selection" aria-label="적용된 테마 편집">
        <span>적용된 테마</span>
        <span
          className="docs-applied-swatch"
          aria-hidden="true"
          style={{ background: settings.brand }}
        />
        <output data-docs-brand-label="">{settings.brand.toUpperCase()}</output>
        <span className="docs-theme-edit">테마 편집 ↗</span>
      </a>
    </div>
  );
}
