const root = document.documentElement;
const menuButton = document.querySelector('.menu-button');
const sidebar = document.querySelector('.sidebar');
const toast = document.querySelector('.toast');
const typographyToggle = document.querySelector('[data-nav-toggle="typography"]');
const typographySubnav = document.querySelector('#typography-subnav');
const colorToggle = document.querySelector('[data-nav-toggle="color"]');
const colorSubnav = document.querySelector('#color-subnav');
const colorSectionIds = ['color-selection', 'color-templates', 'color-preview', 'status-colors'];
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
if (statusGrid) {
  statusGrid.innerHTML = Object.entries(statusColors).map(([key, status]) => `<article class="status-card">
    <h3>${status.label}</h3><p>${status.usage}</p>
    <div class="status-example" style="color:var(--ds-status-${key});background:var(--ds-status-${key}-bg)"><span aria-hidden="true">${status.icon}</span>${status.sample}</div>
    <dl><div><dt>텍스트·아이콘</dt><dd><span class="status-dot" style="background:var(--ds-status-${key})"></span>${status.color}</dd></div><div><dt>배경</dt><dd><span class="status-dot" style="background:var(--ds-status-${key}-bg)"></span>${status.background}</dd></div></dl>
    <code>--ds-status-${key}</code>
  </article>`).join('');
  document.querySelector('[data-status-css]').textContent = ':root {\n' + Object.entries(statusColors).map(([key, status]) => `  --ds-status-${key}: ${status.color};\n  --ds-status-${key}-bg: ${status.background};`).join('\n') + '\n}';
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

  const originalText = button?.textContent;
  if (button) button.textContent = '완료';
  showToast();
  window.setTimeout(() => {
    if (button) button.textContent = originalText;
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
  const navigationId = ['color', 'color-selection', 'color-templates', 'color-preview'].includes(id) ? 'color-selection' : id;
  const isTypography = ['font-size', 'semantic', 'font-weight', 'code'].includes(id);
  typographyToggle?.classList.toggle('is-active', isTypography);
  colorToggle?.classList.toggle('is-active', id === 'color' || colorSectionIds.includes(id));
  document.querySelectorAll('.nav-link[href^="#"], .subnav-link[href^="#"]').forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('href') === `#${navigationId}`);
  });
}

function showPageFromHash() {
  const id = window.location.hash.slice(1);
  const page = id === 'color' || colorSectionIds.includes(id) ? 'color' : 'typography';
  const changed = root.dataset.activePage !== page;
  root.dataset.activePage = page;

  document.querySelectorAll('[data-page]').forEach((element) => {
    element.hidden = element.dataset.page !== page;
  });
  document.querySelectorAll('.content > .section').forEach((section) => {
    section.hidden = (section.id === 'color' ? 'color' : 'typography') !== page;
  });
  document.querySelector('.mode-switch').hidden = page === 'color';
  document.title = `My Design System - ${page === 'color' ? 'Color' : 'Typography'}`;

  if (changed && page === 'typography') {
    typographyToggle.setAttribute('aria-expanded', 'true');
    typographySubnav.hidden = false;
  }
  if (changed && page === 'color') {
    colorToggle.setAttribute('aria-expanded', 'true');
    colorSubnav.hidden = false;
  }
  setActiveSubnav(page === 'color' ? (colorSectionIds.includes(id) ? id : 'color-selection') : (['font-size', 'semantic', 'font-weight', 'code'].includes(id) ? id : 'font-size'));
  updatePreviewMetrics();

  const target = document.getElementById(id);
  if (target && !target.hidden && id !== 'top' && id !== 'color') {
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

window.addEventListener('hashchange', showPageFromHash);

const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries
    .filter((entry) => entry.isIntersecting && !entry.target.hidden && !entry.target.closest('.section')?.hidden)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

  if (visible) setActiveSubnav(visible.target.id);
}, {
  rootMargin: '-25% 0px -60% 0px',
  threshold: [0.1, 0.4, 0.7],
});

[...colorSectionIds, 'font-size', 'semantic', 'font-weight', 'code'].forEach((id) => {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
});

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

document.querySelectorAll('[data-copy-block]').forEach((button) => {
  button.addEventListener('click', () => {
    const code = button.parentElement.querySelector('code')?.textContent ?? '';
    copyText(code, button);
  });
});

setTypeMode(localStorage.getItem('my-design-system-type-mode') || root.dataset.typeMode);
showPageFromHash();
