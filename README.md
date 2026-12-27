# My Design System

## 현재 구현: 8단계

Getting Started, 여섯 가지 화면 패턴, Guidelines, 검증 도구, Changelog를 제공합니다.
`guide-docs.js`는 문서 전용이며 제품 배포에는 포함하지 않습니다. 패턴은 로컬 데모로,
인증·저장·실제 결제 API는 제품에서 연결합니다. 준비 중인 항목은 Changelog에서 확인합니다.
Date Picker는 [React DayPicker](https://daypicker.dev/) (`@daypicker/react` 10.0.3, MIT)를 사용하며 독립 HTML에서는 React가 포함된 `date-picker.js`로 날짜 선택·초점 복귀·모바일 팝업을 제공합니다.

문서는 기능별 카탈로그로 구성합니다. 헤더에서 Client / Admin / Compare,
Desktop / Tablet / Mobile, Light / Dark를 변경합니다. Palette에서 브랜드 테마를 편집합니다. 적용된 선택값은 URL과 localStorage에
저장하고 공유 URL을 우선 적용합니다. 브랜드색은 head 인라인 스크립트로 렌더 전에 복원합니다.

- 구현한 문서: Container, Grid, Stack, Cluster, Section, Divider, Split Layout, Split Pane(Admin).
- 고정 분할은 CSS Grid 기반 Split Layout을 사용합니다. 경계선을 드래그하거나 키보드로 조절하려면 React 공통 컴포넌트 SplitPane을 사용합니다. 크기 속성은 퍼센트 단위이며 독립 HTML에서는 두 자식 요소를 가진 `data-ds-split-pane` 컨테이너 아래에 `<script src="./split-pane.js"></script>`를 한 번 연결합니다.
- Actions·Forms 핵심: Button, Link, Form Layout, Input/Textfield/Search, Textarea, Select,
  Checkbox/Radio/Switch를 추가했습니다. 변형·크기·상태와 전용 사용 가이드를 제공합니다.
- forms.js는 입력별 오류 표시와 첫 오류 포커스 이동, 글자 수 카운터, 부분 선택, 로딩 잠금을 제공합니다.
  검증 성공 시 ds:form-valid 이벤트를 발생시키며 서버 전송은 수행하지 않습니다.
- Data Display: Card, Table(Form/Dense), Badge/Tag, Avatar(이미지 실패 대체), List/Description List.
- Feedback: Alert, Toast, Progress/Spinner/Skeleton, Empty State, Tooltip.
- feedback.js는 Toast 타이머·큐·포커스, Tooltip 표시·Escape·화면 경계, Avatar 대체와 로컬 진행률·재시도 예제를 제공합니다.
  Toast는 Client 하단 중앙 / Admin 우측 상단으로 분기합니다. 오류와 액션 알림은 닫기 전까지 유지합니다.
- 각 문서: Live Preview, 변형, 상태 적용 기준, Anatomy, 스케일 비교, 토큰, 코드 탭과 복사,
  접근성, Do/Don't, 관련 컴포넌트.
- Foundation에 Scope / Token Bridge, Z-index, Focus Ring, Disabled 규칙을 추가했습니다.
- 미구현 개별 컴포넌트는 Planned로 표시하며, Getting Started / Patterns / Guidelines는 Beta로 제공합니다.
  준비 중인 개별 컴포넌트의 범위는 Changelog / 구현 현황에 표시합니다.
- Overlay·Navigation: Modal, Bottom Sheet, Drawer, Dropdown/Popover, Context Menu,
  Tabs, Accordion, Breadcrumb, Pagination을 공통 문서와 독립 HTML 예제로 제공합니다.
  `layers.js`는 네이티브 Dialog/Popover, 키보드 탐색, 포커스 복귀, 로컬 페이지 전환을 담당합니다.
  레이어 안의 폼 검증에는 `forms.js`도 연결하세요. Pagination은 `DSLayers.setItems(host, items)`로 목록을 교체합니다.
- 비교 화면: `index.html?scope=compare&mode=light&device=desktop#component-stack`
- Client 전용 문서 19개: Hero, Carousel, Product Card, Sticky CTA, Quantity, Cart,
  User Menu, Search Overlay, Review, Coachmark, Stepper, Mobile Filter, GNB/Footer/Tab Bar,
  Banner, Cookie Notice, Share, Back to Top, FAB, Result.
  `client.js`는 수량·금액, 수동 기본 캐러셀, 로컬 상품 검색, 리뷰 정렬·도움 표시,
  온보딩, 필터 적용·취소, 동의 선택을 담당합니다. 실제 결제·계정·추적 서비스는 실행하지 않습니다.
  `ds:cart-change`, `ds:purchase-preview`, `ds:onboarding-complete`, `ds:consent-change`로 제품 로직을 연결하세요.
  캐러셀 자동 넘김은 명시적으로 시작하고 호버·포커스·페이지 비활성화 시 멈춥니다.
  모션 줄이기 설정에서는 자동 넘김이 비활성화됩니다. 검색 기록과 동의 선택은 예제 메모리에만 유지합니다.
  Auth·게시판·FAQ 조합 예제는 Patterns에서 제공합니다. 주소·본인인증 서비스 연동은 별도 범위입니다.
- 문서 앱의 화면별 스타일은 해당 JSX 옆의 CSS에서 관리합니다.
- Forms 확장 문서 10개: Date Picker, Time Picker, Calendar, Slider, File Upload,
  Combobox/Autocomplete/Multi-select, Tag Input, Color Picker, Chip Filter, Segmented Control.
  `advanced-forms.js`는 날짜·시간 구간 제한, Calendar의 날짜·월·연도 키보드 이동,
  검색형 단일·복수 선택, 한글 조합 입력 보호, 태그 제한·중복 검사, 범위 값 교차 방지를 제공합니다.
  파일은 PNG/JPEG/PDF, 파일당 2MB, 최대 3개이며 선택·드롭·제거·초기화를 지원합니다.
  파일은 네트워크로 전송하지 않습니다. `DSAdvancedForms.getFiles(uploadHost)`의 File 배열을
  제품 FormData에 append하고 실제 서버에서 형식·내용·용량을 다시 검증하세요.
  날짜는 시간대 없는 YYYY-MM-DD, 시간 구간은 같은 날 기준입니다.
  Color Picker는 제품 양식 값만 바꾸며 Palette의 문서 테마를 변경하지 않습니다.
  `ds:calendar-change`, `ds:combobox-change`, `ds:tags-change`, `ds:files-change`,
  `ds:color-change`, `ds:filter-choice-change` 이벤트로 제품 로직을 연결합니다.
- Admin 전용 문서 19개: Sidebar/Header, Dashboard, Metric/Chart Card, Filter Bar,
  Saved View, Bulk Action, Column Settings, Inline Edit, Advanced Table, Edit Layout,
  Sortable List, Permissions, Transfer, Tree, JSON Viewer, Command, Page Header, Notification.
  `admin.js`는 전체 결과 필터·정렬 후 페이지 분할, 페이지별 전체 선택·부분 선택,
  선택한 항목 보관·실행 취소, 열 숨김, 인라인 저장·취소, 메모리 기반 보기 저장을 제공합니다.
  편집 중에는 다른 표 조작을 잠그고 완료 후 원래 행의 수정 버튼으로 포커스를 복귀합니다.
  필터가 적용되어 행이 사라진 경우 검색 입력으로 돌아갑니다.
  차트는 동일한 데이터 표를 제공하며 기간 변경 시 막대·합계·표를 함께 갱신합니다.
  `DSAdmin.setRows(host, rows)`는 고유한 문자열 id, 문자열 name/owner/date와
  `active | review | done | archived` 상태를 받습니다. 잘못된 데이터나 편집 중 요청은 false를 반환합니다.
  `ds:admin-change`, `ds:admin-save`, `ds:permission-change`, `ds:transfer-change`,
  `ds:order-change` 이벤트로 제품 로직을 연결합니다. 실제 서버 저장·계정·접근 제어는 수행하지 않습니다.

색상은 theme.css, 밀도는 components.css에서 관리합니다. --ds-color-primary는 :root에서
변경하고, 모드는 data-color-mode로, 밀도는 프리뷰의 .client-theme / .admin-theme로 선택합니다.
상단은 적용된 테마와 Palette 편집 링크를 표시합니다. Palette의 초안은 해당 페이지에서만 미리 보고,
‘선택한 테마 적용’을 눌러 전체 문서에 반영합니다. 초안과 적용 테마는 별도로 저장합니다.
Palette에서 검정/흰색 중 대비가 높은 --ds-on-primary를 선택하고 대비 수치와 의미색 유사 안내를 표시합니다.
제품에서는 contrast-color()로 글자색을 자동 파생합니다. 이 CSS 함수를 지원하지 않는 브라우저에는
theme.js를 연결하면 :root 브랜드 토큰 변경 시 글자색을 자동 계산합니다.

브랜드 원색은 보존하고 UI의 버튼·선택·링크·포커스에는 별도 --ds-color-action을 사용합니다.
Light는 명도 0.36~0.52·채도 최대 0.16, Dark는 명도 0.72~0.82·채도 최대 0.14의 OKLCH 톤으로
보정하고 --ds-on-action과 짝을 이룹니다. --ds-on-primary는 원색 위에 쓰는 별도 글자색입니다.
Checkbox·Radio·Switch는 네이티브 입력 동작을 유지하면서 동일한 UI 강조색과 선택 표시를 사용합니다.

### 브라우저 검증

```sh
npm ci
npx playwright install chromium
npm test
```

테스트는 Vite 개발 서버를 임시 포트에 띄웁니다. 실행 중인 서버나 프로덕션 빌드를 검증할 때는 `DOCS_URL`로 페이지 주소를 지정하세요. 기존 Playwright 설치를 사용하려면 `PLAYWRIGHT_MODULE`을 지정하세요.

## 기존 컴포넌트 구현 참고

components.js의 기존 데모 구현은 참고용으로 보존했습니다. 문서에서는 Layout, Actions·Forms,
Data Display·Feedback 핵심을 제공합니다. core-docs.js와 display-docs.js는 문서 예제 데이터입니다.
나머지 컴포넌트는 후속 단계에서 새 템플릿으로 이관합니다.

제품 페이지의 로드 순서는 `tokens.css` → 팔레트 CSS(선택) → `components.css` → `theme.css`입니다.
마크업 뒤에 `components.js`를 연결하면 필요한 이벤트가 위임 방식으로 동작합니다.
아래 예제에 필요한 정적 파일은 빌드한 `dist/`에서 가져옵니다.

```html
<link rel="stylesheet" href="./tokens.css">
<link rel="stylesheet" href="./components.css">
<link rel="stylesheet" href="./theme.css">
<style>
  :root { --ds-color-primary: #092357; }
</style>
<main class="client-theme">
  <button type="button" class="ds-button">주요 작업</button>
  <button type="button" class="ds-button ds-button--outline">보조 작업</button>
</main>
<script src="./theme.js"></script>
<script src="./forms.js"></script>
<script src="./feedback.js"></script>
<script src="./components.js"></script>
```

| 토큰 | Client | Admin |
| --- | --- | --- |
| `--ds-base-font-size` | 1rem | 0.875rem |
| `--ds-spacing-unit` | 0.5rem | 0.25rem |
| `--ds-control-height-sm/md/lg` | 36 / 44 / 52px | 28 / 36 / 44px |
| `--ds-component-radius` | radius-lg | radius-md |
| `--ds-control-radius` (Button / Input / Select) | radius-md · 8px | radius-sm · 4px |
| `--ds-component-elevation` | shadow-md | shadow-sm |
| 그림자 불투명도 | 8% / 16% | 5% / 10% |

색상 파생 변수는 :root 또는 data-color-mode에서 정의합니다. :root에서
`--ds-color-primary`를 바꾸면 hover, active, subtle, border, focus가 다시 계산됩니다.
주요 버튼은 보정된 --ds-color-action과 --ds-on-action 짝 토큰을 사용하며,
상태색(위험·성공 등)은 브랜드색과 분리합니다. 실제 브랜드·테마별 대비는 별도로 확인하세요.
상위 문서의 font-size를 고정하지 않으며, 중첩된 Client/Admin 영역도 독립적으로 동작합니다.

1. 공통 핵심: Button, Input/Textarea/Search, Checkbox/Radio/Switch, Select/Menu/Popover, Card, Table, Dialog/Bottom Sheet.
2. 사용자단: Hero/Carousel, Product Card, Banner, Stepper/Wizard, FAB.
3. 관리자단: Toast, Sidebar/Header, Metric Widget, Filter Bar, Pagination/Per-page.
4. 공통 확장: Date, Upload, Slider, Combobox, Tag Input, Drawer/Context Menu, Tabs/Accordion/Segmented, Alert/Tooltip/Loading, Avatar/Link/List/Breadcrumb, Empty/Timeline/Rating.
5. 관리자 데이터 확장: Bulk Action, Inline Edit, Column Settings, 계층 선택, Command Palette, JSON/Audit Log, Split Pane, Sortable List, 오류 템플릿.
6. 사용자 탐색 확장: GNB/Footer/Tab Bar, Search Overlay, Quantity/Sticky CTA, Review, Cookie Notice, Onboarding Tour.

입력 오류는 네이티브 validation과 `aria-invalid`/`aria-describedby`를 사용합니다.
버튼·링크·입력·summary에는 focus-visible을 제공하며, disabled는 실제 입력 가능한 요소에만,
invalid는 검증 가능한 입력에만 적용합니다. 정적 Card/Badge/Divider에는 불필요한 ARIA 상태를 넣지 않습니다.
작은 Admin 컨트롤도 터치 기기에서는 최소 44px 높이를 사용합니다.
Dialog/Drawer는 Escape·포커스 제한·복귀를 네이티브 dialog에 맡깁니다.
탭은 방향키·Home·End, 정렬 목록은 드래그 외 위/아래 버튼으로 조작할 수 있습니다.
계층 선택은 네이티브 details와 체크박스 구조이며 별도의 ARIA tree 위젯은 사용하지 않습니다.

데모 데이터 변경은 메모리에서 처리합니다. 업로드는 최대 10MB 파일의 **로컬 읽기 진행률**이며
서버 전송이 아닙니다. 검색·결제·인라인 편집 저장은 서버에 연결되지 않습니다.
쿠키 동의 데모만 `ds-demo-consent` 키로 현재 브라우저에 선택을 저장합니다.
Date Picker는 한국어 커스텀 달력을, Combobox는 검색형 선택 UI를 제공합니다.
HTML popover, color-mix, dialog를 지원하는 최신 브라우저를 대상으로 합니다.

## 추가 파운데이션

사이드바에서 Elevation & Shadow, Border & Radius, Layout & Grid, Iconography,
Motion & Animation 페이지를 열면 토큰 설명, 실제 예제, 복사 가능한 CSS·HTML을 확인할 수 있습니다.

- `tokens.css`: `--ds-*` 토큰과 재사용 가능한 `.ds-surface`, `.ds-elevation-*`, `.ds-container`, `.ds-grid`, `.ds-icon`, `.ds-action` 클래스.
- Color에서 선택한 CSS 팔레트는 문서의 `:root`에도 적용되어 파운데이션 예제가 즉시 갱신됩니다.
- 제품에서는 `tokens.css`를 로드한 뒤 Color에서 내보낸 `:root` CSS를 로드하세요. 제품에 필요한 정적 파일은 빌드한 `dist/`에서 가져옵니다.
- 그림자는 `--ds-shadow-source`(기본 `--ds-ui-text`)와 `color-mix()`로 생성합니다. 브랜드 톤은 `--ds-ui-primary`로 소스를 변경하세요. 소스와 파생 토큰은 같은 테마 범위에서 정의해야 합니다.
- 반투명 표면은 `--ds-ui-surface`, 배경막은 `--ds-overlay-source`(기본 `--ds-gray-100`)를 참조합니다. `color-mix()` 지원 브라우저가 필요합니다.
- 그리드는 모바일 4열, 768px부터 8열, 1024px부터 12열입니다. breakpoint 변수는 참조용이며 CSS 미디어 쿼리는 동일한 px 리터럴을 사용합니다.
- 모션 감소 설정에서는 duration을 0ms로 변경합니다. 사용자 정의 애니메이션에도 해당 토큰과 미디어 쿼리를 적용하세요.

JSP와 React에서 함께 사용할 수 있는 프레임워크 독립형 디자인 시스템 가이드입니다.

## 실행

Node.js 20.19 이상인 20.x 또는 Node.js 22.12 이상이 필요합니다. React와 React DOM은 안정 버전 19.3.1로 고정했습니다.

```sh
npm ci
npm run dev
```

개발 서버는 `http://localhost:5517/`에 열립니다. 배포 파일은 `npm run build`로 `dist/`에 만들고 `npm run preview`로 확인합니다.

## 구조

```text
src/
  app/                         앱 셸, 라우팅, 사용자 설정
  pages/                       Foundation 및 문서 페이지
  components/
    common/                    Button, Input, DatePicker, Modal, Table 등
    navigation/                Sidebar, SettingsToolbar
    documentation/             CodeBlock, Preview
    foundation/                Typography, Palette, StatusColors, FoundationDetails
    product/                   종류별 HTML 컴포넌트 CSS와 동작 스크립트
  content/                     문서 내용과 코드 예제
  styles/                      공통 스타일, 토큰, 테마와 제품 CSS 진입점
  utils/                       공통 계산 함수
```

공용 UI는 `src/components/common/<컴포넌트>/index.jsx`와 같은 폴더의 `index.css`에서 관리합니다. 사용자·관리자 미리보기는 같은 공용 UI를 사용하고, `src/app/usePreviewTheme.js`의 설정과 `ThemeScope`로 밀도와 색상 모드를 적용합니다. 문서의 고급 상호작용 예제에는 독립 실행용 동작 스크립트를 함께 사용합니다.

독립 실행 예제는 개발 서버와 배포 빌드에서 기존 파일명 `tokens.css`, `components.css`, `theme.css`, `forms.js` 등을 사용합니다. 배포 시 `dist/`에서 필요한 파일을 복사하세요.

## 스타일을 어디에 작성할까?

| 결정할 내용 | 관리 위치 | 예시 |
| --- | --- | --- |
| 여러 컴포넌트가 공유하는 값 | `src/styles/tokens.css`, `scope.css` | 간격 단위, 사용자·관리자별 컨트롤 높이 |
| 컴포넌트 자체의 모양과 상태 | `src/components/common/<컴포넌트>/index.css` | Button 크기, 아이콘과 글자 간격, 비활성 상태 |
| 자식 요소의 배치 | `src/components/product/Layout/Layout.css` | `ds-cluster--center`로 버튼 묶음 중앙 정렬 |
| 공통 컴포넌트 사이의 간격 | `src/styles/spacing.css` | `.ds-detail-navigation + .ds-button-group` 위쪽 여백 |
| 특정 화면의 콘텐츠 표현 | 해당 JSX 옆 CSS | `Reservation.css`의 예약 달력과 회차 선택 영역 |

페이지 이름을 지워도 의미가 통하는 규칙은 기존 공통 컴포넌트와 레이아웃 옵션부터 확인합니다. 예를 들어 공지사항의 목록 버튼에는 `<Button size="lg">`를 사용하고 부모에 `ds-cluster ds-cluster--center`를 적용합니다. 페이지에서 버튼의 높이와 내부 간격을 덮어쓰지 않습니다.

새 옵션은 다른 화면에서도 같은 의미와 동작으로 쓸 수 있을 때 공통으로 추가하고 문서 예제에 반영합니다. 특정 콘텐츠에만 필요한 규칙은 해당 화면에 둡니다.

### 목록과 상세 화면 조립

`src/components/common/Listing`에서 분류, 검색, 결과 요약, 게시판, 카드 목록을 가져옵니다. 상세 제목과 본문, 이전글·다음글은 `src/components/common/Detail`에서 가져옵니다. 화면은 데이터, 필터 상태, 이동 동작을 관리합니다.

배포 파일의 `tokens.css`, `components.css`, `theme.css`를 순서대로 불러오면 다음 HTML에도 간격이 적용됩니다.

```html
<section class="client-theme">
  <form class="ds-search-form ds-search-form--filters" role="search">
    <label>제목<input class="ds-input" type="search" name="query"></label>
    <button class="ds-button">검색</button>
  </form>
  <div class="ds-list-header">총 1건</div>
  <div class="ds-board-list">
    <button type="button" class="ds-board-list__item">시설 이용 안내<span>2026.12.16</span></button>
  </div>
  <nav class="ds-pagination ds-pagination--numbered" aria-label="페이지 이동">
    <button class="ds-button" aria-current="page">1</button>
  </nav>
</section>
```

인접한 형제 요소 사이에 간격이 적용됩니다. `ds-flow`는 나머지 요소에도 기본 세로 간격이 필요할 때만 부모에 추가합니다. 같은 축에 별도의 `gap`을 주면 간격이 합산됩니다. 검색과 페이지 이동 동작은 사용하는 앱에서 연결합니다.

## Color 사용법

1. 적용된 테마의 색상을 고정한 상태로 시작합니다. 색상 추가·삭제로 2–6색을 구성하고, 저장된 편집 초안이 있으면 복원합니다.
2. 색상 선택기나 HEX 입력으로 색을 변경하면 자동으로 고정됩니다. 고정을 해제하면 추천 대상이 됩니다.
3. 네 가지 템플릿을 비교하고 원하는 조합을 선택합니다. 새 조합 추천은 고정되지 않은 색만 바꿉니다.
   각 템플릿은 색상별 10–100의 10단계와 자동 Gray 단계를 표시합니다. 원본 색은 60에 유지되며, 같은 계열은 blue, blue-2처럼 구분합니다. Gray는 사용자의 최대 6색 제한과 별도로 생성됩니다.
4. 미리보기 토큰에서 선택한 색상과 Light/Dark 결과를 확인합니다. 편집·추천은 전체 테마를 변경하지 않습니다.
5. ‘선택한 테마 적용’을 누르면 전체 문서·헤더·URL·저장값이 함께 갱신됩니다. ‘적용된 테마로 되돌리기’는 초안을 취소합니다.
6. CSS 토큰 영역은 초안의 원본·단계·브랜드 역할을 내보냅니다. CSS 복사는 문서 테마를 변경하지 않습니다.

버튼은 Primary 채움, Primary 계열의 테두리·텍스트로 표현한 Secondary, 중립 회색의 Tertiary 순서로 강조합니다. 팔레트의 Secondary 색과 Secondary 버튼은 별개이며, 밝은 Primary는 보조 버튼 텍스트에 같은 색상 계열의 어두운 파생색을 적용합니다.

추천은 고정 색의 색상각을 바탕으로 한 규칙 방식입니다. 첫 두 색은 Primary와 Secondary, 추가 색은 Accent·Accent 2 등으로 배정합니다.
배경·표면·본문·테두리는 모드 토큰이 결정하며, 의미 색상과 차트 2~5는 브랜드에 연동하지 않습니다.
공유 URL은 brand와 전체 palette를 포함합니다. 다른 브라우저에서도 적용된 조합을 복원하며, 초안은 해당 브라우저에 따로 저장합니다.

## 공통 컴포넌트 스타일 위치

- 수정 전 해당 컴포넌트의 JSX와 `src/components/common/<이름>/index.css`를 먼저 읽는다. 기본 모양, 크기 옵션, 상태, 반응형 규칙은 해당 파일 한 곳에 둔다. 제품 CSS나 문서 CSS에서 공통 선택자를 다시 정의하지 않는다.
- 원시 값은 `src/styles/tokens.css`, Client와 Admin별 크기 및 간격 변수는 `scope.css`, 모드와 상태 색은 `theme.css`, 공통 초기화는 `controls.css`에서 관리한다. 개별 컴포넌트는 변수를 참조한다.
- Input과 Select의 높이, 패딩, 테두리, 포커스와 오류 상태는 각 폴더에서 수정한다. Textarea는 Input을 기반으로 여러 줄에만 필요한 스타일을 추가한다. 폼 그룹·라벨·도움말·오류 문구·버튼 배치는 `common/Form`, 검색 조합은 `common/Search`에 둔다.
- 다른 컴포넌트를 조합할 때는 기존 옵션을 먼저 사용한다. 꼭 필요한 조합 전용 배치만 조합을 소유한 파일에 둔다. 예를 들어 달력 버튼 자리 확보는 DatePicker에서 처리한다.
- JSX에서 공통 CSS를 불러오고 독립 HTML용 `src/styles/common.css`에도 같은 파일을 한 번 등록한다. 코드 예시에는 원본 CSS를 `?raw`로 읽어 사용한다. CSS 경로 변경 시 문서, 독립 HTML, Client와 Admin 양쪽을 검증한다.
