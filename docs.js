/* Documentation shell. Product primitives live in components.css + theme.css. */
(() => {
  'use strict';
  const root = document.documentElement;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const saved = window.dsInitialPreferences || {};
  const state = {
    scope: ['client', 'admin', 'compare'].includes(saved.scope) ? saved.scope : 'client',
    device: ['desktop', 'tablet', 'mobile'].includes(saved.device) ? saved.device : 'desktop',
    mode: saved.mode === 'dark' ? 'dark' : 'light',
    brand: /^#[0-9a-f]{6}$/i.test(saved.brand || '') ? saved.brand : '#6750a4',
    palette: /^(?:[0-9a-f]{6},){1,5}[0-9a-f]{6}$/i.test(saved.palette || '') ? saved.palette : '6750a4,d8a71d,10b981',
  };
  state.palette = [state.brand.slice(1), ...state.palette.split(',').slice(1)].join(',').toLowerCase();
  const badge = scope => `<span class="docs-badge" data-badge="${scope}">${scope === 'common' ? '공통' : scope === 'client' ? 'Client' : 'Admin'}</span>`;
  const groups = [
    ['Layout', 'common', [['container','Container'],['grid','Grid'],['stack','Stack'],['cluster','Cluster'],['section','Section'],['divider','Divider'],['split-pane','Split Pane','admin']]],
    ['Actions','common', [['button','Button'],['link','Link'],['fab','FAB','client'],['sticky-cta','Sticky CTA','client'],['back-to-top','Back to Top','client'],['share','Share','client']]],
    ['Forms','common', [['form-layout','Form Layout'],['input','Input / Textfield / Search'],['textarea','Textarea'],['select','Select'],['combobox','Combobox / Autocomplete / Multi-select'],['selection','Checkbox / Radio / Switch'],['chip-filter','Chip Filter'],['segmented','Segmented Control'],['date-picker','Date Picker'],['time-picker','Time Picker'],['calendar','Calendar'],['slider','Slider'],['upload','File Upload'],['tag-input','Tag Input'],['color-picker','Color Picker'],['quantity','Quantity Stepper','client'],['identity','주소 검색 / 본인인증','client']]],
    ['Data Display','common', [['table','Table / Data Grid'],['list','List / Description List'],['card','Card'],['product-card','Product / Price Card','client'],['metric-card','Metric Card','admin'],['chart-card','Chart Card','admin'],['badge','Badge / Tag / Counter'],['avatar','Avatar'],['timeline','Timeline / Audit Log'],['tree','Tree View','admin'],['rating','Rating'],['code-viewer','Code / JSON Viewer','admin'],['image','Image / Gallery'],['icon','Icon'],['review','Review Block','client'],['cart','주문 요약 / 장바구니','client']]],
    ['Feedback','common', [['alert','Alert'],['banner','Banner','client'],['toast','Toast / Snackbar'],['progress','Progress / Spinner / Skeleton'],['empty','Empty State'],['tooltip','Tooltip'],['cookie','Cookie / Notice / 메인 팝업','client'],['coachmark','Coachmark / Tour','client'],['result','Result','client']]],
    ['Overlay','common', [['modal','Modal / Dialog'],['bottom-sheet','Bottom Sheet'],['drawer','Drawer'],['dropdown','Dropdown / Popover / Menu'],['context-menu','Context Menu'],['command','Command Palette','admin'],['search-overlay','Search Overlay','client'],['mobile-filter','모바일 필터 / 정렬','client']]],
    ['Navigation','common', [['tabs','Tabs'],['accordion','Accordion'],['breadcrumb','Breadcrumb'],['pagination','Pagination / Load More'],['stepper','Stepper / Wizard','client'],['gnb','GNB / Footer / Tab Bar','client'],['sidebar','Sidebar / Header','admin'],['page-header','Page Header','admin'],['notification','알림 센터 / 유저 메뉴','admin'],['skip-link','Skip Link / Visually Hidden']]],
    ['Admin Tools','admin', [['dashboard','Dashboard'],['filter-bar','Filter Bar / Toolbar'],['saved-view','Saved View / Filter'],['bulk-action','Bulk Action Bar'],['column-settings','Column Settings'],['inline-edit','Inline Edit'],['sortable','Sortable List'],['table-advanced','Table 고급 기능'],['edit-layout','등록 / 수정 / 상세 레이아웃'],['permissions','권한 매트릭스'],['transfer','Transfer']]],
    ['Client Blocks','client', [['hero','Hero'],['carousel','Carousel'],['user-menu','사용자 메뉴'],['auth','Auth 템플릿'],['board','게시판 / 첨부파일'],['faq','FAQ']]],
  ];
  const layouts = {
    container: { description: '콘텐츠의 최대 너비와 좌우 여백을 일정하게 유지합니다.', className: 'ds-container', tokens: ['--ds-container-max','--ds-container-padding'], markup: '<div class="ds-container"><div class="docs-demo-box">콘텐츠 영역 · 최대 75rem</div></div>', variant: '<div class="ds-container" style="--ds-container-max:36rem"><div class="docs-demo-box">좁은 컨테이너 · 36rem</div></div>', anatomy: ['Container: 중앙 정렬과 좌우 padding', 'Content: 너비가 유동적인 콘텐츠'] },
    grid: { description: '화면 너비에 맞춰 콘텐츠를 열과 행으로 정렬합니다.', className: 'ds-grid ds-grid--auto', tokens: ['--ds-grid-gutter','--ds-grid-columns'], markup: '<div class="ds-grid ds-grid--auto"><div class="docs-demo-box">항목 1</div><div class="docs-demo-box">항목 2</div><div class="docs-demo-box">항목 3</div></div>', variant: '<div class="ds-grid" style="--ds-grid-columns:2"><div class="docs-demo-box">2열 A</div><div class="docs-demo-box">2열 B</div></div>', anatomy: ['Grid: 열 정의와 gutter', 'Item: min-width: 0으로 넘침 방지'] },
    stack: { description: '콘텐츠를 세로로 쌓고 스코프에 맞는 간격을 적용합니다.', className: 'ds-stack', tokens: ['--ds-space-8','--ds-space-16','--ds-space-32'], markup: '<div class="ds-stack"><div class="docs-demo-box">제목</div><div class="docs-demo-box">본문</div><div class="docs-demo-box">부가 정보</div></div>', variant: '<div class="ds-stack ds-stack--compact"><div class="docs-demo-box">Compact</div><div class="docs-demo-box">간격 1단위</div></div><div class="ds-stack ds-stack--loose"><div class="docs-demo-box">Loose</div><div class="docs-demo-box">간격 4단위</div></div>', anatomy: ['Stack: display: grid', 'Children: DOM 순서대로 세로 배치'] },
    cluster: { description: '요소를 가로로 나열하고 공간이 부족하면 다음 줄로 넘깁니다.', className: 'ds-cluster', tokens: ['--ds-space-16'], markup: '<div class="ds-cluster"><span class="docs-demo-box">전체</span><span class="docs-demo-box">진행 중</span><span class="docs-demo-box">완료</span><span class="docs-demo-box">보관됨</span></div>', variant: '<div class="ds-cluster ds-cluster--between"><span class="docs-demo-box">시작</span><span class="docs-demo-box">끝</span></div>', anatomy: ['Cluster: flex + wrap', 'Children: 순서를 유지하는 인라인 콘텐츠'] },
    section: { description: '관련 콘텐츠를 제목과 함께 하나의 의미 있는 구획으로 묶습니다.', className: 'ds-section', tokens: ['--ds-space-32','--ds-fs-xl','--ds-space-16'], markup: '<section class="ds-section"><h3 class="ds-section__title">프로젝트 개요</h3><p>관련된 내용을 하나의 섹션으로 묶습니다.</p></section>', variant: '<section class="ds-section" style="padding-block:var(--ds-space-16)"><h3 class="ds-section__title">작은 섹션</h3><p>간결한 정보 영역에 사용합니다.</p></section>', anatomy: ['Section: 의미 있는 section 요소', 'Title: 문서 위계에 맞는 heading', 'Body: 관련 콘텐츠'] },
    divider: { description: '서로 다른 주제 사이에 구분선을 표시합니다.', className: 'ds-divider', tokens: ['--ds-ui-border','--ds-space-16'], markup: '<div class="ds-stack"><p>기본 정보</p><hr class="ds-divider"><p>추가 정보</p></div>', variant: '<hr class="ds-divider" style="border-top-style:dashed">', anatomy: ['Divider: 주제 전환을 나타내는 hr 요소'] },
    'split-pane': { description: '관리 화면을 목록과 상세 영역으로 나누고 비율을 조절합니다.', className: 'ds-split', tokens: ['--ds-split-start','--ds-space-16'], markup: '<div class="ds-stack"><label>목록 영역 너비 <input type="range" min="25" max="65" value="40" data-layout-split aria-label="목록 영역 너비 비율"></label><div class="ds-split"><div class="docs-demo-box">목록</div><div class="docs-demo-box">상세 내용</div></div></div>', variant: '<div class="ds-split" style="--ds-split-start:30%"><div class="docs-demo-box">30%</div><div class="docs-demo-box">70%</div></div>', anatomy: ['Control: 키보드로 조절 가능한 range', 'Start pane: 목록', 'End pane: 상세, 좁은 화면에서는 아래 배치'] },
  };
  const implementations = { ...layouts, ...window.DS_CORE_DOCS, ...window.DS_DISPLAY_DOCS, ...window.DS_NAV_DOCS, ...window.DS_CLIENT_DOCS, ...window.DS_ADMIN_DOCS, ...window.DS_ADVANCED_FORM_DOCS };
  const entries = groups.flatMap(([category, defaultScope, items]) => items.map(([id, title, scope]) => ({id: `component-${id}`, key: id, title, scope: scope || defaultScope, category, implementation: implementations[id]})));
  const primitiveCss = {
    container: '.ds-container { box-sizing: border-box; width: 100%; max-width: calc(var(--ds-container-max) + 2 * var(--ds-container-padding)); margin-inline: auto; padding-inline: var(--ds-container-padding); }',
    grid: '.ds-grid { display: grid; grid-template-columns: repeat(var(--ds-grid-columns), minmax(0, 1fr)); gap: var(--ds-grid-gutter); }\n.ds-grid > * { min-width: 0; }\n.ds-grid--auto { grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); }',
    stack: '.ds-stack { display: grid; gap: var(--ds-space-16); min-width: 0; }\n.ds-stack--compact { gap: var(--ds-space-8); }\n.ds-stack--loose { gap: var(--ds-space-32); }',
    cluster: '.ds-cluster { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ds-space-16); }\n.ds-cluster--between { justify-content: space-between; }',
    section: '.ds-section { padding-block: var(--ds-space-32); }\n.ds-section__title { margin: 0 0 var(--ds-space-16); font-size: var(--ds-fs-xl); }',
    divider: '.ds-divider { border: 0; border-top: 1px solid var(--ds-ui-border); width: 100%; margin-block: calc(var(--ds-spacing-unit) * 3); }',
    'split-pane': '.ds-split { display: grid; grid-template-columns: minmax(0, var(--ds-split-start, 40%)) minmax(0, 1fr); gap: var(--ds-space-16); }\n@container ds-preview (max-width: 480px) { .ds-split { grid-template-columns: 1fr; } }\n@media (max-width: 480px) { .ds-split { grid-template-columns: 1fr; } }',
  };
  const extraPages = [
    ...window.DSGuide.pages.map(p=>[p.id,p.title,p.description]),
    ['z-index','Z-index','레이어 순서는 base → raised → dropdown → sticky → overlay → modal → toast입니다.'],
    ['focus-ring','Focus Ring','키보드 포커스는 브랜드색 기반 2px 외곽선과 4px 간격으로 표시합니다.'],
    ['disabled-rules','Disabled 규칙','입력·버튼처럼 조작 가능한 요소에만 disabled를 적용합니다. 비활성 요소는 opacity: .5로 구별하고 조작을 막습니다. 정적인 레이아웃에는 적용하지 않습니다.'],
    ['theme-bridge','Scope / Token Bridge','스코프·브랜드·Light/Dark를 서로 독립적으로 조합합니다. 문서 UI에는 제품 스코프를 적용하지 않습니다.'],
  ];
  window.DS_DOCS = { state, entries, routes: Object.fromEntries([...entries.map(e => [e.id, `${e.category} / ${e.title}`]), ...extraPages.map(([id,title]) => [id,title])]) };

  // Keep the existing Foundation destinations and replace stage-based component navigation.
  const oldNav = document.querySelector('.sidebar nav');
  const foundation = oldNav.querySelector('[data-nav-group-toggle="foundation"]').closest('li');
  const foundationList = foundation.querySelector('#foundation-subnav');
  for (const [id,title] of extraPages.filter(([id])=>!window.DSGuide.pages.some(p=>p.id===id))) foundationList.insertAdjacentHTML('beforeend', `<li><a class="nav-link" href="#${id}">${title}</a></li>`);
  oldNav.replaceChildren();
  oldNav.insertAdjacentHTML('beforeend', '<label class="docs-search">컴포넌트 검색<input type="search" data-docs-search placeholder="이름 또는 기능 검색" autocomplete="off"></label><p class="docs-search-result" data-search-result role="status" hidden></p>');
  const foundationGroup = document.createElement('ul'); foundationGroup.className = 'nav-list'; foundationGroup.append(foundation);
  oldNav.insertAdjacentHTML('beforeend', '<a class="nav-link" href="#getting-started">Getting Started</a>');
  oldNav.append(foundationGroup);
  const catalogue = document.createElement('div'); catalogue.className = 'docs-catalogue';
  catalogue.innerHTML = `<h2 class="docs-nav-heading">Components</h2>${groups.map(([category]) => `<details class="docs-nav-category" open><summary>${category}</summary><ul class="nav-list">${entries.filter(e=>e.category === category).map(e=>`<li data-catalogue-entry><a class="subnav-link docs-component-link" href="#${e.id}"><span>${e.title}</span>${badge(e.scope)}${e.implementation ? '' : '<span class="docs-planned" aria-label="준비 중">준비 중</span>'}</a></li>`).join('')}</ul></details>`).join('')}`;
  oldNav.append(catalogue);
  oldNav.insertAdjacentHTML('beforeend', '<a class="nav-link" href="#patterns">Patterns / Templates</a><a class="nav-link" href="#guidelines">Guidelines</a>');
  oldNav.insertAdjacentHTML('beforeend', '<a class="nav-link" href="#validation-tools">검증 도구</a><a class="nav-link" href="#changelog">Changelog / 구현 현황</a>');

  const toolbar = document.createElement('div'); toolbar.className = 'docs-toolbar';
  toolbar.innerHTML = `<div class="docs-segment" role="group" aria-label="프리뷰 스코프">${['client','admin','compare'].map(v=>`<button type="button" data-docs-scope="${v}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div><label>Device <select data-docs-device><option value="desktop">Desktop</option><option value="tablet">Tablet · 768</option><option value="mobile">Mobile · 375</option></select></label><label>Mode <select data-docs-mode><option value="light">Light</option><option value="dark">Dark</option></select></label><a class="docs-applied-theme" href="#color-selection" aria-label="적용된 테마 편집"><span>적용된 테마</span><span class="docs-applied-swatch" aria-hidden="true"></span><output data-docs-brand-label></output><span class="docs-theme-edit">테마 편집 ↗</span></a>`;
  document.querySelector('.topbar').append(toolbar);
  // The original typography mode belongs to its Foundation page, not to the global header.
  const typeSwitch = document.querySelector('.mode-switch');
  document.querySelector('[data-page="typography"]').append(typeSwitch);
  typeSwitch.setAttribute('aria-label','Typography 토큰 보기');
  const content = document.querySelector('.content');
  function addPage(id, title, description, scope, body, status = 'Beta') {
    const section = document.createElement('section');
    section.className = 'section docs-page'; section.id = id; section.dataset.page = id; section.hidden = true;
    section.innerHTML = `<div class="breadcrumb">${esc(window.DS_DOCS.routes[id])}</div><div class="docs-title-row"><h1>${esc(title)}</h1>${scope ? badge(scope) : ''}<span class="docs-status">${status}</span></div><p class="docs-lead">${esc(description)}</p>${body}`;
    content.append(section);
    return section;
  }
  const table = (headers, rows) => `<div class="table-wrap"><table class="token-table"><thead><tr>${headers.map(v=>`<th scope="col">${esc(v)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const copyBlock = (code, id, title) => `<div class="docs-code-panel" id="${id}" role="tabpanel" aria-labelledby="${id}-tab" ${title === 'HTML' ? '' : 'hidden'}><pre class="docs-code"><code>${esc(code)}</code></pre><button class="docs-control" type="button" data-docs-copy>코드 복사</button></div>`;
  function template(entry) {
    const item = entry.implementation;
    if (!item) return `<div class="docs-scope-notice" data-scope-notice></div><div class="docs-empty"><strong>준비 중인 컴포넌트</strong><p>공통·Client·Admin 컴포넌트와 확장 Forms를 제공합니다. 이 항목의 구현과 실행 예제는 해당 후속 단계에서 추가합니다.</p><a href="#component-card">완성된 Card 문서 보기 →</a></div>`;
    const runtimeFiles = [...new Set([...(item.dependencies || []), ...(item.runtime ? [item.runtime] : [])])];
    const html = `<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<link rel="stylesheet" href="./tokens.css">\n${(item.stylesheets || []).map(file => '<link rel="stylesheet" href="./' + file + '">\n').join('')}<link rel="stylesheet" href="./components.css">\n<link rel="stylesheet" href="./theme.css">\n<style>:root { --ds-color-primary: ${state.brand}; --ds-color-secondary: #${state.palette.split(',')[1]}; --ds-color-accent: #${state.palette.split(',')[2] || state.palette.split(',')[1]}; }</style>\n</head>\n<body>\n<div data-color-mode="light">\n<main class="${entry.scope === 'admin' ? 'admin' : 'client'}-theme">\n${item.markup.replaceAll(' class="docs-demo-box"','').replaceAll('{{id}}','example-main').replace(/href="#(component-[^"]+)"/g,'href="./index.html#$1"')}\n</main>\n</div>\n<script src="./theme.js"></script>\n${item.script ? '<script src="./forms.js"></script>\n' + runtimeFiles.map(file => '<script src="./' + file + '"></script>\n').join('') : ''}${entry.key === 'split-pane' ? '<script>document.querySelector("[data-layout-split]").addEventListener("input", e => document.querySelector(".ds-split").style.setProperty("--ds-split-start", e.target.value + "%"));</script>\n' : ''}</body>\n</html>`;
    const css = `/* Load tokens.css, components.css, theme.css in this order. */\n/* Density: .client-theme / .admin-theme; mode: data-color-mode. */\n${item.css || primitiveCss[entry.key]}\n/* Scope bridge and semantic tokens: components.css + theme.css */`;
    const js = item.script || (entry.key === 'split-pane' ? `document.querySelector('[data-layout-split]').addEventListener('input', event => {\n  document.querySelector('.ds-split').style.setProperty('--ds-split-start', event.target.value + '%');\n});` : '// 네이티브 HTML + CSS로 동작합니다. 별도 JavaScript가 필요하지 않습니다.');
    return `<div class="docs-scope-notice" data-scope-notice></div>
      <section class="docs-block"><h2>1. Live Preview</h2><p class="docs-note">${entry.key === 'grid' ? 'Auto grid는 프리뷰 너비를 기준으로 줄바꿈합니다.' : '헤더의 Scope · Device · Mode가 아래 프리뷰에 적용됩니다.'} Compare는 같은 마크업을 두 스코프로 보여줍니다.</p><div data-layout-preview></div></section>
      <section class="docs-block"><h2>2. Variants / Sizes</h2><div data-layout-variants></div></section>
      <section class="docs-block"><h2>3. States</h2><p>${item.stateGuide || (entry.key === 'split-pane' ? '너비 슬라이더는 Tab으로 초점을 옮기고 방향키로 조절합니다.' : '정적 레이아웃에는 hover·focus·disabled·invalid·loading을 부여하지 않습니다. 내부 컨트롤의 상태는 각 컴포넌트 문서에서 정의합니다.')}</p>${item.states ? '<div data-core-states></div>' : ''}</section>
      <section class="docs-block"><h2>4. Anatomy</h2><ol class="docs-anatomy">${item.anatomy.map(v=>`<li>${esc(v)}</li>`).join('')}</ol></section>
      <section class="docs-block"><h2>5. 스코프별 스케일 비교</h2>${table(['토큰 / 속성','Client','Admin'],[['기본 글자','16px','14px'],['간격 단위','8px','4px'],['Control sm / md / lg','36 / 44 / 52px','28 / 36 / 44px'],['Card / Box radius','16px','8px'],['Control radius','8px','4px'],['Elevation','shadow-md','shadow-sm']])}<p class="docs-note">컨트롤 높이는 입력·버튼의 공통 브리지 기준입니다. 터치 기기에서는 최소 44px을 보장합니다. 링크와 정적 레이아웃에는 고정 높이를 부여하지 않습니다.</p></section>
      <section class="docs-block"><h2>6. Token Usage</h2><div data-token-usage></div></section>
      <section class="docs-block"><h2>7. Code</h2><p>HTML을 이 프로젝트 폴더에 저장하면 실행할 수 있습니다. <a href="./components.css">전체 컴포넌트 CSS</a> · <a href="./theme.css">컬러·의미 토큰 CSS</a>${item.script ? ' ? <a href="./forms.js">Forms JS</a>' : ''}${runtimeFiles.map(file => ' ? <a href="./' + file + '">' + file + '</a>').join('')}</p><div class="docs-code-tabs" role="tablist" aria-label="${esc(entry.title)} 코드">${['HTML','CSS','JavaScript'].map((name,i)=>`<button type="button" role="tab" id="${entry.id}-code-${i}-tab" aria-controls="${entry.id}-code-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-code-tab>${name}</button>`).join('')}</div>${[html,css,js].map((code,i)=>copyBlock(code,`${entry.id}-code-${i}`,i === 0 ? 'HTML' : '')).join('')}<p class="docs-copy-result" role="status"></p></section>
      <section class="docs-block"><h2>8. 접근성 / 사용 가이드</h2><p>${item.a11y || 'DOM 순서와 읽기 순서를 일치시키세요. Section에는 문서 위계에 맞는 제목을 제공하고 정적 콘텐츠를 Tab 순서에 넣지 마세요.'}</p></section>
      <section class="docs-block"><h2>9. Do / Don't</h2><div class="docs-do-dont"><p><strong>Do</strong> ${item.do || '스코프 토큰과 의미 있는 HTML을 사용하고, 좁은 화면에서 줄바꿈을 허용하세요.'}</p><p><strong>Don't</strong> ${item.dont || '화면별로 임의의 px 간격을 반복하거나 정적 컨테이너에 disabled·button 역할을 넣지 마세요.'}</p></div></section>
      <section class="docs-block"><h2>10. Related Components</h2><div class="docs-related">${entries.filter(e=>e.implementation && e.id !== entry.id && (!item.related || item.related.includes(e.key))).slice(0,4).map(e=>`<a href="#${e.id}">${e.title}</a>`).join('')}</div></section>`;
  }
  entries.forEach(e => addPage(e.id, e.title, e.implementation?.description || `${e.category}에서 사용하는 ${e.title} 컴포넌트입니다.`, e.scope, template(e), e.implementation ? 'Beta' : 'Planned'));
  extraPages.forEach(([id,title,description]) => {
    const guide=window.DSGuide.pages.find(p=>p.id===id);
    if(guide){addPage(id,title,description,null,guide.body,'Beta');return;}
    const tokens = id === 'z-index' ? ['--ds-z-base','--ds-z-raised','--ds-z-dropdown','--ds-z-sticky','--ds-z-overlay','--ds-z-modal','--ds-z-toast'] : id === 'focus-ring' ? ['--ds-color-focus','--ds-border-width-md','--ds-focus-offset'] : [];
    const bridge = `${table(['축','설정','영향'],[['Scope','.client-theme / .admin-theme','폰트·간격·컨트롤 높이·라디우스·그림자 강도'],['Brand',':root의 --ds-color-primary','hover·active·subtle·border·focus·link·선택·chart-1'],['Mode','data-color-mode="light" / "dark"','배경·표면·텍스트·테두리·의미색 명도']])}<h2>기본 밀도</h2>${table(['토큰','Client','Admin'],[['--ds-base-font-size','1rem','0.875rem'],['--ds-spacing-unit','0.5rem','0.25rem'],['--ds-space-16','1rem','0.5rem'],['--ds-fs-lg','1.25rem','1.09375rem'],['--ds-control-height-md','44px','36px'],['--ds-component-radius','radius-lg','radius-md'],['--ds-control-radius','radius-md (8px)','radius-sm (4px)'],['--ds-component-elevation','shadow-md','shadow-sm']])}<h2>고정 의미 색상</h2><p>success · warning · danger · info는 --ds-semantic-* 토큰으로 관리합니다. 각 색상은 --ds-status-*-subtle / border / hover와 --ds-on-*를 제공합니다. Warning 위에는 어두운 글자색을 사용합니다. 상태 메시지는 아이콘과 텍스트를 병행하세요. Chart 1만 브랜드에 연동되고 2~5는 독립 팔레트입니다.</p><p>로드 순서: tokens.css → components.css → theme.css. 프리뷰 바깥에 data-color-mode를, 안쪽에 스코프 클래스를 적용합니다. 중첩된 Client/Admin도 간격 파생 토큰을 각각 다시 계산합니다.</p>`;
    addPage(id,title,description,null, id === 'theme-bridge' ? bridge : tokens.length ? table(['토큰','기본값'],tokens.map(t=>[t,getComputedStyle(root).getPropertyValue(t).trim()])) : `<p class="docs-note">${id === 'disabled-rules' ? '비활성·오류·로딩 상태는 2단계부터 입력·액션 컴포넌트별로 구현합니다.' : '문서 상세 내용은 8단계에서 제공합니다.'}</p>`, tokens.length || ['disabled-rules','theme-bridge'].includes(id) ? 'Beta' : 'Planned');
  });
  document.querySelector('[data-docs-mount]').remove();

  // Brand-derived vs fixed semantic tokens, always visible together on Color.
  const colorComparison = document.createElement('section'); colorComparison.className = 'docs-block docs-color-comparison';
  colorComparison.innerHTML = '<h3>미리보기 토큰 · 브랜드 파생 / 고정 의미 색상</h3><p>Palette에서 선택 중인 조합을 보여줍니다. 브랜드 파생 토큰만 선택에 연동되고, 의미 색상과 차트 2~5는 독립적으로 유지됩니다. 전체 문서에는 테마 적용 후 반영됩니다.</p><div data-color-comparison></div>';
  document.querySelector('#palette-review').after(colorComparison);

  const appliedPalette = () => [state.brand, ...state.palette.split(',').slice(1).map(hex => '#' + hex)];
  window.DS_DOCS.getAppliedPalette = appliedPalette;
  window.DS_DOCS.applyPalette = colors => {
    if (!Array.isArray(colors) || colors.length < 2 || colors.length > 6 || !colors.every(hex => /^#[0-9a-f]{6}$/i.test(hex))) return false;
    state.brand = colors[0].toLowerCase();
    state.palette = colors.map(hex => hex.slice(1).toLowerCase()).join(',');
    persist(); sync();
    return true;
  };
  window.DS_DOCS.previewPalette = colors => renderColors(colors);

  function persist() {
    try { localStorage.setItem('ds-docs-preferences', JSON.stringify(state)); } catch {}
    const url = new URL(location.href);
    Object.entries(state).forEach(([key,value]) => url.searchParams.set(key,value));
    history.replaceState(null,'',url);
  }
  function luminance(hex) {
    const channels = hex.match(/[\da-f]{2}/gi).map(v=>parseInt(v,16)/255).map(v=>v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
    return channels.reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  }
  function applyBrand() {
    root.style.setProperty('--ds-color-primary',state.brand);
    const l = luminance(state.brand), white = 1.05/(l+.05), black = (l+.05)/.05;
    const onPrimary = white >= black ? '#ffffff' : '#000000';
    root.style.setProperty('--ds-on-primary',onPrimary);
    const colors = appliedPalette();
    root.style.setProperty('--ds-color-secondary',colors[1]);
    root.style.setProperty('--ds-color-accent',colors[2] || colors[1]);
    root.style.setProperty('--ds-on-secondary',luminance(colors[1]) > .179 ? '#000000' : '#ffffff');
    root.style.setProperty('--ds-on-accent',luminance(colors[2] || colors[1]) > .179 ? '#000000' : '#ffffff');
    toolbar.querySelector('[data-docs-brand-label]').textContent = state.brand.toUpperCase();
    toolbar.querySelector('.docs-applied-swatch').style.background = state.brand;
  }
  function preview(markup, scope, prefix) {
    markup = markup.replaceAll('{{id}}',prefix);
    const wrapper = document.createElement('div'); wrapper.className = 'docs-preview-frame';
    wrapper.innerHTML = `<div class="docs-preview-label">${scope === 'client' ? 'Client' : 'Admin'} · ${state.device} · ${state.mode}</div><div class="docs-preview-scroll"><div class="docs-preview-canvas" data-color-mode="${state.mode}" data-device="${state.device}"><div class="${scope}-theme docs-preview-content">${markup}</div></div></div>`;
    return wrapper;
  }
  function renderPreview(entry, section) {
    const notice = section.querySelector('[data-scope-notice]');
    const mismatch = entry.scope !== 'common' && state.scope !== 'compare' && state.scope !== entry.scope;
    notice.hidden = !mismatch;
    notice.innerHTML = mismatch ? `<p>${entry.scope === 'client' ? 'Client' : 'Admin'} 전용 컴포넌트예요. 현재 ${state.scope === 'client' ? 'Client' : 'Admin'} 스코프에서는 프리뷰를 표시하지 않습니다.</p><button type="button" class="docs-control" data-docs-scope="${entry.scope}">${entry.scope === 'client' ? 'Client' : 'Admin'}로 전환</button>` : '';
    if (!entry.implementation) return;
    for (const [selector,markup] of [['[data-layout-preview]',entry.implementation.markup],['[data-layout-variants]',entry.implementation.variant],['[data-core-states]',entry.implementation.states]]) {
      const host = section.querySelector(selector); if (!host || !markup) continue; host.replaceChildren(); host.classList.toggle('docs-compare',state.scope === 'compare');
      if (mismatch) { host.closest('.docs-block').hidden = true; continue; }
      host.closest('.docs-block').hidden = false;
      const scopes = state.scope === 'compare' ? ['client','admin'] : [state.scope];
      scopes.forEach(scope => {
        if (entry.scope !== 'common' && scope !== entry.scope) {
          const panel = document.createElement('div'); panel.className = 'docs-preview-unavailable'; panel.textContent = `${scope === 'client' ? 'Client' : 'Admin'} · ${entry.scope === 'admin' ? 'Admin' : 'Client'} 전용 컴포넌트예요.`; host.append(panel);
        } else host.append(preview(markup,scope,`${entry.id}-${scope}-${selector.replace(/[^a-z-]/g,'')}`));
      });
    }
    window.DSForms?.init(section);
    window.DSFeedback?.init(section);
    window.DSLayers?.init(section);
    window.DSClient?.init(section);
    window.DSAdmin?.init(section);
    window.DSDatePicker?.init(section);
    window.DSAdvancedForms?.init(section);
    const values = entry.implementation.tokens.map(token=> {
      const defaults = {'--ds-split-start':'40%'};
      const panels = section.querySelectorAll('[data-layout-preview] .docs-preview-content');
      const value = scope => {
        const element = Array.from(panels).find(p=>p.classList.contains(`${scope}-theme`));
        return element ? getComputedStyle(element).getPropertyValue(token).trim() || defaults[token] || '—' : '—';
      };
      return [token,value('client'),value('admin')];
    });
    section.querySelector('[data-token-usage]').innerHTML = table(['토큰','Client 현재값','Admin 현재값'],values);
  }
  function renderColors(colors = appliedPalette()) {
    const host = colorComparison.querySelector('[data-color-comparison]');
    host.dataset.colorMode = state.mode;
    host.style.setProperty('--ds-color-primary',colors[0]);
    host.style.setProperty('--ds-color-secondary',colors[1]);
    host.style.setProperty('--ds-color-accent',colors[2] || colors[1]);
    const swatch = (token,label,symbol='') => `<div class="docs-swatch"><span style="background:var(${token})" aria-hidden="true">${symbol}</span><div>${label}<code>${token}</code></div></div>`;
    host.innerHTML = `<div><h4>브랜드 변경에 연동</h4>${[['--ds-color-primary','Primary'],['--ds-color-secondary','Secondary'],['--ds-color-accent','Accent'],['--ds-color-action','UI tone'],['--ds-color-hover','Hover'],['--ds-color-active','Active'],['--ds-color-subtle','Subtle'],['--ds-color-border','Border'],['--ds-color-focus','Focus'],['--ds-color-link','Link'],['--ds-chart-1','Chart 1']].map(([token,label])=>swatch(token,label)).join('')}</div><div><h4>브랜드와 독립</h4>${[['success','성공','✓'],['warning','주의','!'],['danger','오류','×'],['info','정보','i']].map(([key,label,symbol])=>swatch(`--ds-status-${key}`,`${symbol} ${label}`)).join('')}${[2,3,4,5].map(n=>swatch(`--ds-chart-${n}`,`Chart ${n}`)).join('')}</div>`;
  }
  function sync() {
    applyBrand();
    toolbar.querySelectorAll('[data-docs-scope]').forEach(b=>{const active=b.dataset.docsScope === state.scope;b.setAttribute('aria-pressed',String(active));b.classList.toggle('is-active',active);});
    toolbar.querySelector('[data-docs-device]').value = state.device;
    toolbar.querySelector('[data-docs-mode]').value = state.mode;
    const id = location.hash.slice(1);
    const entry = entries.find(e=>e.id === id);
    if (entry) {
      const section = document.getElementById(entry.id);
      renderPreview(entry,section);
      const htmlCode = section.querySelector(`#${entry.id}-code-0 code`);
      if (htmlCode) htmlCode.textContent = htmlCode.textContent
        .replace(/--ds-color-primary: #[0-9a-f]{6};/i, `--ds-color-primary: ${state.brand};`)
        .replace(/--ds-color-secondary: #[0-9a-f]{6};/i, `--ds-color-secondary: ${appliedPalette()[1]};`)
        .replace(/--ds-color-accent: #[0-9a-f]{6};/i, `--ds-color-accent: ${appliedPalette()[2] || appliedPalette()[1]};`)
        .replace(/data-color-mode="(?:light|dark)"/, `data-color-mode="${state.mode}"`)
        .replace(/<main class="(?:client|admin)-theme">/, `<main class="${entry.scope === 'common' ? (state.scope === 'admin' ? 'admin' : 'client') : entry.scope}-theme">`);
    }
    renderColors(window.DS_PALETTE?.colors || appliedPalette());
    window.dispatchEvent(new Event('ds:docs-settings'));
  }
  window.DS_DOCS.onRoute = sync;
  document.addEventListener('click', async event => {
    if (event.target.closest('.skip-link')) {
      event.preventDefault();
      document.getElementById('main-content').focus();
      document.getElementById('main-content').scrollIntoView({block:'start'});
    }
    const scopeButton = event.target.closest('[data-docs-scope]');
    if (scopeButton) { state.scope = scopeButton.dataset.docsScope; persist(); sync(); }
    const tab = event.target.closest('[data-code-tab]');
    if (tab) {
      tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]').forEach(button=>{const active=button === tab;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;document.getElementById(button.getAttribute('aria-controls')).hidden=!active;});
    }
    const copy = event.target.closest('[data-docs-copy]');
    if (copy) {
      const text = copy.closest('.docs-code-panel').querySelector('code').textContent;
      const status = copy.closest('.docs-block').querySelector('[role="status"]');
      try { await navigator.clipboard.writeText(text); status.textContent='코드를 복사했습니다.'; }
      catch { status.textContent='자동 복사를 사용할 수 없습니다. 코드 영역을 선택해 복사하세요.'; }
    }
  });
  document.addEventListener('keydown', event=> {
    if (event.key === 'Escape' && document.querySelector('.sidebar').classList.contains('is-open')) {
      document.querySelector('.sidebar').classList.remove('is-open');
      document.querySelector('.menu-button').setAttribute('aria-expanded','false');
      document.querySelector('.menu-button').focus();
    }
    if (!event.target.matches('[data-code-tab]') || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    const tabs = Array.from(event.target.closest('[role="tablist"]').querySelectorAll('[role="tab"]'));
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length-1 : (tabs.indexOf(event.target)+(event.key === 'ArrowRight'?1:-1)+tabs.length)%tabs.length;
    event.preventDefault(); tabs[index].focus(); tabs[index].click();
  });
  document.addEventListener('input', event=> {
    const input = event.target;
    if (input.matches('[data-layout-split]')) input.closest('.ds-stack').querySelector('.ds-split').style.setProperty('--ds-split-start',input.value+'%');
    if (input.matches('[data-docs-search]')) {
      const query = input.value.trim().toLocaleLowerCase(); let count=0;
      catalogue.querySelectorAll('[data-catalogue-entry]').forEach(li=>{const match=li.textContent.toLocaleLowerCase().includes(query);li.hidden=!match;if(match)count++;});
      catalogue.querySelectorAll('details').forEach(category=>{category.hidden=!Array.from(category.querySelectorAll('li')).some(li=>!li.hidden);if(query)category.open=true;});
      const result=oldNav.querySelector('[data-search-result]');result.hidden=!query;result.textContent=`검색 결과 ${count}개`;
    }
  });
  toolbar.addEventListener('change', event=> {
    if (event.target.matches('[data-docs-device]')) state.device=event.target.value;
    if (event.target.matches('[data-docs-mode]')) state.mode=event.target.value;
    persist();sync();
  });
  window.addEventListener('popstate',()=> {
    const query=new URLSearchParams(location.search);
    for(const [key,values] of Object.entries({scope:['client','admin','compare'],device:['desktop','tablet','mobile'],mode:['light','dark']})) if(values.includes(query.get(key))) state[key]=query.get(key);
    if(/^(?:[0-9a-f]{6},){1,5}[0-9a-f]{6}$/i.test(query.get('palette')||''))state.palette=query.get('palette');
    if(/^#[0-9a-f]{6}$/i.test(query.get('brand')||''))state.brand=query.get('brand');sync();
  });
  // Old step links remain useful, but land on the corresponding functional category.
  const aliases={'components-1':'component-stack','components-2':'component-hero','components-3':'component-sidebar','components-4':'component-date-picker','components-5':'component-filter-bar','components-6':'component-gnb'};
  if(aliases[location.hash.slice(1)]) history.replaceState(null,'',location.pathname+location.search+'#'+aliases[location.hash.slice(1)]);
  const updateHeaderSize = () => root.style.setProperty('--header-height', document.querySelector('.topbar').getBoundingClientRect().height + 'px');
  new ResizeObserver(updateHeaderSize).observe(document.querySelector('.topbar'));
  sync();
  updateHeaderSize();
})();
