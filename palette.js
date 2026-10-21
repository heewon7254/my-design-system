(() => {
  const studio = document.querySelector('.palette-studio');
  if (!studio) return;
  const storageKey = 'ds-palette-draft-v2';
  const presets = [
    { name: '차분한 조합', note: '가까운 색상과 낮은 채도로 편안하게', offset: 28, saturation: 32 },
    { name: '균형 잡힌 조합', note: '보조색과 작은 포인트로 균형 있게', offset: 160, saturation: 48 },
    { name: '선명한 조합', note: '뚜렷한 포인트는 작은 영역에 사용', offset: 120, saturation: 76 },
    { name: '톤을 맞춘 조합', note: '같은 계열의 밝기 차이로 정돈되게', offset: 8, saturation: 24 },
  ];
  const applied = () => window.DS_DOCS.getAppliedPalette();
  let state = { colors: applied().map(hex => ({ hex: normalizeHex(hex), locked: true })), selected: 0, generation: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.colors) && saved.colors.length >= 2 && saved.colors.length <= 6
      && saved.colors.every(c => typeof c.hex === 'string' && normalizeHex(c.hex) && typeof c.locked === 'boolean')) {
      state = { colors: saved.colors.map(c => ({ ...c, hex: normalizeHex(c.hex) })),
        selected: Number.isInteger(saved.selected) ? clamp(saved.selected, 0, 3) : 0,
        generation: Number.isInteger(saved.generation) ? clamp(saved.generation, 0, 10000) : 0 };
    }
  } catch { /* Start with the default palette if saved data is invalid. */ }
  let templates = [];
  const query = selector => studio.querySelector(selector);
  const hsl = hex => rgbToHsl(hexToRgb(hex));
  function pinIcon(locked) {
    const shackle = locked ? '<path d="M8 11V7a4 4 0 0 1 8 0v4"/>' : '<path d="M8 11V7a4 4 0 0 1 7.5-2"/>';
    return `<svg class="pin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/>${shackle}<path d="M12 15v2"/></svg>`;
  }
  function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const values = [r, g, b].map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
  }
  function contrast(a, b) {
    const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (values[0] + .05) / (values[1] + .05);
  }
  function ink(background) {
    return contrast('#FFFFFF', background) >= contrast('#000000', background) ? '#FFFFFF' : '#000000';
  }
  function generate() {
    const anchor = state.colors.find(c => c.locked)?.hex || state.colors[0].hex;
    const base = hsl(anchor);
    const lockedHues = state.colors.filter(c => c.locked).map(c => hsl(c.hex)).filter(c => c.s > 10);
    const x = lockedHues.reduce((sum, c) => sum + Math.cos(c.h * Math.PI / 180), 0);
    const y = lockedHues.reduce((sum, c) => sum + Math.sin(c.h * Math.PI / 180), 0);
    // Opposite hues cancel out; keep the first fixed color as the anchor in that case.
    const harmonyHue = Math.hypot(x, y) > .01 ? Math.atan2(y, x) * 180 / Math.PI : base.h;
    templates = presets.map((preset, p) => state.colors.map((color, i) => {
      if (color.locked) return color.hex;
      const rotation = state.generation * 17;
      const lightness = i === 0 ? 44 : i === 1 ? 42 : i === 2 ? 54 : i === 3 ? 95 : i === 4 ? 20 : 72;
      const saturation = i === 3 || i === 4 ? 12 : preset.saturation;
      return hslToHex({ h: harmonyHue + preset.offset * (i + 1) + rotation + p * 7, s: saturation, l: lightness });
    }));
  }
  function roles(colors) {
    return colors.map((hex, index) => ({ hex, index, role: index === 0 ? 'Primary' : index === 1 ? 'Secondary' : index === 2 ? 'Accent' : 'Accent ' + (index - 1) }));
  }
  function renderEditor() {
    const colors = templates[state.selected];
    const assignments = roles(colors);
    query('[data-add-color]').disabled = state.colors.length === 6;
    query('[data-add-color]').textContent = `+ 색상 추가 (${state.colors.length}/6)`;
    const scales = templateScales(colors).filter(scale => !scale.gray);
    query('[data-seed-grid]').innerHTML = state.colors.map((c, i) => `
      <div class="seed-card ${c.locked ? 'is-locked' : ''}">
        <div class="seed-card__top"><strong>${assignments[i].role}</strong><button type="button" class="seed-lock" data-lock="${i}" aria-pressed="${c.locked}" aria-label="색상 ${i + 1}: ${c.locked ? '고정 중, 클릭하여 고정 해제' : '고정 해제 상태, 클릭하여 고정'}" title="${c.locked ? '클릭하여 고정 해제' : '클릭하여 고정'}">${pinIcon(c.locked)}<span>${c.locked ? '고정 중' : '고정 해제'}</span></button></div>
        <div class="seed-color-row">
          <input class="seed-picker" type="color" value="${colors[i]}" data-seed-color="${i}" aria-label="색상 ${i + 1} 선택" title="클릭하여 색상 변경" />
          <label class="seed-hex-field"><span>HEX</span><input class="seed-hex" value="${colors[i]}" maxlength="7" data-seed-hex="${i}" aria-label="색상 ${i + 1} HEX" spellcheck="false" /></label>
          <button type="button" class="seed-remove" data-remove="${i}" aria-label="색상 ${i + 1} 삭제" ${state.colors.length <= 2 ? 'disabled' : ''}>삭제</button>
        </div>
        <p class="seed-token">선택한 단계: <code>ds-${scales[i].name}-60</code></p>
      </div>`).join('');
  }
  function colorFamily(hex) {
    const { h, s } = hsl(hex);
    if (s <= 10) return 'neutral';
    if (h < 15 || h >= 345) return 'red';
    if (h < 45) return 'orange';
    if (h < 65) return 'amber';
    if (h < 80) return 'yellow';
    if (h < 105) return 'lime';
    if (h < 165) return 'green';
    if (h < 195) return 'teal';
    if (h < 215) return 'cyan';
    if (h < 260) return 'blue';
    if (h < 290) return 'purple';
    return 'pink';
  }
  function anchoredScale(hex) {
    const base = hsl(hex);
    return paletteSteps.map(step => {
      // Keep the original at 60 and interpolate lighter/darker tones around it.
      const lightness = step <= 60
        ? base.l + (100 - base.l) * ((60 - step) / 50) * .94
        : base.l * (1 - ((step - 60) / 40) * .72);
      return { step, hex: step === 60 ? hex : hslToHex({ ...base, l: lightness }) };
    });
  }
  function templateScales(colors) {
    const counts = {};
    const scales = colors.map((hex, i) => {
      const family = colorFamily(hex);
      counts[family] = (counts[family] || 0) + 1;
      const name = counts[family] === 1 ? family : `${family}-${counts[family]}`;
      return { name, index: i, colors: anchoredScale(hex), gray: false };
    });
    // Gray is a supporting scale, separate from the user's 2–6 chosen colors.
    scales.push({ name: 'gray', gray: true, colors: createScale({ h: 0, s: 0, l: 50 }, { fixedSaturation: 0 }) });
    return scales;
  }
  function renderTemplateScale(scale) {
    const label = scale.gray ? '자동 추가' : state.colors[scale.index].locked ? '고정' : '추천';
    return `<span class="template-scale" data-scale="${scale.name}">
      <span class="template-scale__heading"><strong>${scale.name}</strong><span>${label}</span></span>
      <span class="template-scale__steps">${scale.colors.map(s => `<span class="template-tone" data-step="${s.step}" data-hex="${s.hex}" style="background:${s.hex}" title="${scale.name}-${s.step} · ${s.hex}" aria-hidden="true"></span>`).join('')}</span>
    </span>`;
  }
  function renderSelection() {
    const colors = templates[state.selected];
    query('[data-template-grid]').innerHTML = templates.map((palette, i) => `
      <button type="button" class="template-card ${i === state.selected ? 'is-selected' : ''}" data-template="${i}" aria-pressed="${i === state.selected}">
        <span class="template-card__heading">
          <span class="template-card__intro"><span class="template-card__title"><strong>${presets[i].name}</strong>${i === state.selected ? '<span class="template-selected-label">선택됨 ✓</span>' : ''}</span><span class="template-description">${presets[i].note}</span></span>
          <span class="template-apply-label">${i === state.selected ? '미리보기 중' : '미리보기'}</span>
        </span>
        <span class="template-scales">${templateScales(palette).map(renderTemplateScale).join('')}</span>
      </button>`).join('');
    window.DS_PALETTE.colors = colors.slice();
    renderDraft(colors);
    window.DS_DOCS.previewPalette(colors);
    query('[data-studio-css]').textContent = buildCss(colors);
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
  }
  function buildCss(colors) {
    const assignments = roles(colors);
    const scales = templateScales(colors);
    const lines = [':root {'];
    lines.push('  /* 선택한 조합의 원본 색상: 편집 순서대로 번호를 부여합니다. */');
    colors.forEach((hex, i) => lines.push(`  --ds-color-${i + 1}: ${hex};`));
    scales.forEach(scale => {
      lines.push('', `  /* ${scale.name} 팔레트: 10 → 100은 밝은 색 → 어두운 색.${scale.gray ? ' Gray는 자동 생성하는 중립색입니다.' : ' 60은 선택한 원본 색입니다.'} */`);
      scale.colors.forEach(s => lines.push(`  --ds-${scale.name}-${s.step}: ${s.hex};`));
    });
    lines.push('', '  /* 번호 기반 별칭: 색상 계열 이름이 바뀌어도 같은 번호로 단계 토큰을 참조합니다. */');
    scales.filter(scale => !scale.gray).forEach(scale => scale.colors.forEach(s => lines.push(`  --ds-color-${scale.index + 1}-${s.step}: var(--ds-${scale.name}-${s.step});`)));
    assignments.forEach(c => lines.push('  --ds-role-' + c.role.toLowerCase().replaceAll(' ', '-') + ': var(--ds-color-' + (c.index + 1) + ');'));
    lines.push('  --ds-color-primary: ' + colors[0] + ';', '  --ds-on-primary: ' + ink(colors[0]) + ';');
    lines.push('  --ds-color-secondary: ' + colors[1] + ';', '  --ds-on-secondary: ' + ink(colors[1]) + ';');
    lines.push('  --ds-color-accent: ' + (colors[2] || colors[1]) + ';', '  --ds-on-accent: ' + ink(colors[2] || colors[1]) + ';');
    lines.push('}');
    return lines.join('\n');
  }
  function syncAppliedTokens() {
    let style = document.getElementById('ds-selected-palette');
    if (!style) { style = document.createElement('style'); style.id = 'ds-selected-palette'; document.head.append(style); }
    style.textContent = buildCss(applied());
  }
  function renderDraft(colors) {
    const settings = window.DS_DOCS.state;
    const host = query('[data-palette-preview]');
    host.replaceChildren();
    host.classList.toggle('docs-compare', settings.scope === 'compare');
    const scopes = settings.scope === 'compare' ? ['client', 'admin'] : [settings.scope];
    scopes.forEach(scope => {
      const frame = document.createElement('div'); frame.className = 'docs-preview-frame';
      frame.innerHTML = `<div class="docs-preview-label">${scope === 'client' ? 'Client' : 'Admin'} · ${settings.device} · ${settings.mode} · 테마 초안</div><div class="docs-preview-scroll"><div class="docs-preview-canvas" data-color-mode="${settings.mode}" data-device="${settings.device}"><div class="${scope}-theme docs-preview-content"><article class="ds-card ds-stack"><div class="ds-cluster ds-cluster--between"><strong>새로운 프로젝트</strong><span class="palette-accent-tag">새 소식</span></div><p>선택한 색상이 실제 화면에 어떻게 적용되는지 확인하세요.</p><label class="ds-field">프로젝트 이름<input class="ds-input" value="우리 팀 디자인 시스템" readonly></label><div class="ds-cluster"><button class="ds-button" type="button">프로젝트 만들기</button><button class="ds-button ds-button--outline" type="button">자세히 보기</button></div><div class="palette-support-colors"><span>Secondary</span><span>Accent</span></div><div class="ds-alert ds-alert--success">✓ 변경사항이 저장되었습니다</div><div class="ds-alert ds-alert--danger">× 필수 항목을 확인하세요</div></article></div></div></div>`;
      const canvas = frame.querySelector('.docs-preview-canvas');
      canvas.style.setProperty('--ds-color-primary', colors[0]);
      canvas.style.setProperty('--ds-on-primary', ink(colors[0]));
      canvas.style.setProperty('--ds-color-secondary', colors[1]);
      canvas.style.setProperty('--ds-on-secondary', ink(colors[1]));
      canvas.style.setProperty('--ds-color-accent', colors[2] || colors[1]);
      canvas.style.setProperty('--ds-on-accent', ink(colors[2] || colors[1]));
      host.append(frame);
    });
    const same = JSON.stringify(colors.map(hex => hex.toLowerCase())) === JSON.stringify(applied().map(hex => hex.toLowerCase()));
    query('[data-palette-draft-badge]').textContent = same ? '적용된 테마와 같음' : '미적용 변경사항';
    query('[data-apply-palette]').disabled = same;
    query('[data-reset-palette]').disabled = same;
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const resolve = color => {
      context.clearRect(0,0,1,1); context.fillStyle = color; context.fillRect(0,0,1,1);
      const [r,g,b] = context.getImageData(0,0,1,1).data;
      return rgbToHex({r,g,b});
    };
    const buttonStyle = getComputedStyle(host.querySelector('.ds-button'));
    const action = resolve(buttonStyle.backgroundColor), foreground = resolve(buttonStyle.color);
    const ratio = contrast(action,foreground);
    query('[data-palette-contrast]').textContent = `선택한 원색 ${colors[0]} → UI 강조색 ${action} · 버튼 글자색 ${foreground} · 대비 ${ratio.toFixed(2)}:1 · 일반 텍스트 기준 4.5:1`;
    const warnings = [];
    if (ratio < 4.5) warnings.push('버튼 글자색 대비가 4.5:1 미만입니다.');
    const names = { success: '성공', warning: '주의', danger: '오류', info: '정보' };
    const seed = hexToRgb(colors[0]);
    const probe = document.createElement('span');
    const canvas = host.querySelector('.docs-preview-canvas');
    canvas.append(probe);
    const close = Object.entries(names).filter(([key]) => {
      probe.style.color = `var(--ds-status-${key})`;
      context.fillStyle = getComputedStyle(probe).color;
      context.fillRect(0, 0, 1, 1);
      const [r,g,b] = context.getImageData(0,0,1,1).data;
      return Math.hypot(seed.r-r, seed.g-g, seed.b-b) < 85;
    }).map(([,label]) => label);
    probe.remove();
    if (close.length) warnings.push(`${close.join('·')} 의미 색상과 비슷합니다. 이 색상도 사용할 수 있어요. 상태는 아이콘과 문구로 함께 구분하세요.`);
    const warning = query('[data-palette-warning]'); warning.hidden = !warnings.length; warning.textContent = warnings.join(' ');
  }
  function render() { generate(); renderEditor(); renderSelection(); }
  studio.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (!button.matches('[data-apply-palette],[data-reset-palette]')) query('[data-palette-apply-status]').textContent = '';
    if (button.hasAttribute('data-apply-palette')) {
      const invalid = Array.from(studio.querySelectorAll('[data-seed-hex]')).find(input => !normalizeHex(input.value));
      if (invalid) { invalid.setCustomValidity('올바른 HEX 색상을 입력하세요.'); invalid.reportValidity(); return; }
      if (window.DS_DOCS.applyPalette(templates[state.selected].slice())) query('[data-palette-apply-status]').textContent = '선택한 테마를 전체 문서에 적용했습니다. 상단의 적용된 테마에서 확인할 수 있습니다.';
    } else if (button.hasAttribute('data-reset-palette')) {
      state = { colors: applied().map(hex => ({ hex: normalizeHex(hex), locked: true })), selected: 0, generation: 0 };
      render(); query('[data-palette-apply-status]').textContent = '편집 내용을 적용된 테마로 되돌렸습니다.';
    } else if (button.hasAttribute('data-template')) {
      state.selected = Number(button.dataset.template); renderEditor(); renderSelection();
    } else if (button.hasAttribute('data-lock')) {
      const i = Number(button.dataset.lock);
      state.colors[i] = { hex: templates[state.selected][i], locked: !state.colors[i].locked }; render();
    } else if (button.hasAttribute('data-remove') && state.colors.length > 2) {
      state.colors.splice(Number(button.dataset.remove), 1); render();
    } else if (button.hasAttribute('data-add-color') && state.colors.length < 6) {
      state.colors.push({ hex: '#94A3B8', locked: false }); render();
    } else if (button.hasAttribute('data-regenerate')) {
      if (state.colors.every(c => c.locked)) { showToast('모든 색이 고정되어 있어요. 추천하려면 색 하나의 고정을 해제하세요.'); return; }
      state.generation += 1; render();
    } else if (button.hasAttribute('data-export-palette')) {
      copyText(query('[data-studio-css]').textContent, button).catch(() => showToast('복사할 수 없습니다. 아래 CSS를 직접 선택해 복사하세요.'));
    }
  });
  studio.addEventListener('change', event => {
    const input = event.target;
    if (!input.hasAttribute('data-seed-color') && !input.hasAttribute('data-seed-hex')) return;
    const hex = normalizeHex(input.value);
    if (!hex) { input.setCustomValidity('HEX 형식으로 입력하세요. 예: #1D4ED8'); input.reportValidity(); return; }
    input.setCustomValidity('');
    query('[data-palette-apply-status]').textContent = '';
    const i = Number(input.dataset.seedColor ?? input.dataset.seedHex);
    state.colors[i] = { hex, locked: true }; render();
  });
  studio.addEventListener('input', event => event.target.setCustomValidity?.(''));
  window.DS_PALETTE = { colors: [] };
  syncAppliedTokens();
  window.addEventListener('ds:docs-settings', () => { syncAppliedTokens(); renderSelection(); });
  render();
  // Align deep links after template scales have populated the page.
  showPageFromHash();
})();
