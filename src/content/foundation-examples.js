export const typeModeExample = `:root {
  --ds-font-size-18: 1.125rem;
  --ds-body-lg-size: var(--ds-font-size-18);
}

<html lang="ko" data-type-mode="user">

document.documentElement.dataset.typeMode = "admin";`;

export const typeImportsExample = `<link rel="stylesheet" href="./tokens.css">`;

export const clientTypeExample = `<main>
  <h1 class="ds-heading-1 font-weight-bold">
    새로운 소식을 만나보세요
  </h1>
  <p class="ds-body-lg font-weight-regular">
    서비스의 주요 소식과 업데이트를 안내합니다.
  </p>
  <section aria-labelledby="news-title">
    <h2 id="news-title" class="ds-heading-2 font-weight-semibold">
      이번 달 업데이트
    </h2>
    <p class="ds-body-md font-weight-regular">
      자주 사용하는 기능을 더 편리하게 개선했습니다.
    </p>
    <span class="ds-caption font-weight-medium">업데이트 안내</span>
  </section>
</main>`;

export const adminTypeExample = `<section aria-labelledby="settings-title">
  <h1 id="settings-title" class="ds-admin-page-title font-weight-bold">
    계정 설정
  </h1>
  <p class="ds-admin-description font-weight-regular">
    계정의 기본 정보를 관리합니다.
  </p>
  <h2 class="ds-admin-section-title font-weight-semibold">기본 정보</h2>
  <label for="display-name" class="ds-admin-label font-weight-medium">
    표시 이름
  </label>
  <input id="display-name" aria-describedby="name-help">
  <p id="name-help" class="ds-admin-caption font-weight-regular">
    다른 사용자에게 표시되는 이름입니다.
  </p>
</section>`;

export const typographyCssExample = `.article-description {
  font-family: var(--ds-font-family-base);
  font-size: var(--ds-body-lg-size);
  font-weight: var(--ds-font-weight-regular);
  line-height: var(--ds-line-height-body);
  letter-spacing: var(--ds-letter-spacing-body);
}

.page-title {
  font-family: var(--ds-font-family-base);
  font-size: var(--ds-heading-1-size);
  font-weight: var(--ds-font-weight-bold);
  line-height: var(--ds-line-height-heading);
  letter-spacing: var(--ds-letter-spacing-heading);
}`;

export const responsiveTypeExample = `/* tokens.css에 정의된 모바일 크기 예시 */
@media (max-width: 767px) {
  :root {
    --ds-display-1-size: var(--ds-font-size-36);
    --ds-display-2-size: var(--ds-font-size-28);
    --ds-heading-1-size: var(--ds-font-size-24);
    --ds-heading-2-size: var(--ds-font-size-20);
    --ds-heading-3-size: var(--ds-font-size-20);
  }
}`;

export const spacingExample = `:root {
  /* 기본 간격: 이름은 px 기준, 값은 rem */
  --ds-space-0: 0;
  --ds-space-2: 0.125rem;
  --ds-space-4: 0.25rem;
  --ds-space-8: 0.5rem;
  --ds-space-12: 0.75rem;
  --ds-space-16: 1rem;
  --ds-space-20: 1.25rem;
  --ds-space-24: 1.5rem;
  --ds-space-32: 2rem;
  --ds-space-40: 2.5rem;
  --ds-space-48: 3rem;
  --ds-space-64: 4rem;

  /* 역할별 간격 */
  --ds-spacing-inline: var(--ds-space-8);
  --ds-spacing-stack: var(--ds-space-16);
  --ds-spacing-card: var(--ds-space-24);
  --ds-spacing-page: var(--ds-space-32);
  --ds-spacing-section: var(--ds-space-64);
}

@media (max-width: 767px) {
  :root {
    --ds-spacing-page: var(--ds-space-16);
    --ds-spacing-section: var(--ds-space-40);
  }
}

/* 아이콘과 텍스트 사이 */
.action-label {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-spacing-inline);
}

/* 카드 내부와 항목 사이 */
.content-card {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-stack);
  padding: var(--ds-spacing-card);
}

/* 페이지 안쪽 여백과 섹션 사이 */
.page-layout {
  display: grid;
  gap: var(--ds-spacing-section);
  padding-inline: var(--ds-spacing-page);
}`;

export const elevationExample = `/* tokens.css에 정의된 그림자와 반투명 토큰 */
:root {
  --ds-shadow-source: var(--ds-ui-text);
  --ds-shadow-color-soft: color-mix(in srgb, var(--ds-shadow-source) 8%, transparent);
  --ds-shadow-color: color-mix(in srgb, var(--ds-shadow-source) 16%, transparent);
  --ds-shadow-sm: 0 1px 3px var(--ds-shadow-color);
  --ds-shadow-md: 0 4px 8px var(--ds-shadow-color-soft), 0 8px 20px var(--ds-shadow-color);
  --ds-shadow-lg: 0 8px 16px var(--ds-shadow-color-soft), 0 20px 48px var(--ds-shadow-color);
  --ds-overlay-source: var(--ds-gray-100);
  --ds-overlay-backdrop: color-mix(in srgb, var(--ds-overlay-source) 48%, transparent);
  --ds-surface-translucent: color-mix(in srgb, var(--ds-ui-surface) 88%, transparent);
}
.dropdown {
  position: absolute;
  z-index: var(--ds-z-dropdown);
  box-shadow: var(--ds-shadow-md);
}
dialog::backdrop {
  background: var(--ds-overlay-backdrop);
}
.glass {
  background: var(--ds-surface-translucent);
  backdrop-filter: blur(var(--ds-backdrop-blur));
}

<article class="ds-surface ds-elevation-sm">카드 내용</article>
<div class="ds-surface dropdown">드롭다운 내용</div>`;

export const borderExample = `:root {
  --ds-border-width-none: 0;
  --ds-border-width-sm: 1px;
  --ds-border-width-md: 2px;
  --ds-border-width-lg: 4px;
  --ds-radius-none: 0;
  --ds-radius-sm: 0.25rem;
  --ds-radius-md: 0.5rem;
  --ds-radius-lg: 1rem;
  --ds-radius-full: 9999px;
}
.outlined-card {
  box-sizing: border-box;
  border: var(--ds-border-width-sm) solid var(--ds-ui-border);
  border-radius: var(--ds-radius-lg);
}
.ds-action:focus-visible {
  outline: var(--ds-focus-ring);
  outline-offset: var(--ds-focus-offset);
}

<article class="ds-surface outlined-card">테두리 카드</article>
<button type="button" class="ds-action">키보드로 포커스 확인</button>`;

export const layoutExample = `/* tokens.css의 mobile-first 규칙. breakpoint 토큰은 문서·JS 참조용입니다.
   네이티브 @media 조건에는 CSS var()를 사용할 수 없습니다. */
:root {
  --ds-breakpoint-mobile: 0px;
  --ds-breakpoint-tablet: 768px;
  --ds-breakpoint-desktop: 1024px;
  --ds-container-max: 75rem;
  --ds-container-padding: var(--ds-space-16);
  --ds-grid-gutter: var(--ds-space-16);
  --ds-grid-columns: 4;
}
@media (min-width: 768px) {
  :root {
    --ds-container-padding: var(--ds-space-24);
    --ds-grid-gutter: var(--ds-space-24);
    --ds-grid-columns: 8;
  }
}
@media (min-width: 1024px) {
  :root {
    --ds-container-padding: var(--ds-space-32);
    --ds-grid-columns: 12;
  }
}

<main class="ds-container">
  <div class="ds-grid">
    <article class="ds-grid-item ds-surface">콘텐츠 A</article>
    <article class="ds-grid-item ds-surface">콘텐츠 B</article>
    <article class="ds-grid-item ds-surface">콘텐츠 C</article>
  </div>
</main>`;

export const iconExample = `:root {
  --ds-icon-size-sm: 16px;
  --ds-icon-size-md: 20px;
  --ds-icon-size-lg: 24px;
  --ds-icon-size-xl: 32px;
  --ds-icon-stroke-thin: 1.5;
  --ds-icon-stroke-regular: 2;
  --ds-icon-stroke-bold: 2.5;
}
/* .ds-icon은 tokens.css에서 fill:none, stroke:currentColor로 정의합니다. */
<button type="button" class="ds-action">
  <svg class="ds-icon" viewBox="0 0 24 24" aria-hidden="true"
       style="--ds-icon-size:var(--ds-icon-size-md)">
    <path d="m5 12 4 4L19 6" />
  </svg>
  저장
</button>`;

export const motionExample = `:root {
  --ds-duration-instant: 0ms;
  --ds-duration-fast: 120ms;
  --ds-duration-normal: 200ms;
  --ds-duration-slow: 320ms;
  --ds-easing-standard: cubic-bezier(0.2, 0, 0, 1);
  --ds-easing-enter: cubic-bezier(0, 0, 0.2, 1);
  --ds-easing-exit: cubic-bezier(0.4, 0, 1, 1);
}
.panel {
  opacity: 0;
  transform: translateY(var(--ds-space-8));
  transition: opacity var(--ds-duration-normal) var(--ds-easing-exit),
    transform var(--ds-duration-normal) var(--ds-easing-exit);
}
.panel.is-open {
  opacity: 1;
  transform: translateY(0);
  transition-duration: var(--ds-duration-slow);
  transition-timing-function: var(--ds-easing-enter);
}
@media (prefers-reduced-motion: reduce) {
  :root {
    --ds-duration-fast: 0ms;
    --ds-duration-normal: 0ms;
    --ds-duration-slow: 0ms;
  }
  .panel {
    transform: none;
  }
}

<button type="button" class="ds-action">기본 인터랙션</button>`;
