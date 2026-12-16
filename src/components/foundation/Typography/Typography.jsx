import "./Typography.css";
import { useLayoutEffect, useRef, useState } from "react";
import { CodeBlock, CopyValueButton } from "../../documentation/CodeBlock/CodeBlock";
import {
  typeModeExample,
  typeImportsExample,
  clientTypeExample,
  adminTypeExample,
  typographyCssExample,
  responsiveTypeExample,
} from "../../../content/foundation-examples";

const samples = [
  {
    name: "Display 1",
    className: "ds-display-1 font-weight-bold",
    text: "미래를 여는 교육",
    token: "ds-display-1",
    metrics: "68 / 700 / 1.2",
  },
  {
    name: "Display 2",
    className: "ds-display-2 font-weight-bold",
    text: "함께 성장하는 배움",
    token: "ds-display-2",
    metrics: "40 / 700 / 1.25",
  },
  {
    name: "Heading 1",
    className: "ds-heading-1 font-weight-bold",
    text: "페이지 제목",
    token: "ds-heading-1",
    metrics: "32 / 700 / 1.3",
  },
  {
    name: "Heading 2",
    className: "ds-heading-2 font-weight-bold",
    text: "섹션 제목",
    token: "ds-heading-2",
    metrics: "28 / 700 / 1.35",
  },
  {
    name: "Heading 3",
    className: "ds-heading-3 font-weight-semibold",
    text: "그룹 제목",
    token: "ds-heading-3",
    metrics: "24 / 600 / 1.4",
  },
  {
    name: "Body Medium",
    className: "ds-body-md font-weight-regular",
    text: "가장 보편적인 본문과 입력 항목에 사용합니다.",
    token: "ds-body-md",
    metrics: "16 / 400 / 1.6",
  },
  {
    name: "Caption",
    className: "ds-caption font-weight-regular",
    text: "날짜, 상태, 마지막 보조 정보",
    token: "ds-caption",
    metrics: "12 / 400 / 1.4",
  },
];

// 타이포그래피 문서 구성
export function Typography({ page, scope, modeLabel, copyResult }) {
  const sampleRefs = useRef([]);
  const [measurements, setMeasurements] = useState([]);
  const [viewport, setViewport] = useState("desktop");
  useLayoutEffect(() => {
    if (page !== "typography" || scope === "admin") return;
    // 글자 크기와 줄 높이 측정
    function measure() {
      setMeasurements(
        sampleRefs.current.map((sample) => {
          const style = getComputedStyle(sample);
          const size = parseFloat(style.fontSize);
          const lineHeight = Number((parseFloat(style.lineHeight) / size).toFixed(2));
          return [Math.round(size), style.fontWeight, lineHeight].join(" / ");
        }),
      );
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [page, scope, viewport]);
  return (
    <>
      <section className="section intro-grid" id="overview" hidden={page !== "typography"}>
        <div>
          <p className="section-kicker">개요</p>
          <h2 className="section-title">크기는 rem으로, 이름은 px 기준으로 관리합니다</h2>
          <p className="section-description">
            변수명은 실제 기준 크기가 바로 읽히는 <code>{"--ds-font-size-18"}</code> 방식을
            사용합니다. 값은 <code>{"1.125rem"}</code>처럼 rem으로 저장해 접근성 설정과 브라우저
            기본 글자 크기에 자연스럽게 반응하도록 했습니다.
          </p>
        </div>
        <div className="summary-panel" aria-label="현재 모드 요약">
          <div>
            <span>현재 모드</span>
            <strong data-current-mode-label="">{modeLabel}</strong>
          </div>
          <div data-mode-panel="user">
            <span>사용자단 기본 본문</span>
            <strong>1rem</strong>
          </div>
          <div data-mode-panel="admin">
            <span>관리자단 기본 본문</span>
            <strong>0.875rem</strong>
          </div>
          <div>
            <span>토큰 예시</span>
            <strong>size-18</strong>
          </div>
        </div>
      </section>

      <section className="section" id="font-size" hidden={page !== "typography"}>
        <div className="section-heading">
          <p className="section-kicker">Font Size</p>
          <h2 className="section-title">공통 크기 토큰</h2>
        </div>

        <div className="table-wrap">
          <table className="token-table">
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">CSS variable</th>
                <th scope="col">Value</th>
                <th scope="col">Px ref</th>
                <th scope="col">Preview</th>
                <th scope="col">Copy</th>
              </tr>
            </thead>
            <tbody>
              {[12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 68].map((size) => {
                const name = "font-size-" + size;
                const variable = "--ds-" + name;
                const value = "var(" + variable + ")";
                return (
                  <tr key={size}>
                    <td>{name}</td>
                    <td>
                      <code>{variable}</code>
                    </td>
                    <td>{size / 16}rem</td>
                    <td>{size}px</td>
                    <td>
                      <span
                        className={
                          size === 68 ? "preview-text preview-text--large" : "preview-text"
                        }
                        style={{ fontSize: value }}
                      >
                        {size === 68 ? "가나다" : "가나다 Typography"}
                      </span>
                    </td>
                    <td>
                      <CopyValueButton value={value} onResult={copyResult} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" id="semantic" hidden={page !== "typography"}>
        <div className="section-heading section-heading--with-controls">
          <div>
            <p className="section-kicker">Semantic Type</p>
            <h2 className="section-title">
              <span data-current-mode-label="">{modeLabel}</span> 역할 토큰
            </h2>
          </div>
          <div className="viewport-switch" data-mode-panel="user" aria-label="미리보기 화면 크기">
            {Object.entries({ desktop: "PC", tablet: "Tablet", mobile: "Mobile" }).map(
              ([value, label]) => (
                <button
                  key={value}
                  type="button"
                  data-viewport={value}
                  className={viewport === value ? "is-active" : undefined}
                  aria-pressed={viewport === value}
                  onClick={() => setViewport(value)}
                >
                  {label}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="specimen" data-mode-panel="user">
          <div className="specimen__toolbar">
            <span>사용자단 기준</span>
            <span>Size / Weight / Line-height</span>
          </div>
          <div
            className={
              viewport === "desktop" ? "specimen__canvas" : "specimen__canvas is-" + viewport
            }
          >
            {samples.map(({ name, className, text, token, metrics }, index) => (
              <div className="type-row" key={token}>
                <span className="type-row__name">{name}</span>
                <p
                  className={"type-row__sample " + className}
                  ref={(element) => {
                    sampleRefs.current[index] = element;
                  }}
                >
                  {text}
                </p>
                <code>.{token}</code>
                <span className="type-row__meta">{measurements[index] || metrics}</span>
                <CopyValueButton value={className} onResult={copyResult} />
              </div>
            ))}
          </div>
        </div>

        <div className="table-wrap" data-mode-panel="admin">
          <table className="token-table">
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">Class</th>
                <th scope="col">Value</th>
                <th scope="col">Px ref</th>
                <th scope="col">Weight</th>
                <th scope="col">Usage</th>
                <th scope="col">Copy</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Page Title</td>
                <td>
                  <code>{".ds-admin-page-title"}</code>
                </td>
                <td>1.5rem</td>
                <td>24px</td>
                <td>700</td>
                <td>관리자 페이지 제목</td>
                <td>
                  <CopyValueButton
                    value="ds-admin-page-title font-weight-bold"
                    onResult={copyResult}
                  />
                </td>
              </tr>
              <tr>
                <td>Section Title</td>
                <td>
                  <code>{".ds-admin-section-title"}</code>
                </td>
                <td>1.25rem</td>
                <td>20px</td>
                <td>600</td>
                <td>주요 영역 제목</td>
                <td>
                  <CopyValueButton
                    value="ds-admin-section-title font-weight-semibold"
                    onResult={copyResult}
                  />
                </td>
              </tr>
              <tr>
                <td>Group Title</td>
                <td>
                  <code>{".ds-admin-group-title"}</code>
                </td>
                <td>1rem</td>
                <td>16px</td>
                <td>600</td>
                <td>필터, 카드, 폼 그룹 제목</td>
                <td>
                  <CopyValueButton
                    value="ds-admin-group-title font-weight-semibold"
                    onResult={copyResult}
                  />
                </td>
              </tr>
              <tr>
                <td>Body</td>
                <td>
                  <code>{".ds-admin-body"}</code>
                </td>
                <td>0.875rem</td>
                <td>14px</td>
                <td>400</td>
                <td>표, 입력값, 일반 본문</td>
                <td>
                  <CopyValueButton
                    value="ds-admin-body font-weight-regular"
                    onResult={copyResult}
                  />
                </td>
              </tr>
              <tr>
                <td>Description</td>
                <td>
                  <code>{".ds-admin-description"}</code>
                </td>
                <td>1rem</td>
                <td>16px</td>
                <td>400</td>
                <td>안내 문장</td>
                <td>
                  <CopyValueButton
                    value="ds-admin-description font-weight-regular"
                    onResult={copyResult}
                  />
                </td>
              </tr>
              <tr>
                <td>Label</td>
                <td>
                  <code>{".ds-admin-label"}</code>
                </td>
                <td>0.875rem</td>
                <td>14px</td>
                <td>500</td>
                <td>폼 라벨, 테이블 헤더</td>
                <td>
                  <CopyValueButton
                    value="ds-admin-label font-weight-medium"
                    onResult={copyResult}
                  />
                </td>
              </tr>
              <tr>
                <td>Caption</td>
                <td>
                  <code>{".ds-admin-caption"}</code>
                </td>
                <td>0.75rem</td>
                <td>12px</td>
                <td>400</td>
                <td>날짜, 보조 메타 정보</td>
                <td>
                  <CopyValueButton
                    value="ds-admin-caption font-weight-regular"
                    onResult={copyResult}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" id="font-weight" hidden={page !== "typography"}>
        <div className="section-heading">
          <div>
            <p className="section-kicker">Font Weight</p>
            <h2 className="section-title">굵기 토큰</h2>
          </div>
        </div>
        <div className="table-wrap">
          <table className="token-table">
            <thead>
              <tr>
                <th scope="col">Class</th>
                <th scope="col">Weight</th>
                <th scope="col">Preview</th>
                <th scope="col">Copy</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>{".font-weight-bold"}</code>
                </td>
                <td>700</td>
                <td className="font-weight-bold">굵은 제목</td>
                <td>
                  <CopyValueButton value="font-weight-bold" onResult={copyResult} />
                </td>
              </tr>
              <tr>
                <td>
                  <code>{".font-weight-semibold"}</code>
                </td>
                <td>600</td>
                <td className="font-weight-semibold">강조 제목</td>
                <td>
                  <CopyValueButton value="font-weight-semibold" onResult={copyResult} />
                </td>
              </tr>
              <tr>
                <td>
                  <code>{".font-weight-medium"}</code>
                </td>
                <td>500</td>
                <td className="font-weight-medium">라벨 텍스트</td>
                <td>
                  <CopyValueButton value="font-weight-medium" onResult={copyResult} />
                </td>
              </tr>
              <tr>
                <td>
                  <code>{".font-weight-regular"}</code>
                </td>
                <td>400</td>
                <td className="font-weight-regular">일반 본문</td>
                <td>
                  <CopyValueButton value="font-weight-regular" onResult={copyResult} />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" id="code" hidden={page !== "typography"}>
        <p className="section-kicker">Code</p>
        <h2 className="section-title">사용 예제</h2>
        <p className="section-description">
          primitive 토큰은 px 기준 이름을 사용하고, semantic 토큰은 primitive를 참조합니다.
        </p>
        <CodeBlock onResult={copyResult}>
          <code>{typeModeExample}</code>
        </CodeBlock>

        <h3>01. 스타일 파일 연결</h3>
        <p className="section-description">
          공통 토큰을 먼저 불러오고 서비스 스타일을 연결합니다. 아래 예제는 tokens.css에 정의된
          클래스와 변수를 사용합니다.
        </p>
        <CodeBlock onResult={copyResult}>
          <code>{typeImportsExample}</code>
        </CodeBlock>

        <h3>02. 사용자 화면</h3>
        <p className="section-description">
          제목은 heading, 본문은 body, 보조 정보는 caption을 사용합니다. HTML 태그로 제목의 계층을
          정하고, 클래스로 표시 크기와 굵기를 지정하세요.
        </p>
        <CodeBlock onResult={copyResult}>
          <code>{clientTypeExample}</code>
        </CodeBlock>

        <h3>03. 관리자 화면</h3>
        <p className="section-description">
          정보 밀도가 높은 화면에서는 admin 전용 클래스를 사용합니다. 페이지 제목, 입력 레이블,
          도움말에 각각 맞는 역할을 지정하세요.
        </p>
        <CodeBlock onResult={copyResult}>
          <code>{adminTypeExample}</code>
        </CodeBlock>
        <p className="section-description">
          실제 화면의 텍스트에는 사용자용 또는 관리자용 클래스를 직접 지정하세요.
        </p>

        <h3>04. 컴포넌트에서 토큰 참조</h3>
        <p className="section-description">
          직접 스타일을 작성할 때도 숫자 대신 semantic 토큰을 참조하세요. 크기, 굵기, 줄 높이와
          자간을 함께 적용하면 기존 스타일과 일관되게 표현됩니다.
        </p>
        <CodeBlock onResult={copyResult}>
          <code>{typographyCssExample}</code>
        </CodeBlock>

        <h3>05. 반응형 적용</h3>
        <p className="section-description">
          tokens.css는 1023px 이하와 767px 이하에서 사용자용 display와 heading 크기를 조정합니다.
          같은 semantic 클래스를 유지하면 화면 너비에 따라 크기가 변경됩니다.
        </p>
        <CodeBlock onResult={copyResult}>
          <code>{responsiveTypeExample}</code>
        </CodeBlock>
        <p className="section-description">
          rem은 브라우저 기본 글자 크기를 기준으로 계산됩니다. 기본 크기를 고정하지 않고 본문에
          충분한 줄 높이를 유지하세요. 강조할 때는 제공된 굵기 클래스를 함께 사용하세요.
        </p>
      </section>
    </>
  );
}
