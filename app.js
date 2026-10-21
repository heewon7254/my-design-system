const root = document.documentElement;
const foundationPages = {
  ...window.DS_DOCS?.routes,
  'components-1': 'Components · 공통 핵심', 'components-2': 'Components · 사용자단 전용',
  'components-3': 'Components · 관리자단 전용', 'components-4': 'Components · 공통 확장',
  'components-5': 'Components · 관리자 데이터 확장', 'components-6': 'Components · 사용자단 탐색 확장',
  elevation: 'Elevation & Shadow', border: 'Border & Radius',
  layout: 'Layout & Grid', iconography: 'Iconography', motion: 'Motion & Animation',
};
const spacingScale = document.querySelector('[data-spacing-scale]');
if (spacingScale) {
  spacingScale.innerHTML = [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64].map(size => `<div class="spacing-scale-row"><code>--ds-space-${size}</code><span>${size}px / ${size / 16}rem</span><span class="spacing-scale-track"><i style="width:var(--ds-space-${size})"></i></span><button class="studio-button" type="button" data-copy-value="var(--ds-space-${size})" aria-label="간격 ${size}px 토큰 복사">복사</button></div>`).join('');
}
const menuButton = document.querySelector('.menu-button');
const sidebar = document.querySelector('.sidebar');
const toast = document.querySelector('.toast');
const typographyToggle = document.querySelector('[data-nav-toggle="typography"]');
const typographySubnav = document.querySelector('#typography-subnav');
const colorToggle = document.querySelector('[data-nav-toggle="color"]');
const colorSubnav = document.querySelector('#color-subnav');
const colorSectionIds = ['color-selection', 'color-templates', 'color-preview', 'color-tokens', 'status-colors'];
const statusDefinitions = {
  danger: { label: '위험', icon: '×', usage: '오류·실패·삭제 등 위험한 행동', sample: '입력 내용을 다시 확인하세요.' },
  success: { label: '성공', icon: '✓', usage: '완료·저장·정상 처리', sample: '변경사항이 저장되었습니다.' },
  info: { label: '안내', icon: 'ⓘ', usage: '도움말·참고·일반 안내', sample: '새로운 기능을 확인하세요.' },
  warning: { label: '주의', icon: '!', usage: '주의가 필요한 조건·확인 요청', sample: '저장하지 않은 변경사항이 있습니다.' },
};
const fixedTokenStyle = getComputedStyle(root);
const statusColors = Object.fromEntries(Object.entries(statusDefinitions).map(([key, definition]) => [key, {
  ...definition,
  color: fixedTokenStyle.getPropertyValue(`--ds-status-${key}`).trim().toUpperCase(),
  background: fixedTokenStyle.getPropertyValue(`--ds-status-${key}-bg`).trim().toUpperCase(),
}]));
const statusGrid = document.querySelector('[data-status-grid]');
const statusSteps = [0, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100];
const statusPalettes = {
  danger: ['#FFFFFF', '#FEF2F2', '#FEE2E2', '#FECACA', '#FCA5A5', '#F87171', '#DC2626', '#B91C1C', '#991B1B', '#7F1D1D', '#450A0A', '#280606', '#000000'],
  success: ['#FFFFFF', '#F0FDF4', '#DCFCE7', '#BBF7D0', '#86EFAC', '#4ADE80', '#16A34A', '#166534', '#14532D', '#103F24', '#052E16', '#031B0D', '#000000'],
  info: ['#FFFFFF', '#EFF6FF', '#DBEAFE', '#BFDBFE', '#93C5FD', '#60A5FA', '#2563EB', '#1D4ED8', '#1E40AF', '#1E3A8A', '#172554', '#0D1633', '#000000'],
  warning: ['#FFFFFF', '#FFFBEB', '#FEF3C7', '#FDE68A', '#FCD34D', '#FBBF24', '#D97706', '#92400E', '#78350F', '#63300E', '#451A03', '#291002', '#000000'],
};
const statusIconPaths = {
  danger: '<path d="m8 8 8 8M16 8l-8 8"/>',
  success: '<path d="m7 12 3 3 7-7"/>',
  info: '<path d="M12 11v6M12 7h.01"/>',
  warning: '<path d="M12 7v6M12 17h.01"/>',
};
function statusIcon(key) {
  return `<svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/>${statusIconPaths[key]}</svg>`;
}
function statusContrast(hex, foreground) {
  const luminance = (color) => {
    const rgb = color.match(/[a-f\d]{2}/gi).map(value => parseInt(value, 16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  const a = luminance(hex), b = luminance(foreground);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
if (statusGrid) {
  const statusCss = ['  /* 1. 단계별 상태 팔레트: 0 → 100은 밝은 색 → 어두운 색, 50은 기준색입니다. */'];
  const statusMappings = ['  /* 2. 역할별 오버라이드: 위 팔레트를 참조해 아이콘·텍스트·배경·테두리에 적용합니다. */'];
  Object.entries(statusPalettes).forEach(([key, colors]) => {
    statusCss.push('', `  /* ${statusDefinitions[key].label} (${key}): ${statusDefinitions[key].usage} */`);
    colors.forEach((color, index) => {
      root.style.setProperty(`--ds-${key}-${statusSteps[index]}`, color);
      statusCss.push(`  --ds-${key}-${statusSteps[index]}: ${color};`);
    });
    statusMappings.push('', `  /* ${statusDefinitions[key].label} (${key}) */`);
    [['icon', 50, '아이콘: 기준색'], ['text', 60, '텍스트: 어두운 색'], ['bg', 5, '배경: 연한 색'], ['border', 10, '테두리: 옅은 구분색']].forEach(([role, step, note]) => {
      statusMappings.push(`  /* ${note} */`, `  --ds-status-${key}-${role}: var(--ds-${key}-${step});`);
    });
    statusMappings.push('  /* 기본 상태색: 텍스트 역할을 참조하는 공통 별칭 */', `  --ds-status-${key}: var(--ds-status-${key}-text);`);
  });
  statusGrid.innerHTML = Object.entries(statusColors).map(([key, status]) => `<article class="status-card">
    <h3>${status.label} <span class="status-name">${key}</span></h3><p>${status.usage}</p>
    <div class="status-palette-panel"><div class="status-palette">${statusPalettes[key].map((hex, index) => {
      const foreground = statusContrast(hex, '#FFFFFF') > statusContrast(hex, '#000000') ? '#FFFFFF' : '#000000';
      const ratio = statusContrast(hex, foreground);
      return `<div class="status-swatch${statusSteps[index] === 50 ? ' is-base' : ''}" style="background:${hex};color:${foreground}" title="${key}-${statusSteps[index]} · ${hex}"><strong>${statusSteps[index]}</strong><span>${ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : '—'}</span><small>${hex}</small>${statusSteps[index] === 50 ? '<em>base</em>' : ''}</div>`;
    }).join('')}</div><p class="status-palette-note">0 → 100 · 50 = 기준색 · AA / AAA는 각 칸에 표시된 글자색의 대비 기준</p></div>
    <h4>기본 모드 · 팔레트에서 역할별 색상 조합</h4>
    <div class="status-preview-panel"><div class="status-example" style="color:var(--ds-status-${key}-text);background:var(--ds-status-${key}-bg);border:1px solid var(--ds-status-${key}-border)"><span class="status-icon-slot" style="color:var(--ds-status-${key}-icon)"><b class="status-marker">1</b>${statusIcon(key)}</span><div><strong><span class="status-inline-marker">2</span>${status.label} 메시지</strong><p>${status.sample}</p></div><span class="status-surface-markers"><b class="status-marker">3</b><b class="status-marker">4</b></span></div></div>
    <dl>${[['아이콘', 'icon', 50], ['텍스트', 'text', 60], ['배경', 'bg', 5], ['테두리', 'border', 10]].map(([label, role, step], index) => `<div><dt><b class="status-marker">${index + 1}</b>${label}</dt><dd><span class="status-dot" style="background:var(--ds-${key}-${step})"></span><code>${key}-${step}</code><span>${statusPalettes[key][statusSteps.indexOf(step)]}</span></dd></div>`).join('')}</dl>
    <code>--ds-status-${key}</code>
  </article>`).join('');
  document.querySelector('[data-status-css]').textContent = ':root {\n' + statusCss.join('\n') + '\n}\n\n:root {\n' + statusMappings.join('\n') + '\n}';
}
const paletteSteps = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const paletteLightness = [97, 92, 84, 74, 62, 48, 38, 30, 23, 17];

const modeLabels = {
  user: '사용자단',
  admin: '관리자단',
};

menuButton?.addEventListener('click', () => {
  const isOpen = sidebar.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.nav-link[href^="#"], .subnav-link[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    sidebar.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

document.querySelectorAll('[data-nav-group-toggle]').forEach(toggle => toggle.addEventListener('click', () => {
  const subnav = document.getElementById(toggle.getAttribute('aria-controls'));
  const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!isExpanded));
  subnav.hidden = isExpanded;
}));

document.querySelectorAll('[data-nav-toggle]').forEach(toggle => toggle.addEventListener('click', () => {
  const page = toggle.dataset.navToggle;
  const subnav = document.getElementById(toggle.getAttribute('aria-controls'));
  sidebar.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  if (root.dataset.activePage !== page) {
    window.location.hash = page;
    return;
  }
  if (window.location.hash !== `#${page}`) window.location.hash = page;
  const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!isExpanded));
  subnav.hidden = isExpanded;
}));

function getActiveCanvas() {
  return document.querySelector(`[data-mode-panel="${root.dataset.typeMode}"] .specimen__canvas`);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function normalizeHex(value) {
  const hex = value.trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return `#${hex.split('').map((char) => char + char).join('')}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(hex)) return `#${hex}`.toUpperCase();
  return null;
}

function hexToRgb(hex) {
  const cleanHex = normalizeHex(hex);
  if (!cleanHex) return null;
  const value = cleanHex.slice(1);
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function rgbToHsl({ r, g, b }) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const diff = max - min;
    s = l > .5 ? diff / (2 - max - min) : diff / (max + min);
    if (max === red) h = (green - blue) / diff + (green < blue ? 6 : 0);
    if (max === green) h = (blue - red) / diff + 2;
    if (max === blue) h = (red - green) / diff + 4;
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex({ h, s, l }) {
  const hue = (((h % 360) + 360) % 360) / 360;
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;

  if (saturation === 0) {
    const gray = Math.round(lightness * 255);
    return rgbToHex({ r: gray, g: gray, b: gray });
  }

  const hueToRgb = (p, q, t) => {
    let nextT = t;
    if (nextT < 0) nextT += 1;
    if (nextT > 1) nextT -= 1;
    if (nextT < 1 / 6) return p + (q - p) * 6 * nextT;
    if (nextT < 1 / 2) return q;
    if (nextT < 2 / 3) return p + (q - p) * (2 / 3 - nextT) * 6;
    return p;
  };

  const q = lightness < .5
    ? lightness * (1 + saturation)
    : lightness + saturation - lightness * saturation;
  const p = 2 * lightness - q;

  return rgbToHex({
    r: Math.round(hueToRgb(p, q, hue + 1 / 3) * 255),
    g: Math.round(hueToRgb(p, q, hue) * 255),
    b: Math.round(hueToRgb(p, q, hue - 1 / 3) * 255),
  });
}

function getContrastText(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return '#111827';
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > .62 ? '#111827' : '#FFFFFF';
}

function createScale(baseHsl, options = {}) {
  const saturationOffset = options.saturationOffset ?? 0;
  const fixedSaturation = options.fixedSaturation;
  return paletteSteps.map((step, index) => {
    const saturation = fixedSaturation ?? clamp(baseHsl.s + saturationOffset - Math.abs(index - 5) * 2, 18, 92);
    return {
      step,
      hex: hslToHex({
        h: baseHsl.h + (options.hueOffset ?? 0),
        s: saturation,
        l: paletteLightness[index],
      }),
    };
  });
}

function showToast(message = '복사했습니다') {
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.hidden = true;
  }, 1400);
}

async function copyText(text, button) {
  const value = text.trim();
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
  } else {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.inset = '0 auto auto 0';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }

  const originalContent = button?.innerHTML;
  if (button?.classList.contains('code-copy-button')) {
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
    button.setAttribute('aria-label', '복사 완료');
    button.dataset.tooltip = '복사 완료';
  } else if (button) button.textContent = '완료';
  showToast();
  window.setTimeout(() => {
    if (button) {
      button.innerHTML = originalContent;
      if (button.classList.contains('code-copy-button')) {
        button.setAttribute('aria-label', '코드 복사');
        button.dataset.tooltip = '코드 복사';
      }
    }
  }, 1200);
}

function updatePreviewMetrics() {
  getActiveCanvas()?.querySelectorAll('.type-row').forEach((row) => {
    const sample = row.querySelector('.type-row__sample');
    const meta = row.querySelector('.type-row__meta');
    if (!sample || !meta) return;

    const style = getComputedStyle(sample);
    const size = parseFloat(style.fontSize);
    const lineHeight = Number((parseFloat(style.lineHeight) / size).toFixed(2));
    meta.textContent = `${Math.round(size)} / ${style.fontWeight} / ${lineHeight}`;
  });
}

function setTypeMode(mode) {
  const nextMode = mode === 'admin' ? 'admin' : 'user';
  root.dataset.typeMode = nextMode;
  localStorage.setItem('my-design-system-type-mode', nextMode);

  document.querySelectorAll('[data-type-mode-button]').forEach((button) => {
    const isActive = button.dataset.typeModeButton === nextMode;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  document.querySelectorAll('[data-current-mode-label]').forEach((item) => {
    item.textContent = modeLabels[nextMode];
  });

  document.querySelectorAll('[data-current-mode-value]').forEach((item) => {
    item.textContent = nextMode;
  });

  updatePreviewMetrics();
}

function setActiveSubnav(id) {
  const navigationId = ['color', 'color-selection', 'color-templates', 'color-preview', 'color-tokens'].includes(id) ? 'color-selection' : id;
  const isTypography = ['font-size', 'semantic', 'font-weight', 'code'].includes(id);
  typographyToggle?.classList.toggle('is-active', isTypography);
  colorToggle?.classList.toggle('is-active', id === 'color' || colorSectionIds.includes(id));
  document.querySelector('[data-nav-toggle="components-1"]')?.classList.toggle('is-active', id.startsWith('components-'));
  document.querySelectorAll('.nav-link[href^="#"], .subnav-link[href^="#"]').forEach((link) => {
    const active = link.getAttribute('href') === `#${navigationId}`;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function showPageFromHash() {
  const id = window.location.hash.slice(1);
  const page = Object.hasOwn(foundationPages, id) ? id : id === 'spacing' ? 'spacing' : id === 'color' || colorSectionIds.includes(id) ? 'color' : 'typography';
  const changed = root.dataset.activePage !== page;
  root.dataset.activePage = page;

  document.querySelectorAll('[data-page]').forEach((element) => {
    element.hidden = element.dataset.page !== page;
  });
  document.querySelectorAll('.content > .section').forEach((section) => {
    section.hidden = (section.dataset.page || (section.id === 'color' ? 'color' : 'typography')) !== page;
  });
  document.querySelector('.mode-switch').hidden = page !== 'typography';
  document.title = `My Design System - ${foundationPages[page] || (page === 'spacing' ? 'Spacing' : page === 'color' ? 'Color' : 'Typography')}`;

  if (changed && page === 'typography') {
    typographyToggle.setAttribute('aria-expanded', 'true');
    typographySubnav.hidden = false;
  }
  if (changed && page === 'color') {
    colorToggle.setAttribute('aria-expanded', 'true');
    colorSubnav.hidden = false;
  }
  window.DS_DOCS?.onRoute?.();
  setActiveSubnav(Object.hasOwn(foundationPages, page) ? page : page === 'spacing' ? 'spacing' : page === 'color' ? (colorSectionIds.includes(id) ? id : 'color-selection') : (['font-size', 'semantic', 'font-weight', 'code'].includes(id) ? id : 'font-size'));
  updatePreviewMetrics();

  const target = document.getElementById(id);
  if (target && !target.hidden && id !== 'top' && id !== 'color' && !Object.hasOwn(foundationPages, id)) {
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  scheduleActiveSectionUpdate();
}

window.addEventListener('hashchange', showPageFromHash);

let activeSectionFrame = null;
function updateActiveSection() {
  activeSectionFrame = null;
  const ids = Object.hasOwn(foundationPages, root.dataset.activePage) ? [root.dataset.activePage] : root.dataset.activePage === 'spacing' ? ['spacing'] : root.dataset.activePage === 'color'
    ? ['color-selection', 'color-tokens', 'status-colors']
    : ['font-size', 'semantic', 'font-weight', 'code'];
  const sections = ids.map(id => document.getElementById(id)).filter(section => section && section.getClientRects().length);
  if (!sections.length) return;
  const headerBottom = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0;
  const readingLine = Math.max(0, headerBottom) + 80;
  let active = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= readingLine) active = section;
  }
  // The last short section may never reach the reading line before the page ends.
  const scrollingElement = document.scrollingElement;
  if (scrollingElement.scrollHeight > window.innerHeight && window.scrollY + window.innerHeight >= scrollingElement.scrollHeight - 2) {
    active = sections[sections.length - 1];
  }
  setActiveSubnav(active.id);
}
function scheduleActiveSectionUpdate() {
  if (activeSectionFrame === null) activeSectionFrame = requestAnimationFrame(updateActiveSection);
}
window.addEventListener('scroll', scheduleActiveSectionUpdate, { passive: true });
window.addEventListener('resize', scheduleActiveSectionUpdate);
new ResizeObserver(scheduleActiveSectionUpdate).observe(document.querySelector('.content'));

document.querySelectorAll('[data-type-mode-button]').forEach((button) => {
  button.addEventListener('click', () => setTypeMode(button.dataset.typeModeButton));
});

document.querySelectorAll('[data-viewport]').forEach((button) => {
  button.addEventListener('click', () => {
    const canvas = getActiveCanvas();
    document.querySelectorAll('[data-viewport]').forEach((item) => {
      const isSelected = item === button;
      item.classList.toggle('is-active', isSelected);
      item.setAttribute('aria-pressed', String(isSelected));
    });

    canvas?.classList.toggle('is-mobile', button.dataset.viewport === 'mobile');
    canvas?.classList.toggle('is-tablet', button.dataset.viewport === 'tablet');
    updatePreviewMetrics();
  });
});

document.querySelectorAll('[data-copy-value]').forEach((button) => {
  button.addEventListener('click', () => copyText(button.dataset.copyValue, button));
});

document.querySelectorAll('[data-copy-block]').forEach((button, index) => {
  const block = button.parentElement;
  const shell = document.createElement('div');
  shell.className = 'code-shell';
  block.before(shell);
  shell.append(block, button);
  if (block.hasAttribute('data-code-collapsible')) {
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    shell.classList.add('code-shell--collapsible');
    shell.prepend(toolbar);
    block.id ||= `code-block-${index + 1}`;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'studio-button code-expand-button';
    toggle.textContent = '펼치기';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', block.id);
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') !== 'true';
      if (!expanded) {
        if (shell.getBoundingClientRect().top < 0) shell.scrollIntoView({ behavior: 'instant', block: 'start' });
        block.scrollTop = 0;
      }
      block.classList.toggle('is-expanded', expanded);
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? '접기' : '펼치기';
    });
    toolbar.append(toggle, button);
  }
  button.classList.add('code-copy-button');
  button.setAttribute('aria-label', '코드 복사');
  button.dataset.tooltip = '코드 복사';
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
  button.addEventListener('click', () => {
    const code = button.closest('.code-shell').querySelector('code')?.textContent ?? '';
    copyText(code, button);
  });
});

setTypeMode(localStorage.getItem('my-design-system-type-mode') || root.dataset.typeMode);
showPageFromHash();
