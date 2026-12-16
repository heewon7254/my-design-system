import { ThemeScope } from "../../components/common/ThemeScope";
import { Preview } from "../../components/documentation/Preview/Preview";
import "./Guide.css";
import "./Documentation.css";
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import parse, { domToReact } from "html-react-parser";
import { codeExamplesFor, entries, guides } from "../../content/catalog";
import { CopyValueButton, ExampleTabs } from "../../components/documentation/CodeBlock/CodeBlock";
import { bindGuideExamples } from "./guide-examples";
import { portfolios } from "./portfolios";
import {
  ScopeBadge,
  scopeLabel,
} from "../../components/navigation/SettingsToolbar/SettingsToolbar";

const previewSlots = {
  // 기본 미리보기 마크업 선택
  "data-layout-preview": (item) => item.preview || item.markup,
  // 변형 미리보기 마크업 선택
  "data-layout-variants": (item) => item.variant,
  // 상태 미리보기 마크업 선택
  "data-core-states": (item) => item.states,
};

// 미리보기 토큰값 표 표시
function TokenUsage({ entry, settings, clientOnly }) {
  const host = useRef(null);
  const scopes = clientOnly ? ["client"] : ["client", "admin"];
  const [values, setValues] = useState([]);
  useLayoutEffect(() => {
    const root = host.current.closest(".docs-page");
    const styles = scopes.map((scope) => {
      const panel = root.querySelector("[data-layout-preview] ." + scope + "-theme");
      return panel && getComputedStyle(panel);
    });
    setValues(
      entry.implementation.tokens.map((token) =>
        styles.map((style) =>
          style
            ? style.getPropertyValue(token).trim() || (token === "--ds-split-start" ? "40%" : "—")
            : "—",
        ),
      ),
    );
  }, [entry, settings, clientOnly]);
  return (
    <div ref={host} data-token-usage={clientOnly ? "client" : ""} className="table-wrap">
      <table className="token-table">
        <thead>
          <tr>
            <th scope="col">토큰</th>
            {scopes.map((scope) => (
              <th scope="col" key={scope}>
                {scopeLabel[scope]} 현재값
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entry.implementation.tokens.map((token, index) => (
            <tr key={token}>
              <td>{token}</td>
              {values[index]?.map((value, column) => (
                <td key={scopes[column]}>
                  {CSS.supports("background-color", value) && (
                    <span
                      className="docs-token-swatch"
                      aria-hidden="true"
                      style={{ backgroundColor: value }}
                    />
                  )}
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 문서 페이지 틀 표시
function DocPage({ id, title, description, category, scope, status, hidden, section, children }) {
  return (
    <section ref={section} className="section docs-page" id={id} data-page={id} hidden={hidden}>
      <div className="breadcrumb">
        {scope ? (
          <>
            <span>{category}</span>
            <span aria-hidden="true">/</span>
            <strong>{title}</strong>
          </>
        ) : (
          title
        )}
      </div>
      <div className="docs-title-row">
        <h1>{title}</h1>
        {scope && <ScopeBadge scope={scope} />}
        <span className="docs-status" data-status={status.toLowerCase()}>
          {status}
        </span>
      </div>
      <p className="docs-lead">{description}</p>
      {children}
    </section>
  );
}

const pending = entries.filter((entry) => !entry.implementation);

// 가이드 예제 코드 표시
function GuideCode({ code }) {
  const [message, setMessage] = useState("");
  return (
    <section className="docs-block">
      <div className="docs-code-panel">
        <pre className="docs-code">
          <code>{code}</code>
        </pre>
        <CopyValueButton
          className="docs-control"
          data-docs-copy=""
          value={code}
          onResult={(ok) =>
            setMessage(
              ok
                ? "코드를 복사했습니다."
                : "자동 복사를 사용할 수 없습니다. 코드 영역을 선택해 복사하세요.",
            )
          }
        />
      </div>
      <p role="status">{message}</p>
    </section>
  );
}

// 테마별 가이드 미리보기 표시
function GuideFrames({ canvas, settings }) {
  const scopes = settings.scope === "compare" ? ["client", "admin"] : [settings.scope];
  const scope = canvas.children.find((child) =>
    Object.hasOwn(child.attribs || {}, "data-guide-scope"),
  );
  const content = domToReact(scope.children);
  return scopes.map((value, index) => (
    <div
      key={value}
      className="docs-preview-frame"
      data-guide-compare={index === 1 ? "" : undefined}
    >
      <div className="docs-preview-scroll">
        <div
          className="docs-preview-canvas"
          data-guide-canvas=""
          data-color-mode={settings.mode}
          data-device={settings.device}
        >
          <ThemeScope scope={value} className="docs-preview-content" data-guide-scope="">
            {content}
          </ThemeScope>
        </div>
      </div>
    </div>
  ));
}

// 가이드 문서 렌더링
const GuidePage = memo(function GuidePage({ guide, hidden, settings }) {
  const section = useRef(null);
  useLayoutEffect(() => bindGuideExamples(section.current), []);
  useLayoutEffect(() => window.DSForms.init(section.current), [settings.scope]);
  const body = useMemo(
    () =>
      parse(guide.body, {
        // HTML 요소를 컴포넌트로 변환
        replace(node) {
          const attrs = node.attribs || {};
          if ("data-planned-inventory" in attrs) {
            return (
              <ul data-planned-inventory="">
                {pending.length ? (
                  pending.map((entry) => (
                    <li key={entry.id}>
                      <a href={"#" + entry.id}>{entry.title}</a> · 준비 중
                    </li>
                  ))
                ) : (
                  <li>준비 중인 항목이 없습니다.</li>
                )}
              </ul>
            );
          }
          const panel =
            node.name === "section" &&
            node.children.find((child) => child.attribs?.class === "docs-code-panel");
          const code =
            panel &&
            panel.children
              .find((child) => child.name === "pre")
              ?.children.find((child) => child.name === "code");
          if (code) return <GuideCode code={code.children.map((child) => child.data).join("")} />;
          if (attrs.class === "docs-preview-frame") {
            const scroll = node.children.find(
              (child) => child.attribs?.class === "docs-preview-scroll",
            );
            const canvas = scroll?.children.find((child) =>
              Object.hasOwn(child.attribs || {}, "data-guide-canvas"),
            );
            if (canvas) return <GuideFrames canvas={canvas} settings={settings} />;
          }
        },
      }),
    [guide, settings],
  );
  return (
    <DocPage {...guide} section={section} hidden={hidden}>
      {body}
    </DocPage>
  );
});

// 문서 본문 구역 표시
function DocBlock({ title, children, hidden }) {
  return (
    <section className="docs-block" hidden={hidden}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

const scopeRows = [
  ["기본 글자", "16px", "14px"],
  ["간격 단위", "8px", "4px"],
  ["Control sm / md / lg", "36 / 44 / 52px", "28 / 36 / 44px"],
  ["Card / Box radius", "16px", "8px"],
  ["Control radius", "8px", "4px"],
  ["Elevation", "shadow-md", "shadow-sm"],
];

// 테마별 크기 표 표시
function ScopeComparison() {
  return (
    <DocBlock title="5. 스코프별 스케일 비교">
      <div className="table-wrap">
        <table className="token-table">
          <thead>
            <tr>
              <th scope="col">토큰 / 속성</th>
              <th scope="col">Client</th>
              <th scope="col">Admin</th>
            </tr>
          </thead>
          <tbody>
            {scopeRows.map(([label, client, admin]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{client}</td>
                <td>{admin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="docs-note">
        컨트롤 높이는 입력·버튼의 공통 브리지 기준입니다. 터치 기기에서는 최소 44px을 보장합니다.
        링크와 정적 레이아웃에는 고정 높이를 부여하지 않습니다.
      </p>
    </DocBlock>
  );
}

// 미리보기 표시 여부 결정
function DemoSlot({ entry, settings, slot, className, mismatch }) {
  const markup = previewSlots[slot](entry.implementation);
  if (!markup || mismatch) return <div {...{ [slot]: "" }} className={className} />;
  return (
    <Preview entry={entry} settings={settings} slot={slot} className={className} markup={markup} />
  );
}

// 구성 예시와 코드 표시
function Portfolio({ portfolio, demo, mismatch, tokens, examples }) {
  const [overview, states] = portfolio.previewSlots;
  return (
    <>
      <DocBlock title={portfolio.title} hidden={Boolean(overview) && mismatch}>
        {portfolio.overview}
        {overview && <DemoSlot {...demo} {...overview} />}
      </DocBlock>
      <DocBlock title="2. 상태 및 접근성 설계" hidden={Boolean(states) && mismatch}>
        {portfolio.accessibility}
        {states && <DemoSlot {...demo} {...states} />}
      </DocBlock>
      <DocBlock title="3. 사용한 변수">{tokens}</DocBlock>
      {examples}
    </>
  );
}

// 컴포넌트 문서 본문 표시
function ComponentContent({ entry, settings, mismatch }) {
  const item = entry.implementation;
  const { title, codeExamples } = codeExamplesFor(entry);
  const examples = (
    <ExampleTabs id={entry.id} label={entry.title} title={title} examples={codeExamples} />
  );
  const tokens = (
    <TokenUsage
      entry={entry}
      settings={settings}
      clientOnly={entry.key === "fab" || entry.key === "back-to-top"}
    />
  );
  const demo = { entry, settings, mismatch };
  const portfolio = portfolios[entry.key];
  if (portfolio) return <Portfolio {...{ portfolio, demo, mismatch, tokens, examples }} />;

  const stateGuide =
    item.stateGuide ||
    (entry.key === "split-pane"
      ? "너비 슬라이더는 Tab으로 초점을 옮기고 방향키로 조절합니다."
      : "정적 레이아웃에는 hover·focus·disabled·invalid·loading을 부여하지 않습니다. 내부 컨트롤의 상태는 각 컴포넌트 문서에서 정의합니다.");
  const related = entries
    .filter(
      (other) =>
        other.implementation &&
        other.id !== entry.id &&
        (!item.related || item.related.includes(other.key)),
    )
    .slice(0, 4);

  return (
    <>
      <DocBlock title="1. Live Preview" hidden={mismatch}>
        <p className="docs-note">
          {entry.key === "grid"
            ? "Auto grid는 프리뷰 너비를 기준으로 줄바꿈합니다."
            : "헤더의 Scope · Device · Mode가 아래 프리뷰에 적용됩니다."}{" "}
          Compare는 같은 마크업을 두 스코프로 보여줍니다.
        </p>
        <DemoSlot {...demo} slot="data-layout-preview" />
      </DocBlock>
      <DocBlock title="2. Variants / Sizes" hidden={mismatch && Boolean(item.variant)}>
        <DemoSlot {...demo} slot="data-layout-variants" />
      </DocBlock>
      <DocBlock title="3. States" hidden={mismatch && Boolean(item.states)}>
        <p>{stateGuide}</p>
        {item.states && <DemoSlot {...demo} slot="data-core-states" />}
      </DocBlock>
      <DocBlock title="4. Anatomy">
        <ol className="docs-anatomy">
          {item.anatomy.map((part) => (
            <li key={part}>{part}</li>
          ))}
        </ol>
      </DocBlock>
      <ScopeComparison />
      <DocBlock title="6. Token Usage">{tokens}</DocBlock>
      {examples}
      <DocBlock title="8. 접근성 / 사용 가이드">
        <p>
          {item.a11y ||
            "DOM 순서와 읽기 순서를 일치시키세요. Section에는 문서 위계에 맞는 제목을 제공하고 정적 콘텐츠를 Tab 순서에 넣지 마세요."}
        </p>
      </DocBlock>
      <DocBlock title="9. Do / Don't">
        <div className="docs-do-dont">
          <p>
            <strong>Do</strong>{" "}
            {item.do ||
              "스코프 토큰과 의미 있는 HTML을 사용하고, 좁은 화면에서 줄바꿈을 허용하세요."}
          </p>
          <p>
            <strong>Don't</strong>{" "}
            {item.dont ||
              "화면별로 임의의 px 간격을 반복하거나 정적 컨테이너에 disabled·button 역할을 넣지 마세요."}
          </p>
        </div>
      </DocBlock>
      <DocBlock title="10. Related Components">
        <div className="docs-related">
          {related.map(({ id, title }) => (
            <a key={id} href={"#" + id}>
              {title}
            </a>
          ))}
        </div>
      </DocBlock>
    </>
  );
}

// 컴포넌트 상세 페이지 표시
function ComponentPage({ entry, settings, onSettingChange }) {
  const mismatch =
    entry.scope !== "common" && settings.scope !== "compare" && settings.scope !== entry.scope;
  return (
    <DocPage
      id={entry.id}
      title={entry.title}
      category={entry.category}
      scope={entry.scope}
      status={entry.implementation ? "Beta" : "Planned"}
      description={
        entry.implementation?.description ||
        entry.category + "에서 사용하는 " + entry.title + " 컴포넌트입니다."
      }
    >
      <div className="docs-scope-notice" data-scope-notice="" hidden={!mismatch}>
        {mismatch && (
          <>
            <p>
              {scopeLabel[entry.scope]} 전용 컴포넌트예요. 현재 {scopeLabel[settings.scope]}{" "}
              스코프에서는 프리뷰를 표시하지 않습니다.
            </p>
            <button
              type="button"
              className="docs-control"
              data-docs-scope={entry.scope}
              onClick={() => onSettingChange("scope", entry.scope)}
            >
              {scopeLabel[entry.scope]}로 전환
            </button>
          </>
        )}
      </div>
      {entry.implementation ? (
        <ComponentContent {...{ entry, settings, mismatch }} />
      ) : (
        <div className="docs-empty">
          <strong>준비 중인 컴포넌트</strong>
          <p>
            공통·Client·Admin 컴포넌트와 확장 Forms를 제공합니다. 이 항목의 구현과 실행 예제는 해당
            후속 단계에서 추가합니다.
          </p>
          <a href="#component-card">완성된 Card 문서 보기 →</a>
        </div>
      )}
    </DocPage>
  );
}

// 선택한 문서 렌더링
export function Documentation({ page, settings, onSettingChange }) {
  const entry = entries.find((item) => item.id === page);
  return (
    <>
      {entries.map((item) =>
        item === entry ? (
          <ComponentPage
            entry={item}
            key={item.id}
            settings={settings}
            onSettingChange={onSettingChange}
          />
        ) : (
          <section
            className="section docs-page"
            id={item.id}
            data-page={item.id}
            key={item.id}
            hidden
          />
        ),
      )}
      {guides.map((guide) => (
        <GuidePage key={guide.id} guide={guide} hidden={guide.id !== page} settings={settings} />
      ))}
    </>
  );
}
