const root = document.documentElement;
const menuButton = document.querySelector('.menu-button');
const sidebar = document.querySelector('.sidebar');
const toast = document.querySelector('.toast');
const typographyToggle = document.querySelector('[data-nav-toggle="typography"]');
const typographySubnav = document.querySelector('#typography-subnav');
const primaryColorInput = document.querySelector('[data-primary-color]');
const primaryHexInput = document.querySelector('[data-primary-hex]');
const secondaryColorInput = document.querySelector('[data-secondary-color]');
const secondaryHexInput = document.querySelector('[data-secondary-hex]');
const secondaryAutoInput = document.querySelector('[data-secondary-auto]');
const colorCssOutput = document.querySelector('[data-color-css-output]');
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
  link.addEventListener('click', () => sidebar.classList.remove('is-open'));
});

typographyToggle?.addEventListener('click', () => {
  const isExpanded = typographyToggle.getAttribute('aria-expanded') === 'true';
  typographyToggle.setAttribute('aria-expanded', String(!isExpanded));
  typographySubnav.hidden = isExpanded;
});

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

function renderPalette(name, colors) {
  const container = document.querySelector(`[data-palette="${name}"]`);
  if (!container) return;
  container.innerHTML = colors.map(({ step, hex }) => (
    `<div class="swatch" style="--swatch-color:${hex};--swatch-text:${getContrastText(hex)}">
      <span class="swatch__name">${name}-${step}</span>
      <span class="swatch__hex">${hex}</span>
    </div>`
  )).join('');
}

function buildColorCss(palettes) {
  const lines = [':root {'];
  Object.entries(palettes).forEach(([name, colors]) => {
    colors.forEach(({ step, hex }) => {
      lines.push(`  --ds-${name}-${step}: ${hex};`);
    });
    lines.push('');
  });
  lines.push('}');
  return lines.join('\n').replace('\n\n}', '\n}');
}

function getRecommendedSecondaryHsl(baseHsl) {
  return {
    h: (baseHsl.h + 180) % 360,
    s: clamp(baseHsl.s - 8, 34, 84),
    l: baseHsl.l,
  };
}

function mixHue(firstHue, secondHue) {
  const first = firstHue * Math.PI / 180;
  const second = secondHue * Math.PI / 180;
  const x = Math.cos(first) + Math.cos(second);
  const y = Math.sin(first) + Math.sin(second);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

function updateColorGenerator(nextHex, options = {}) {
  const hex = normalizeHex(nextHex);
  if (!hex) return;

  const baseHsl = rgbToHsl(hexToRgb(hex));
  const isSecondaryAuto = options.secondaryAuto ?? secondaryAutoInput?.checked ?? true;
  const customSecondaryHex = normalizeHex(options.secondaryHex || secondaryHexInput?.value)
    || normalizeHex(localStorage.getItem('my-design-system-secondary-color') || '')
    || '#D8A71D';
  const secondaryHsl = isSecondaryAuto
    ? getRecommendedSecondaryHsl(baseHsl)
    : rgbToHsl(hexToRgb(customSecondaryHex));
  const grayHsl = {
    h: mixHue(baseHsl.h, secondaryHsl.h),
    s: clamp((baseHsl.s + secondaryHsl.s) * .055, 6, 14),
    l: baseHsl.l,
  };
  const palettes = {
    primary: createScale(baseHsl),
    secondary: createScale(secondaryHsl, { saturationOffset: -4 }),
    gray: createScale(grayHsl, { fixedSaturation: grayHsl.s }),
  };

  Object.entries(palettes).forEach(([name, colors]) => {
    colors.forEach(({ step, hex: colorHex }) => {
      root.style.setProperty(`--ds-${name}-${step}`, colorHex);
    });
    renderPalette(name, colors);
  });

  const primaryMain = palettes.primary.find((item) => item.step === 60)?.hex ?? hex;
  const secondaryMain = isSecondaryAuto
    ? palettes.secondary.find((item) => item.step === 60)?.hex ?? hex
    : customSecondaryHex;

  if (!isSecondaryAuto) {
    const secondaryToken = palettes.secondary.find((item) => item.step === 60);
    if (secondaryToken) {
      secondaryToken.hex = customSecondaryHex;
      root.style.setProperty('--ds-secondary-60', customSecondaryHex);
      renderPalette('secondary', palettes.secondary);
    }
  }

  document.querySelector('[data-primary-preview]').textContent = primaryMain;
  document.querySelector('[data-secondary-preview]').textContent = secondaryMain;
  if (primaryColorInput) primaryColorInput.value = hex;
  if (primaryHexInput) primaryHexInput.value = hex;
  if (secondaryColorInput) secondaryColorInput.value = secondaryMain;
  if (secondaryHexInput) secondaryHexInput.value = secondaryMain;
  if (secondaryAutoInput) secondaryAutoInput.checked = isSecondaryAuto;
  if (colorCssOutput) colorCssOutput.textContent = buildColorCss(palettes);
  localStorage.setItem('my-design-system-primary-color', hex);
  localStorage.setItem('my-design-system-secondary-color', secondaryMain);
  localStorage.setItem('my-design-system-secondary-mode', isSecondaryAuto ? 'auto' : 'manual');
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
  document.querySelectorAll('.nav-link[href^="#"], .subnav-link[href^="#"]').forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
  });
}

const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

  if (visible) setActiveSubnav(visible.target.id);
}, {
  rootMargin: '-25% 0px -60% 0px',
  threshold: [0.1, 0.4, 0.7],
});

['color', 'font-size', 'semantic', 'font-weight', 'code'].forEach((id) => {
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

primaryColorInput?.addEventListener('input', () => updateColorGenerator(primaryColorInput.value));

primaryHexInput?.addEventListener('input', () => {
  const hex = normalizeHex(primaryHexInput.value);
  if (hex) updateColorGenerator(hex);
});

secondaryColorInput?.addEventListener('input', () => {
  if (secondaryAutoInput) secondaryAutoInput.checked = false;
  updateColorGenerator(primaryColorInput?.value || '#1d4ed8', {
    secondaryAuto: false,
    secondaryHex: secondaryColorInput.value,
  });
});

secondaryHexInput?.addEventListener('input', () => {
  const hex = normalizeHex(secondaryHexInput.value);
  if (!hex) return;
  if (secondaryAutoInput) secondaryAutoInput.checked = false;
  updateColorGenerator(primaryColorInput?.value || '#1d4ed8', {
    secondaryAuto: false,
    secondaryHex: hex,
  });
});

secondaryAutoInput?.addEventListener('change', () => {
  updateColorGenerator(primaryColorInput?.value || '#1d4ed8', {
    secondaryAuto: secondaryAutoInput.checked,
    secondaryHex: secondaryHexInput?.value,
  });
});

document.querySelectorAll('[data-copy-color-css]').forEach((button) => {
  button.addEventListener('click', () => copyText(colorCssOutput?.textContent ?? '', button));
});

setTypeMode(localStorage.getItem('my-design-system-type-mode') || root.dataset.typeMode);
updateColorGenerator(localStorage.getItem('my-design-system-primary-color') || primaryColorInput?.value || '#1d4ed8', {
  secondaryAuto: localStorage.getItem('my-design-system-secondary-mode') !== 'manual',
  secondaryHex: localStorage.getItem('my-design-system-secondary-color') || secondaryColorInput?.value,
});
setActiveSubnav('font-size');
