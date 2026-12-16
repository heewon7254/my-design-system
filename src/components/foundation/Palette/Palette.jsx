import "./Palette.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { normalizeHex } from "../../../utils/color";
import { appliedPalette, paletteRoles } from "../../../app/preferences";
import {
  buildCss,
  generate,
  paletteDraft,
  presets,
  readDraft,
  roles,
  saveDraft,
  templateScales,
} from "./palette-model";
import { CodeBlock } from "../../documentation/CodeBlock/CodeBlock";
import { StatusColors } from "../StatusColors/StatusColors";

// 개별 색상 편집 카드 표시
function SeedCard({ hex, role, index, locked, onEdit, onLock, onRemove, canRemove }) {
  const [value, setValue] = useState(hex);
  const number = index + 1;
  const lockLabel = locked ? "클릭하여 고정 해제" : "클릭하여 고정";

  // 입력한 색상값 검증 및 반영
  function commit(event) {
    const input = event.currentTarget;
    const normalized = normalizeHex(input.value);
    if (!normalized) {
      input.setCustomValidity("HEX 형식으로 입력하세요. 예: #1D4ED8");
      input.reportValidity();
      return;
    }
    setValue(normalized);
    if (input.value !== hex) onEdit(normalized);
  }

  return (
    <div className={"seed-card" + (locked ? " is-locked" : "")}>
      <div className="seed-card__top">
        <strong>{role}</strong>
        <button
          type="button"
          className="seed-lock"
          data-lock={index}
          aria-pressed={locked}
          aria-label={
            "색상 " + number + ": " + (locked ? "고정 중" : "고정 해제 상태") + ", " + lockLabel
          }
          title={lockLabel}
          onClick={onLock}
        >
          <svg
            className="pin-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d={locked ? "M8 11V7a4 4 0 0 1 8 0v4" : "M8 11V7a4 4 0 0 1 7.5-2"} />
            <path d="M12 15v2" />
          </svg>
          <span>{locked ? "고정 중" : "고정 해제"}</span>
        </button>
      </div>
      <div className="seed-color-row">
        <input
          className="seed-picker"
          type="color"
          value={hex}
          data-seed-color={index}
          aria-label={"색상 " + number + " 선택"}
          title="클릭하여 색상 변경"
          onChange={(event) => onEdit(normalizeHex(event.target.value))}
        />
        <label className="seed-hex-field">
          <span>HEX</span>
          <input
            className="seed-hex"
            value={value}
            maxLength={7}
            data-seed-hex={index}
            aria-label={"색상 " + number + " HEX"}
            spellCheck={false}
            onChange={(event) => {
              event.target.setCustomValidity("");
              setValue(event.target.value);
            }}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
        </label>
        <button
          type="button"
          className="seed-remove"
          data-remove={index}
          aria-label={"색상 " + number + " 삭제"}
          disabled={!canRemove}
          onClick={onRemove}
        >
          삭제
        </button>
      </div>
    </div>
  );
}

// 추천 팔레트 선택 카드 표시
function PaletteTemplate({ colors, locked, preset, index, active, onSelect }) {
  return (
    <button
      type="button"
      className={"template-card" + (active ? " is-selected" : "")}
      data-template={index}
      aria-pressed={active}
      onClick={onSelect}
    >
      <span className="template-card__heading">
        <span className="template-card__intro">
          <span className="template-card__title">
            <strong>{preset.name}</strong>
          </span>
          <span className="template-description">{preset.note}</span>
        </span>
        <span className="template-apply-label">{active ? "선택됨" : "선택"}</span>
      </span>
      <span className="template-scales">
        {templateScales(colors).map((scale) => (
          <span className="template-scale" data-scale={scale.name} key={scale.name}>
            <span className="template-scale__heading">
              <strong>{scale.name}</strong>
              <span>{scale.gray ? "자동 추가" : locked[scale.index].locked ? "고정" : "추천"}</span>
            </span>
            <span className="template-scale__steps">
              {scale.colors.map(({ hex, step }) => (
                <span
                  className="template-tone"
                  data-step={step}
                  data-hex={hex}
                  style={{ background: hex }}
                  key={step}
                  title={scale.name + "-" + step + " · " + hex}
                  aria-hidden="true"
                />
              ))}
            </span>
          </span>
        ))}
      </span>
    </button>
  );
}

const brandTokens = [
  ["--ds-color-action", "UI tone"],
  ["--ds-color-hover", "Hover"],
  ["--ds-color-active", "Active"],
  ["--ds-color-subtle", "Subtle"],
  ["--ds-color-border", "Border"],
  ["--ds-color-focus", "Focus"],
  ["--ds-color-link", "Link"],
  ["--ds-chart-1", "Chart 1"],
];
const fixedTokens = [
  ["--ds-status-success", "✓ 성공"],
  ["--ds-status-warning", "! 주의"],
  ["--ds-status-danger", "× 오류"],
  ["--ds-status-info", "i 정보"],
  ...[2, 3, 4, 5].map((number) => ["--ds-chart-" + number, "Chart " + number]),
];

// 토큰별 색상 견본 표시
function TokenSwatches({ title, tokens }) {
  return (
    <div>
      <h4>{title}</h4>
      {tokens.map(([token, label]) => (
        <div key={token} className="docs-swatch">
          <span style={{ background: "var(" + token + ")" }} aria-hidden="true" />
          <div>
            {label}
            <code>{token}</code>
          </div>
        </div>
      ))}
    </div>
  );
}

// 토큰 색상 비교 영역 표시
function ColorComparison({ colors, mode }) {
  const previewStyle = Object.fromEntries(
    Object.entries(paletteRoles(colors)).map(([role, value]) => ["--ds-color-" + role, value]),
  );
  const swatches = roles(colors)
    .slice(0, 3)
    .map(({ role }) => ["--ds-color-" + role.toLowerCase(), role]);
  return (
    <section className="docs-block docs-color-comparison">
      <h3>미리보기 토큰 · 브랜드 파생 / 고정 의미 색상</h3>
      <p>
        Palette에서 선택 중인 조합을 보여줍니다. 브랜드 파생 토큰만 선택에 연동되고, 의미 색상과
        차트 2~5는 독립적으로 유지됩니다. 전체 문서에는 테마 적용 후 반영됩니다.
      </p>
      <div data-color-comparison="" data-color-mode={mode} style={previewStyle}>
        <TokenSwatches title="브랜드 변경에 연동" tokens={[...swatches, ...brandTokens]} />
        <TokenSwatches title="브랜드와 독립" tokens={fixedTokens} />
      </div>
    </section>
  );
}

// 팔레트 편집 화면 구성
export function Palette({ visible, settings, onApply, showToast }) {
  const [draft, setDraft] = useState(() => readDraft(appliedPalette(settings)));
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);
  const studio = useRef(null);
  const templates = useMemo(() => generate(draft), [draft]);
  const colors = templates[draft.selected];
  const appliedCss = useMemo(() => buildCss(appliedPalette(settings)), [settings.palette]);
  useEffect(() => saveDraft(draft), [draft]);

  // 팔레트 초안 교체
  function changeDraft(next) {
    setDraft(next);
    setMessage("");
    setRevision((value) => value + 1);
  }
  // 초안의 개별 색상 수정
  function editColor(index, color) {
    setDraft((current) => ({
      ...current,
      colors: current.colors.map((entry, i) => (i === index ? color : entry)),
    }));
    setMessage("");
  }
  // 팔레트에 새 색상 추가
  function addColor() {
    changeDraft({ ...draft, colors: [...draft.colors, { hex: "#94A3B8", locked: false }] });
  }
  // 추천 팔레트 다시 생성
  function regenerate() {
    if (draft.colors.every((color) => color.locked)) {
      showToast("모든 색이 고정되어 있어요. 추천하려면 색 하나의 고정을 해제하세요.");
      return;
    }
    changeDraft({ ...draft, generation: draft.generation + 1 });
  }
  // 초안을 문서 테마로 적용
  function apply() {
    const invalid = Array.from(studio.current.querySelectorAll("[data-seed-hex]")).find(
      (input) => !normalizeHex(input.value),
    );
    if (invalid) {
      invalid.setCustomValidity("올바른 HEX 색상을 입력하세요.");
      invalid.reportValidity();
      return;
    }
    if (onApply(colors))
      setMessage(
        "선택한 테마를 전체 문서에 적용했습니다. 상단의 적용된 테마에서 확인할 수 있습니다.",
      );
  }
  // 팔레트 초안을 적용된 색으로 복원
  function reset() {
    changeDraft(paletteDraft(appliedPalette(settings)));
    setMessage("편집 내용을 적용된 테마로 되돌렸습니다.");
  }
  // 복사 결과 알림
  const copyResult = (ok) =>
    showToast(ok ? "복사했습니다" : "복사할 수 없습니다. 아래 CSS를 직접 선택해 복사하세요.");

  return (
    <>
      {createPortal(<style id="ds-selected-palette">{appliedCss}</style>, document.head)}
      <section ref={studio} className="section palette-studio" id="color" hidden={!visible}>
        <div className="color-overview">
          <p className="section-kicker">개요</p>
          <h2 className="section-title">색상을 선택하고, 미리 본 뒤 테마로 적용하세요</h2>
          <p className="section-description">
            Primary 하나로 테마를 만들거나 보조색을 추가할 수 있습니다. Gray 팔레트는 자동으로
            생성됩니다. 편집 내용은 이 페이지에서 미리 볼 수 있으며, ‘선택한 테마 적용’을 눌러야
            전체 문서와 상단의 적용된 테마에 반영됩니다. 배경·본문은 Light/Dark 모드가, 크기·간격은
            Client/Admin 스코프가 결정합니다. 선택한 원색은 보존하고, 버튼·선택 표시에는 화면 모드와
            대비에 맞게 보정한 UI 강조색을 사용합니다.
          </p>
        </div>
        <div className="studio-overview">
          <div className="studio-step" id="color-selection">
            <div className="studio-heading">
              <div>
                <span className="step-number">01</span>
                <h3>색상 조합 만들기</h3>
              </div>
              <div className="studio-actions studio-actions--heading">
                <button
                  type="button"
                  className="studio-button"
                  data-add-color=""
                  disabled={draft.colors.length === 6}
                  onClick={addColor}
                >
                  + 색상 추가 ({draft.colors.length}/6)
                </button>
              </div>
            </div>
            <p className="studio-note">
              색상 칩을 클릭하거나 HEX 값을 입력해 변경하세요. 직접 바꾼 색은 자동으로 고정됩니다.
              ‘고정 중’ 또는 ‘고정 해제’를 클릭해 상태를 전환할 수 있으며, 최대 6색까지 구성할 수
              있습니다.
            </p>
            <p className="studio-note seed-role-guide">
              배경·본문·테두리는 모드 토큰을 사용합니다. 성공·주의·오류·정보 색상과 차트 2~5는
              브랜드와 독립적으로 유지됩니다.
            </p>
            <div className="seed-grid" data-seed-grid="">
              {roles(colors).map(({ hex, role, index }) => (
                <SeedCard
                  key={index + ":" + hex + ":" + revision}
                  hex={hex}
                  role={role}
                  index={index}
                  locked={draft.colors[index].locked}
                  onLock={() => editColor(index, { hex, locked: !draft.colors[index].locked })}
                  onEdit={(value) => editColor(index, { hex: value, locked: true })}
                  onRemove={() =>
                    changeDraft({ ...draft, colors: draft.colors.filter((_, i) => i !== index) })
                  }
                  canRemove={draft.colors.length > 1}
                />
              ))}
            </div>
            <div className="template-section" id="color-templates">
              <div className="studio-actions studio-actions--recommend">
                <div className="recommend-info">
                  <svg
                    className="recommend-info__icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v6M12 7h.01" />
                  </svg>
                  <p className="studio-note studio-note--blue" id="recommend-note">
                    고정한 색은 유지하고, 추천 후보 전체를 새로 만듭니다. 현재 선택한 템플릿의 새
                    조합은 미리보기에 즉시 반영됩니다.
                  </p>
                </div>
                <button
                  type="button"
                  className="studio-button studio-button--primary"
                  data-regenerate=""
                  onClick={regenerate}
                  aria-describedby="recommend-note"
                >
                  <svg
                    className="recommend-button-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 7v5h-5M4 17v-5h5" />
                    <path d="M6 7a7 7 0 0 1 12-1l2 3M4 15l2 3a7 7 0 0 0 12-1" />
                  </svg>
                  새 조합 추천
                </button>
              </div>
              <p className="template-rule">
                왼쪽 10 → 오른쪽 100 · 원본 색은 60 · Gray는 자동 추가
              </p>
              <div className="template-grid" data-template-grid="">
                {templates.map((palette, index) => (
                  <PaletteTemplate
                    key={presets[index].name}
                    colors={palette}
                    locked={draft.colors}
                    preset={presets[index]}
                    index={index}
                    active={draft.selected === index}
                    onSelect={() => changeDraft({ ...draft, selected: index })}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        <section className="studio-step palette-review" id="palette-review">
          <div className="palette-apply-row">
            <button
              type="button"
              className="studio-button studio-button--primary"
              data-apply-palette=""
              onClick={apply}
            >
              선택한 테마 적용
            </button>
            <button type="button" className="studio-button" data-reset-palette="" onClick={reset}>
              적용된 테마로 되돌리기
            </button>
          </div>
          <p className="studio-note" data-palette-apply-status="" role="status">
            {message}
          </p>
        </section>
        <ColorComparison colors={colors} mode={settings.mode} />
        <div className="studio-step" id="color-tokens">
          <div className="studio-heading">
            <div>
              <span className="step-number">02</span>
              <h3>미리보기 테마 · 색상 단계 &amp; CSS 토큰</h3>
            </div>
          </div>
          <p className="studio-note">
            현재 편집 중인 조합의 CSS입니다. 복사만으로 문서 테마가 바뀌지는 않습니다. tokens.css →
            components.css → theme.css 다음에 적용하세요.
          </p>
          <CodeBlock id="palette-css-code" collapsible onResult={copyResult}>
            <code data-studio-css="">{buildCss(colors)}</code>
          </CodeBlock>
        </div>
        <StatusColors onCopy={copyResult} />
      </section>
    </>
  );
}
