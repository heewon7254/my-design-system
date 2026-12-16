import "./StatusColors.css";
import { CodeBlock } from "../../documentation/CodeBlock/CodeBlock";
import { contrast } from "../../../utils/color";
import { statusDefinitions, statusIconPaths, statusPalettes, statusSteps } from "./status-colors";

const roles = [
  ["아이콘", "icon", 50, "기준색"],
  ["텍스트", "text", 60, "어두운 색"],
  ["배경", "bg", 5, "연한 색"],
  ["테두리", "border", 10, "옅은 구분색"],
];

const palettes = Object.entries(statusPalettes);
const paletteStyles = Object.fromEntries(
  palettes.flatMap(([key, colors]) =>
    colors.map((color, index) => ["--ds-" + key + "-" + statusSteps[index], color]),
  ),
);
const paletteLines = palettes.flatMap(([key, colors]) => [
  "",
  "  /* " +
    statusDefinitions[key].label +
    " (" +
    key +
    "): " +
    statusDefinitions[key].usage +
    " */",
  ...colors.map((color, index) => "  --ds-" + key + "-" + statusSteps[index] + ": " + color + ";"),
]);
const roleLines = palettes.flatMap(([key]) => [
  "",
  "  /* " + statusDefinitions[key].label + " (" + key + ") */",
  ...roles.flatMap(([label, role, step, note]) => [
    "  /* " + label + ": " + note + " */",
    "  --ds-status-" + key + "-" + role + ": var(--ds-" + key + "-" + step + ");",
  ]),
  "  /* 기본 상태색: 텍스트 역할을 참조하는 공통 별칭 */",
  "  --ds-status-" + key + ": var(--ds-status-" + key + "-text);",
]);
const exportCss = [
  ":root {",
  "  /* 1. 단계별 상태 팔레트: 0 → 100은 밝은 색 → 어두운 색, 50은 기준색입니다. */",
  ...paletteLines,
  "}",
  "",
  ":root {",
  "  /* 2. 역할별 오버라이드: 위 팔레트를 참조해 아이콘·텍스트·배경·테두리에 적용합니다. */",
  ...roleLines,
  "}",
].join("\n");

// 상태 색상 카드 표시
function StatusCard({ kind, colors }) {
  const { label, sample, usage } = statusDefinitions[kind];
  // 상태 토큰 참조 생성
  const token = (role) => "var(--ds-status-" + kind + "-" + role + ")";
  return (
    <article className="status-card">
      <h3>
        {label} <span className="status-name">{kind}</span>
      </h3>
      <p>{usage}</p>
      <div className="status-palette-panel">
        <div className="status-palette">
          {colors.map((hex, index) => {
            const step = statusSteps[index];
            const foreground =
              contrast(hex, "#FFFFFF") > contrast(hex, "#000000") ? "#FFFFFF" : "#000000";
            const ratio = contrast(hex, foreground);
            return (
              <div
                key={step}
                className={"status-swatch" + (step === 50 ? " is-base" : "")}
                style={{ background: hex, color: foreground }}
                title={kind + "-" + step + " · " + hex}
              >
                <strong>{step}</strong>
                <span>{ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "—"}</span>
                <small>{hex}</small>
                {step === 50 && <em>base</em>}
              </div>
            );
          })}
        </div>
        <p className="status-palette-note">
          0 → 100 · 50 = 기준색 · AA / AAA는 각 칸에 표시된 글자색의 대비 기준
        </p>
      </div>
      <h4>기본 모드 · 팔레트에서 역할별 색상 조합</h4>
      <div className="status-preview-panel">
        <div
          className="status-example"
          style={{
            color: token("text"),
            background: token("bg"),
            border: "1px solid " + token("border"),
          }}
        >
          <span className="status-icon-slot" style={{ color: token("icon") }}>
            <b className="status-marker">1</b>
            <svg
              className="status-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d={statusIconPaths[kind]} />
            </svg>
          </span>
          <div>
            <strong>
              <span className="status-inline-marker">2</span>
              {label} 메시지
            </strong>
            <p>{sample}</p>
          </div>
          <span className="status-surface-markers">
            <b className="status-marker">3</b>
            <b className="status-marker">4</b>
          </span>
        </div>
      </div>
      <dl>
        {roles.map(([name, role, step], index) => (
          <div key={role}>
            <dt>
              <b className="status-marker">{index + 1}</b>
              {name}
            </dt>
            <dd>
              <span
                className="status-dot"
                style={{ background: "var(--ds-" + kind + "-" + step + ")" }}
              />
              <code>
                {kind}-{step}
              </code>
              <span>{colors[statusSteps.indexOf(step)]}</span>
            </dd>
          </div>
        ))}
      </dl>
      <code>--ds-status-{kind}</code>
    </article>
  );
}

// 상태 색상 문서 구성
export function StatusColors({ onCopy }) {
  return (
    <section className="studio-step status-section" id="status-colors">
      <p className="section-kicker">Status Colors</p>
      <h2 className="section-title">위험 · 성공 · 안내 · 주의</h2>
      <p className="studio-note">
        상태별로 0–100 단계의 팔레트를 준비하고, 그 안에서 아이콘(50) · 텍스트(60) · 배경(5) ·
        테두리(10)를 조합합니다. 아래 번호로 미리보기와 사용 토큰을 연결해 확인하세요. 상태 팔레트는
        브랜드 색상 추천과 별도로 유지합니다.
      </p>
      <div className="status-grid" data-status-grid="" style={paletteStyles}>
        {palettes.map(([kind, colors]) => (
          <StatusCard key={kind} kind={kind} colors={colors} />
        ))}
      </div>
      <CodeBlock id="status-css-code" collapsible onResult={onCopy}>
        <code data-status-css="">{exportCss}</code>
      </CodeBlock>
    </section>
  );
}
