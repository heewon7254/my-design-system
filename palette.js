(() => {
  const studio = document.querySelector('.palette-studio');
  if (!studio) return;
  const storageKey = 'my-design-system-palette-studio';
  const presets = [
    { name: '차분한 조합', note: '가까운 색상과 낮은 채도로 편안하게', offset: 28, saturation: 32 },
    { name: '균형 잡힌 조합', note: '보조색과 작은 포인트로 균형 있게', offset: 160, saturation: 48 },
    { name: '선명한 조합', note: '뚜렷한 포인트를 작은 영역에 사용', offset: 120, saturation: 76 },
    { name: '톤을 맞춘 조합', note: '같은 계열의 밝기 차이로 정돈되게', offset: 8, saturation: 24 },
  ];
  let state = { colors: [
    { hex: '#1D4ED8', locked: true }, { hex: '#D8A71D', locked: false },
    { hex: '#10B981', locked: false },
  ], selected: 0, generation: 0 };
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
  const tone = (hex, s, l) => hslToHex({ h: hsl(hex).h, s, l });
  function pinIcon(locked) {
    const pin = '<path d="M16 3 21 8l-4 1-3 5 1 3-3 3-3-5-5-3 3-3 3 1 5-3z"/><path d="m9 15-6 6"/>';
    return `<svg class="pin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pin}${locked ? '' : '<path d="m3 3 18 18"/>'}</svg>`;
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
  function readableTone(hex, saturation, lightness, backgrounds, minimum) {
    let color = tone(hex, saturation, lightness);
    while (backgrounds.some(background => contrast(color, background) < minimum) && lightness > 0) {
      lightness = Math.max(0, lightness - 2);
      color = tone(hex, saturation, lightness);
    }
    return color;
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
    const result = colors.map((hex, i) => ({ hex, index: i, role: i === 0 ? 'Primary' : i === 1 ? 'Secondary' : 'Accent' }));
    const extras = result.slice(2);
    const light = extras.filter(c => hsl(c.hex).l >= 85 && hsl(c.hex).s <= 35).sort((a, b) => luminance(b.hex) - luminance(a.hex))[0];
    if (light) light.role = 'Surface';
    const dark = extras.filter(c => c !== light && hsl(c.hex).l <= 28).sort((a, b) => luminance(a.hex) - luminance(b.hex))[0];
    if (dark) dark.role = 'Text';
    extras.filter(c => c !== light && c !== dark).forEach((c, i) => { c.role = i ? `Accent ${i + 1}` : 'Accent'; });
    return result;
  }
  function semanticTokens(colors, assignments) {
    const primary = colors[0], secondary = colors[1];
    const surface = assignments.find(c => c.role === 'Surface')?.hex || tone(primary, 16, 97);
    const candidate = assignments.find(c => c.role === 'Text')?.hex;
    const text = candidate && contrast(candidate, surface) >= 4.5 && contrast(candidate, '#FFFFFF') >= 4.5
      ? candidate : tone(primary, 20, 14);
    const accent = assignments.find(c => c.role.startsWith('Accent'))?.hex || secondary;
    const muted = readableTone(primary, 12, 35, [surface, '#FFFFFF'], 7);
    const border = readableTone(primary, 10, 58, [surface, '#FFFFFF'], 3);
    const accentSoft = tone(accent, 30, 94);
    const accentInk = readableTone(accent, 35, 23, [accentSoft], 7);
    let outline = primary;
    for (let lightness = Math.min(hsl(primary).l, 45); contrast(outline, '#FFFFFF') < 4.5 && lightness >= 0; lightness -= 2) {
      outline = tone(primary, hsl(primary).s, lightness);
    }
    return { primary, 'on-primary': ink(primary), secondary, 'on-secondary': ink(secondary),
      'button-outline': outline, 'button-outline-bg': '#FFFFFF',
      'button-neutral-bg': '#F3F4F6', 'button-neutral-text': '#4B5563',
      accent, 'on-accent': ink(accent), surface, text, 'text-muted': muted,
      border, 'accent-soft': accentSoft,
      'accent-ink': accentInk, success: statusColors.success.color, 'success-soft': statusColors.success.background,
      error: statusColors.danger.color, 'error-soft': statusColors.danger.background,
      info: statusColors.info.color, 'info-soft': statusColors.info.background,
      warning: statusColors.warning.color, 'warning-soft': statusColors.warning.background };
  }
  function renderEditor() {
    const colors = templates[state.selected];
    const assignments = roles(colors);
    query('[data-add-color]').disabled = state.colors.length === 6;
    query('[data-seed-grid]').innerHTML = state.colors.map((c, i) => `
      <div class="seed-card ${c.locked ? 'is-locked' : ''}">
        <div class="seed-card__top"><strong>${i === 0 ? 'Primary' : i === 1 ? 'Secondary' : `Color ${i + 1}`}</strong><button type="button" class="seed-lock" data-lock="${i}" aria-pressed="${c.locked}" aria-label="색상 ${i + 1} ${c.locked ? '고정 해제' : '고정하기'}">${pinIcon(c.locked)}<span>${c.locked ? '고정 해제' : '고정하기'}</span></button></div>
        <input class="seed-picker" type="color" value="${colors[i]}" data-seed-color="${i}" aria-label="색상 ${i + 1} 선택" />
        <input class="seed-hex" value="${colors[i]}" maxlength="7" data-seed-hex="${i}" aria-label="색상 ${i + 1} HEX" spellcheck="false" />
        <button type="button" class="seed-remove" data-remove="${i}" ${state.colors.length <= 2 ? 'disabled' : ''}>삭제</button>
        <p class="seed-usage">${roleDescription(assignments[i])}</p>
      </div>`).join('');
  }
  function roleDescription(color) {
    const guide = { Primary: '주요 버튼·선택된 메뉴에 사용합니다.',
      Secondary: '보조 그래픽·차트에 사용합니다. 보조 버튼은 Primary 계열의 테두리·텍스트를 씁니다.',
      Surface: '페이지·카드 배경에 사용합니다.',
      Text: '제목·본문에 사용합니다. 대비가 부족하면 어두운 파생색을 적용합니다.' };
    return guide[color.role] || (hsl(color.hex).s >= 65
      ? '강한 강조색은 배지·아이콘에 작게 사용합니다. 넓은 배경에는 연한 파생색을 씁니다.'
      : '배지·보조 그래픽에 사용합니다. 넓은 배경에는 연한 파생색을 씁니다.');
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
    scales.push({ name: 'gray', gray: true, colors: createScale(hsl(colors[0]), { fixedSaturation: 6 }) });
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
    const assignments = roles(colors);
    const tokens = semanticTokens(colors, assignments);
    query('[data-template-grid]').innerHTML = templates.map((palette, i) => `
      <button type="button" class="template-card ${i === state.selected ? 'is-selected' : ''}" data-template="${i}" aria-pressed="${i === state.selected}">
        <span class="template-card__heading"><strong>${presets[i].name}</strong><span>${i === state.selected ? '선택됨 ✓' : '적용하기'}</span></span>
        <span class="template-scales">${templateScales(palette).map(renderTemplateScale).join('')}</span>
        <span class="template-description">${presets[i].note}</span>
      </button>`).join('');
    const preview = query('[data-ui-preview]');
    Object.entries(tokens).forEach(([name, hex]) => preview.style.setProperty(`--ui-${name}`, hex));
    preview.innerHTML = `<div class="preview-sidebar"><strong>Workspace</strong><span class="preview-nav-active">대시보드</span><span>프로젝트</span><span>설정</span></div>
      <div class="preview-body"><div class="preview-toolbar"><div><span class="preview-eyebrow">MY PROJECT</span><h3>팀의 다음 아이디어</h3></div><span class="preview-badge">새 소식</span></div>
      <p>선택한 색상이 실제 화면에서 어떻게 어울리는지 확인하세요.</p><div class="preview-card"><div class="preview-card-heading"><strong>디자인 시스템 만들기</strong><span class="preview-accent-chip">진행 중</span></div><p>배경은 부드럽게, 중요한 행동은 또렷하게.</p><label>프로젝트 이름<input value="우리 팀 디자인 시스템" aria-label="미리보기 프로젝트 이름" /></label><div class="preview-buttons"><button type="button" class="preview-primary">프로젝트 만들기</button><button type="button" class="preview-secondary">자세히 보기</button><button type="button" class="preview-tertiary">나중에 하기</button></div><p class="preview-button-guide">Primary · 채움 / Secondary · 테두리 / Tertiary · 중립색</p></div>
      <div class="preview-statuses"><span class="preview-success">✓ 변경사항이 저장되었습니다</span><span class="preview-error">필수 항목을 확인하세요</span></div></div>`;
    query('[data-contrast-summary]').textContent = `실제 적용 대비 · Primary 버튼 ${contrast(tokens.primary, tokens['on-primary']).toFixed(2)}:1 · Secondary 버튼 ${contrast(tokens['button-outline'], tokens['button-outline-bg']).toFixed(2)}:1 · Tertiary 버튼 ${contrast(tokens['button-neutral-text'], tokens['button-neutral-bg']).toFixed(2)}:1 · 본문/배경 ${contrast(tokens.text, tokens.surface).toFixed(2)}:1 (일반 텍스트 기준 4.5:1)${tokens['button-outline'] !== tokens.primary ? ' · 밝은 Primary는 테두리·텍스트에 같은 색상 계열의 어두운 파생색을 적용합니다.' : ''}`;
    const scales = templateScales(colors);
    query('[data-studio-scales]').innerHTML = scales.map(scale => `<div class="palette-group"><h3>${scale.name}${scale.gray ? ' · 자동 추가' : ` · ${assignments[scale.index].role}`}</h3><div class="swatch-grid">${scale.colors.map(s => `<div class="swatch" style="background:${s.hex};color:${ink(s.hex)}"><span class="swatch__name">${scale.name}-${s.step}${!scale.gray && s.step === 60 ? ' · 원본' : ''}</span><span class="swatch__hex">${s.hex}</span></div>`).join('')}</div></div>`).join('');
    const lines = [':root {'];
    colors.forEach((hex, i) => lines.push(`  --ds-color-${i + 1}: ${hex};`));
    scales.forEach(scale => scale.colors.forEach(s => lines.push(`  --ds-${scale.name}-${s.step}: ${s.hex};`)));
    scales.filter(scale => !scale.gray).forEach(scale => scale.colors.forEach(s => lines.push(`  --ds-color-${scale.index + 1}-${s.step}: var(--ds-${scale.name}-${s.step});`)));
    assignments.forEach(c => lines.push(`  --ds-role-${c.role.toLowerCase().replaceAll(' ', '-')}: var(--ds-color-${c.index + 1});`));
    Object.entries(tokens).forEach(([name, hex]) => lines.push(`  --ds-ui-${name}: ${hex};`));
    Object.entries(statusColors).forEach(([name, status]) => {
      lines.push(`  --ds-status-${name}: ${status.color};`, `  --ds-status-${name}-bg: ${status.background};`);
    });
    lines.push('}');
    query('[data-studio-css]').textContent = lines.join('\n');
    localStorage.setItem(storageKey, JSON.stringify(state));
  }
  function render() { generate(); renderEditor(); renderSelection(); }
  studio.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-template')) {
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
    const i = Number(input.dataset.seedColor ?? input.dataset.seedHex);
    state.colors[i] = { hex, locked: true }; render();
  });
  studio.addEventListener('input', event => event.target.setCustomValidity?.(''));
  render();
  // Align deep links after template scales have populated the page.
  showPageFromHash();
})();
