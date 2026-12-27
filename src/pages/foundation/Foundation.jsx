import "./Foundation.css";
import { memo } from "react";
import { Palette } from "../../components/foundation/Palette/Palette";
import { Documentation } from "../documentation/Documentation";
import { FoundationDetails } from "../../components/foundation/FoundationDetails/FoundationDetails";
import { Typography } from "../../components/foundation/Typography/Typography";

// 파운데이션 페이지 구성
export const Foundation = memo(function Foundation({
  page,
  settings,
  onSettingChange,
  onApplyPalette,
  showToast,
}) {
  const { scope } = settings;
  // 복사 결과 알림
  const copyResult = (ok) =>
    showToast(ok ? "복사했습니다" : "복사할 수 없습니다. 코드를 직접 선택해 복사하세요.");
  const modeLabel = { client: "사용자단", admin: "관리자단", compare: "사용자단 / 관리자단" }[
    scope
  ];
  return (
    <main className="main" id="top">
      <div id="main-content" tabIndex="-1" />
      <section className="hero" data-page="typography" hidden={page !== "typography"}>
        <div className="breadcrumb">Typography</div>
        <p className="mode-eyebrow">
          <span data-current-mode-label="">{modeLabel}</span> 기준
        </p>
        <h1>Typography</h1>
        <p className="hero__description">
          폰트 크기 primitive는 <code>{"--ds-font-size-18: 1.125rem"}</code>처럼 px 기준 이름과 rem
          값을 함께 사용합니다. 사용자단과 관리자단은 헤더의 모드 버튼으로 전환해 확인합니다.
        </p>
        <div className="hero__status">
          <span className="status-chip">rem based</span>
          <span className="status-chip">px named token</span>
          <span className="status-chip">mode switch</span>
        </div>
      </section>

      <section className="hero" data-page="color" hidden={page !== "color"}>
        <div className="breadcrumb">Color</div>
        <p className="mode-eyebrow">UI 컬러 가이드</p>
        <h1>Color</h1>
        <p className="hero__description">
          원하는 색을 고정하고 여러 추천 조합을 비교하세요. 각 색은 <code>{"blue-10"}</code>부터{" "}
          <code>{"blue-100"}</code>까지 단계로 표현하고, Gray 팔레트도 함께 생성합니다. 버튼과
          배경에 적용된 모습까지 확인할 수 있습니다.
        </p>
        <div className="hero__status">
          <span className="status-chip">Primary &amp; Secondary</span>
          <span className="status-chip">Gray scale</span>
          <span className="status-chip">CSS export</span>
        </div>
      </section>

      <section className="hero" data-page="elevation" hidden={page !== "elevation"}>
        <div className="breadcrumb">Foundations / Elevation &amp; Shadow</div>
        <p className="mode-eyebrow">그림자와 깊이감 가이드</p>
        <h1>Elevation &amp; Shadow</h1>
        <p className="hero__description">
          카드, 드롭다운, 모달의 깊이와 쌓임 순서를 정의합니다. 그림자와 반투명 효과는 컬러 토큰을
          참조해 선택한 팔레트와 테마에 자연스럽게 어우러집니다.
        </p>
        <div className="hero__status">
          <span className="status-chip">Adaptive shadow</span>
          <span className="status-chip">Z-index scale</span>
          <span className="status-chip">Translucent surface</span>
        </div>
      </section>

      <section className="hero" data-page="border" hidden={page !== "border"}>
        <div className="breadcrumb">Foundations / Border &amp; Radius</div>
        <p className="mode-eyebrow">테두리와 모서리 가이드</p>
        <h1>Border &amp; Radius</h1>
        <p className="hero__description">
          선의 두께와 모서리 둥글기로 컴포넌트의 형태를 일관되게 만듭니다. 역할별 테두리 컬러와
          포커스 토큰을 함께 사용해 상태와 경계를 표현합니다.
        </p>
        <div className="hero__status">
          <span className="status-chip">Border width</span>
          <span className="status-chip">Radius scale</span>
          <span className="status-chip">Focus ring</span>
        </div>
      </section>

      <section className="hero" data-page="layout" hidden={page !== "layout"}>
        <div className="breadcrumb">Foundations / Layout &amp; Grid</div>
        <p className="mode-eyebrow">반응형 레이아웃 가이드</p>
        <h1>Layout &amp; Grid</h1>
        <p className="hero__description">
          모바일부터 데스크톱까지 콘텐츠의 흐름과 정렬을 설계합니다. 공통 브레이크포인트, 컨테이너,
          거터 규칙으로 화면 크기에 맞는 레이아웃을 구성합니다.
        </p>
        <div className="hero__status">
          <span className="status-chip">Mobile first</span>
          <span className="status-chip">4 / 8 / 12 columns</span>
          <span className="status-chip">Container &amp; gutter</span>
        </div>
      </section>

      <section className="hero" data-page="iconography" hidden={page !== "iconography"}>
        <div className="breadcrumb">Foundations / Iconography</div>
        <p className="mode-eyebrow">아이콘 크기와 표현 가이드</p>
        <h1>Iconography</h1>
        <p className="hero__description">
          표준 크기와 스트로크 규칙으로 아이콘의 시각적 균형을 맞춥니다. 텍스트 컬러를 상속하고
          충분한 클릭 영역과 접근성 이름을 함께 제공합니다.
        </p>
        <div className="hero__status">
          <span className="status-chip">16 / 20 / 24 / 32 / 40px</span>
          <span className="status-chip">SVG &amp; currentColor</span>
          <span className="status-chip">24px 기준 선 두께 1.6px</span>
        </div>
      </section>

      <section className="hero" data-page="motion" hidden={page !== "motion"}>
        <div className="breadcrumb">Foundations / Motion &amp; Animation</div>
        <p className="mode-eyebrow">모션과 전환 효과 가이드</p>
        <h1>Motion &amp; Animation</h1>
        <p className="hero__description">
          인터랙션의 속도와 가속도를 통일해 상태 변화를 명확하게 전달합니다. 버튼 반응부터 패널
          전환까지 공통 토큰을 사용하고 사용자의 모션 감소 설정을 존중합니다.
        </p>
        <div className="hero__status">
          <span className="status-chip">Duration tokens</span>
          <span className="status-chip">Easing curves</span>
          <span className="status-chip">Reduced motion</span>
        </div>
      </section>
      <div className="content">
        <Documentation page={page} settings={settings} onSettingChange={onSettingChange} />
        <Typography page={page} scope={scope} modeLabel={modeLabel} copyResult={copyResult} />
        <Palette
          visible={page === "color"}
          settings={settings}
          onApply={onApplyPalette}
          showToast={showToast}
        />
        <FoundationDetails page={page} copyResult={copyResult} />
      </div>
    </main>
  );
});
