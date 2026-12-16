import "./FoundationDetails.css";
import { CodeBlock, CopyValueButton } from "../../documentation/CodeBlock/CodeBlock";
import {
  spacingExample,
  elevationExample,
  borderExample,
  layoutExample,
  iconExample,
  motionExample,
} from "../../../content/foundation-examples";

// 간격과 시각 요소 가이드 구성
export function FoundationDetails({ page, copyResult }) {
  return (
    <>
      <section
        className="section spacing-page"
        id="spacing"
        data-page="spacing"
        hidden={page !== "spacing"}
      >
        <p className="section-kicker">Spacing</p>
        <h1 className="section-title">간격</h1>
        <p className="section-description">
          4px 단위를 기본으로 간격을 정합니다. 가까운 정보는 좁게, 서로 다른 그룹은 넓게 배치해
          관계와 읽는 순서를 표현합니다. 2px은 아이콘 등 미세 조정에만 사용합니다.
        </p>

        <div className="studio-step">
          <div className="studio-heading">
            <div>
              <span className="step-number">01</span>
              <h2>간격 토큰</h2>
            </div>
          </div>
          <p className="studio-note">
            토큰 이름의 숫자는 기본 글자 크기 16px 기준의 px 값입니다. 실제 값은 rem으로 정의합니다.
            막대는 각 간격의 상대적인 크기를 보여줍니다.
          </p>
          <div className="spacing-scale" data-spacing-scale="">
            {[0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64].map((size) => {
              const token = "--ds-space-" + size;
              return (
                <div className="spacing-scale-row" key={size}>
                  <code>{token}</code>
                  <span>
                    {size}px / {size / 16}rem
                  </span>
                  <span className="spacing-scale-track">
                    <i style={{ width: "var(" + token + ")" }} />
                  </span>
                  <CopyValueButton
                    className="studio-button"
                    value={"var(" + token + ")"}
                    aria-label={"간격 " + size + "px 토큰 복사"}
                    onResult={copyResult}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="studio-step">
          <div className="studio-heading">
            <div>
              <span className="step-number">02</span>
              <h2>어디에 사용하나요?</h2>
            </div>
          </div>
          <div className="spacing-guides">
            <article>
              <h3>요소 안쪽 · 4–12px</h3>
              <p>
                아이콘과 글자 사이, 레이블과 입력창 사이처럼 하나의 정보로 읽히는 요소에 사용합니다.
              </p>
              <div className="spacing-inline-demo">
                <span className="spacing-demo-icon" aria-hidden="true">
                  ✓
                </span>
                <span>저장되었습니다</span>
              </div>
              <code>{"gap: var(--ds-space-8)"}</code>
            </article>
            <article>
              <h3>컴포넌트 · 16–24px</h3>
              <p>
                카드 내부 여백, 폼 항목 사이, 카드 목록의 간격에 사용합니다. 같은 종류의 항목은
                동일한 간격을 유지합니다.
              </p>
              <div className="spacing-card-demo">
                <strong>카드 제목</strong>
                <span>내용은 내부 여백 24px 안에 배치합니다.</span>
              </div>
              <code>{"padding: var(--ds-space-24)"}</code>
            </article>
            <article>
              <h3>그룹과 섹션 · 32–64px</h3>
              <p>
                서로 다른 정보 그룹과 페이지 섹션을 구분합니다. 관련 요소 사이보다 그룹 사이의
                간격을 크게 설정합니다.
              </p>
              <div className="spacing-group-demo">
                <span>첫 번째 정보 그룹</span>
                <span>두 번째 정보 그룹</span>
              </div>
              <code>{"gap: var(--ds-space-32)"}</code>
            </article>
          </div>
          <p className="studio-note">
            gap은 요소 사이, padding은 요소 안쪽, margin은 요소 바깥의 간격입니다. 목록과 레이아웃은
            gap을 우선 사용하면 끝 항목에 불필요한 여백이 남지 않습니다.
          </p>
        </div>

        <div className="studio-step">
          <div className="studio-heading">
            <div>
              <span className="step-number">03</span>
              <h2>CSS 토큰 &amp; 사용 예제</h2>
            </div>
          </div>
          <p className="studio-note">
            토큰은 tokens.css에 정의되어 있습니다. 역할별 간격은 기본 토큰을 참조하며, 좁은
            화면에서는 페이지 여백과 섹션 간격을 줄입니다.
          </p>
          <CodeBlock collapsible onResult={copyResult}>
            <code>{spacingExample}</code>
          </CodeBlock>
        </div>
      </section>
      <section
        className="section foundation-page"
        id="elevation"
        data-page="elevation"
        hidden={page !== "elevation"}
      >
        <p className="section-kicker">Elevation &amp; Shadow</p>
        <h2 className="section-title">색상과 함께 변하는 깊이감</h2>
        <p className="section-description">
          기본 그림자는 본문 글자색을 8%~16% 농도로 연하게 섞어 만듭니다. 브랜드 컬러 그림자를
          적용하려면 해당 영역(예: <code>{".client-theme"}</code>)에{" "}
          <code>{"--ds-shadow-source: var(--ds-ui-primary)"}</code>를 선언하세요. 단, 다크
          모드에서는 그림자만으로는 요소 구분이 어려우므로 테두리(border)를 함께 사용해야 합니다.
        </p>
        <div className="foundation-samples">
          <article className="ds-surface ds-elevation-sm">
            <h2>sm · 카드</h2>
            <code>{"--ds-shadow-sm"}</code>
          </article>
          <article className="ds-surface ds-elevation-md">
            <h2>md · 드롭다운</h2>
            <code>{"--ds-shadow-md"}</code>
          </article>
          <article className="ds-surface ds-elevation-lg">
            <h2>lg · 모달</h2>
            <code>{"--ds-shadow-lg"}</code>
          </article>
        </div>
        <div className="foundation-overlay-demo">
          <div className="ds-surface foundation-glass">
            <strong>반투명 표면</strong>
            <p>표면색 88% + blur 12px, 배경막은 Gray 48%</p>
          </div>
        </div>
        <p className="studio-note">
          그림자가 시각적 깊이감을 준다면, <code>{"z-index"}</code>는 요소가 겹칠 때의 실제 앞뒤
          순서를 결정합니다. 레이어는 <code>{"base(0)"}</code>부터 <code>{"toast(500)"}</code>까지
          정해진 위계에 따라 배치하세요.
        </p>
        <p className="studio-note">
          만약 <code>{"z-index"}</code>를 높였는데도 요소가 가려진다면, 부모 요소의{" "}
          <code>{"transform"}</code>
          이나 <code>{"isolation: isolate"}</code> 속성 때문에 별도의 쌓임 맥락(그룹)으로 묶여있는지
          확인해야 합니다. 한편, 네이티브 <code>{"<dialog>"}</code>를 <code>{"showModal()"}</code>로
          호출하면 <code>{"z-index"}</code>와 무관하게 브라우저 최상위 레이어에 렌더링됩니다.
        </p>
        <CodeBlock collapsible onResult={copyResult}>
          <code>{elevationExample}</code>
        </CodeBlock>
        <p className="studio-note">
          color-mix() 지원 브라우저를 기준으로 합니다. backdrop-filter를 지원하지 않아도 반투명
          표면색은 유지됩니다. 테마 오버라이드는 :root 또는 전체 컴포넌트를 감싸는 테마 요소에
          선언하고, 소스와 파생 그림자 토큰을 같은 범위에서 정의하세요.
        </p>
      </section>

      <section
        className="section foundation-page"
        id="border"
        data-page="border"
        hidden={page !== "border"}
      >
        <p className="section-kicker">Border &amp; Radius</p>
        <h2 className="section-title">선의 두께와 모서리</h2>
        <p className="section-description">
          기본 테두리는 sm 1px, 선택·포커스는 md 2px, 강한 강조는 lg 4px를 사용합니다. 색상은 항상{" "}
          <code>{"--ds-ui-border"}</code>를 참조하고, 포커스에는 <code>{"--ds-ui-primary"}</code>를
          사용합니다. 선택 상태는 색상 외에도 텍스트·아이콘으로 구분하세요.
        </p>
        <div className="foundation-samples foundation-radius-samples">
          <div className="ds-surface" style={{ borderRadius: "var(--ds-radius-sm)" }}>
            sm · 4px
          </div>
          <div
            className="ds-surface"
            style={{
              borderRadius: "var(--ds-radius-md)",
              borderWidth: "var(--ds-border-width-md)",
            }}
          >
            md · 8px
          </div>
          <div className="ds-surface">lg · 16px</div>
          <div className="ds-surface" style={{ borderRadius: "var(--ds-radius-full)" }}>
            full · pill
          </div>
        </div>
        <p className="studio-note">
          Radius 값은 16px 기본 글자 크기 기준이며 실제 단위는 rem입니다. none은 0, full은
          9999px입니다. 원형 아이콘 버튼은 가로·세로를 같게 지정하세요. 테두리 두께를 바꾸면 크기가
          달라질 수 있으므로 border-box와 일정한 외곽 크기를 사용하세요.
        </p>
        <CodeBlock collapsible onResult={copyResult}>
          <code>{borderExample}</code>
        </CodeBlock>
        <button type="button" className="ds-action">
          키보드로 포커스 확인
        </button>
      </section>

      <section
        className="section foundation-page"
        id="layout"
        data-page="layout"
        hidden={page !== "layout"}
      >
        <p className="section-kicker">Layout &amp; Grid</p>
        <h2 className="section-title">화면에 맞추는 컨테이너와 그리드</h2>
        <p className="section-description">
          모바일부터 설계하고, 뷰포트 768px·1024px에서 확장합니다. 컨테이너는 가운데 정렬하며 콘텐츠
          최대 폭은 75rem(기본 1200px)입니다. 양쪽 패딩은 최대 폭 밖에 추가되어 콘텐츠 폭을
          유지합니다.
        </p>
        <div className="table-wrap">
          <table className="token-table">
            <thead>
              <tr>
                <th scope="col">구간</th>
                <th scope="col">뷰포트</th>
                <th scope="col">열 수</th>
                <th scope="col">좌우 패딩 / 거터</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Mobile</td>
                <td>0–767px</td>
                <td>4</td>
                <td>16 / 16px</td>
              </tr>
              <tr>
                <td>Tablet</td>
                <td>768–1023px</td>
                <td>8</td>
                <td>24 / 24px</td>
              </tr>
              <tr>
                <td>Desktop</td>
                <td>1024px 이상</td>
                <td>12</td>
                <td>32 / 24px</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="ds-container foundation-grid-demo">
          <div className="ds-grid">
            <article className="ds-grid-item ds-surface">콘텐츠 A · span 4</article>
            <article className="ds-grid-item ds-surface">콘텐츠 B · span 4</article>
            <article className="ds-grid-item ds-surface">콘텐츠 C · span 4</article>
          </div>
        </div>
        <p className="studio-note">
          4열을 차지하는 카드는 모바일 1개, 태블릿 2개, 데스크톱 3개씩 배치됩니다. 이 문서에는
          사이드바가 있어 실제 콘텐츠 영역은 뷰포트보다 좁습니다. 표의 rem 값은 기본 글자 크기 16px
          기준이며, 미디어 쿼리는 뷰포트 px 기준입니다.
        </p>
        <CodeBlock collapsible onResult={copyResult}>
          <code>{layoutExample}</code>
        </CodeBlock>
      </section>

      <section
        className="section foundation-page"
        id="iconography"
        data-page="iconography"
        hidden={page !== "iconography"}
      >
        <p className="section-kicker">Iconography</p>
        <h2 className="section-title">일관된 크기와 스트로크</h2>
        <p className="section-description">
          sm 16px는 보조 정보, md 20px는 버튼, lg 24px는 기본 탐색, xl 32px는 강조 영역에
          사용합니다. SVG는 24×24 viewBox와 round cap·join을 사용하고, 색상은 currentColor로
          상속합니다.
        </p>
        <div className="foundation-samples foundation-icon-samples">
          <div>
            <svg
              className="ds-icon"
              style={{ "--ds-icon-size": "var(--ds-icon-size-sm)" }}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
            <span>sm · 16px</span>
          </div>
          <div>
            <svg
              className="ds-icon"
              style={{ "--ds-icon-size": "var(--ds-icon-size-md)" }}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
            <span>md · 20px</span>
          </div>
          <div>
            <svg className="ds-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 12 4 4L19 6" />
            </svg>
            <span>lg · 24px</span>
          </div>
          <div>
            <svg
              className="ds-icon"
              style={{ "--ds-icon-size": "var(--ds-icon-size-xl)" }}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
            <span>xl · 32px</span>
          </div>
        </div>
        <p className="studio-note">
          스트로크 thin 1.5 / regular 2 / bold 2.5는 viewBox 좌표 단위이며 아이콘과 함께 비례
          확대됩니다. 기본은 regular를 유지하고 굵기 변경은 같은 문맥 전체에 적용하세요. 아이콘
          버튼은 그림 크기와 별개로 최소 44×44px 클릭 영역을 확보합니다. 장식 SVG는 aria-hidden,
          아이콘만 있는 버튼은 aria-label을 지정하세요.
        </p>
        <CodeBlock collapsible onResult={copyResult}>
          <code>{iconExample}</code>
        </CodeBlock>
      </section>

      <section
        className="section foundation-page"
        id="motion"
        data-page="motion"
        hidden={page !== "motion"}
      >
        <p className="section-kicker">Motion &amp; Animation</p>
        <h2 className="section-title">예측 가능한 인터랙션</h2>
        <p className="section-description">
          fast 120ms는 버튼·누름 반응, normal 200ms는 메뉴·상태 전환, slow 320ms는 큰 패널 진입에
          사용합니다. standard는 일반 전환, enter는 진입, exit는 퇴장에 적용합니다. 위치 변화는
          transform, 나타남은 opacity를 우선 사용하세요.
        </p>
        <div className="foundation-motion-demo ds-surface">
          <button type="button" className="ds-action">
            마우스를 올리거나 눌러 보세요
          </button>
          <p>transform · fast / shadow · normal</p>
        </div>
        <p className="studio-note">
          OS의 모션 감소 설정을 켜면 duration은 0ms로 바뀌고 예제 버튼의 이동이 제거됩니다. 직접
          작성한 keyframes와 스크롤 효과에도 별도 대응이 필요합니다. 퇴장 애니메이션은 종료 후
          hidden을 적용해야 하며, 즉시 display:none으로 바꾸면 전환이 보이지 않습니다.
        </p>
        <CodeBlock collapsible onResult={copyResult}>
          <code>{motionExample}</code>
        </CodeBlock>
      </section>
    </>
  );
}
