import {
  clamp,
  contrast,
  createScale,
  hexToRgb,
  hslToHex,
  normalizeHex,
  paletteSteps,
  rgbToHsl,
} from "../../../utils/color";
import { paletteRoles, previousBrand } from "../../../app/preferences";

export const presets = [
  { name: "차분한 조합", note: "가까운 색상과 낮은 채도로 편안하게", offset: 28, saturation: 32 },
  { name: "균형 잡힌 조합", note: "보조색과 작은 포인트로 균형 있게", offset: 160, saturation: 48 },
  { name: "선명한 조합", note: "뚜렷한 포인트는 작은 영역에 사용", offset: 120, saturation: 76 },
  { name: "톤을 맞춘 조합", note: "같은 계열의 밝기 차이로 정돈되게", offset: 8, saturation: 24 },
];
// HEX를 HSL로 변환
const hsl = (hex) => rgbToHsl(hexToRgb(hex));
// 배경색 대비가 높은 글자색 선택
function ink(background) {
  return contrast("#FFFFFF", background) >= contrast("#000000", background) ? "#FFFFFF" : "#000000";
}
// 추천 팔레트 생성
export function generate(state) {
  const anchor = state.colors.find((c) => c.locked)?.hex || state.colors[0].hex;
  const base = hsl(anchor);
  const lockedHues = state.colors
    .filter((c) => c.locked)
    .map((c) => hsl(c.hex))
    .filter((c) => c.s > 10);
  const x = lockedHues.reduce((sum, c) => sum + Math.cos((c.h * Math.PI) / 180), 0);
  const y = lockedHues.reduce((sum, c) => sum + Math.sin((c.h * Math.PI) / 180), 0);
  // 반대 색상이 서로 상쇄되면 첫 번째 고정 색상을 기준으로 사용합니다.
  const harmonyHue = Math.hypot(x, y) > 0.01 ? (Math.atan2(y, x) * 180) / Math.PI : base.h;
  return presets.map((preset, p) =>
    state.colors.map((color, i) => {
      if (color.locked) return color.hex;
      const rotation = state.generation * 17;
      const lightness =
        i === 0 ? 44 : i === 1 ? 42 : i === 2 ? 54 : i === 3 ? 95 : i === 4 ? 20 : 72;
      const saturation = i === 3 || i === 4 ? 12 : preset.saturation;
      return hslToHex({
        h: harmonyHue + preset.offset * (i + 1) + rotation + p * 7,
        s: saturation,
        l: lightness,
      });
    }),
  );
}
// 색상별 역할 배정
export function roles(colors) {
  return colors.map((hex, index) => ({
    hex,
    index,
    role:
      index === 0
        ? "Primary"
        : index === 1
          ? "Secondary"
          : index === 2
            ? "Accent"
            : "Accent " + (index - 1),
  }));
}
// 대표 색상 계열 분류
function colorFamily(hex) {
  const { h, s } = hsl(hex);
  if (s <= 10) return "neutral";
  if (h < 15 || h >= 345) return "red";
  if (h < 45) return "orange";
  if (h < 65) return "amber";
  if (h < 80) return "yellow";
  if (h < 105) return "lime";
  if (h < 165) return "green";
  if (h < 195) return "teal";
  if (h < 215) return "cyan";
  if (h < 260) return "blue";
  if (h < 290) return "purple";
  return "pink";
}
// 원본 색상을 기준으로 단계 생성
function anchoredScale(hex) {
  const base = hsl(hex);
  return paletteSteps.map((step) => {
    // 60 단계에 원본 색을 두고 양쪽의 밝고 어두운 단계를 계산합니다.
    const lightness =
      step <= 60
        ? base.l + (100 - base.l) * ((60 - step) / 50) * 0.94
        : base.l * (1 - ((step - 60) / 40) * 0.72);
    return { step, hex: step === 60 ? hex : hslToHex({ ...base, l: lightness }) };
  });
}
// 팔레트의 색상 단계와 이름 생성
export function templateScales(colors) {
  const counts = {};
  const scales = colors.map((hex, i) => {
    const family = colorFamily(hex);
    counts[family] = (counts[family] || 0) + 1;
    const name = counts[family] === 1 ? family : `${family}-${counts[family]}`;
    return { name, index: i, colors: anchoredScale(hex), gray: false };
  });
  // 회색 단계는 사용자가 고른 1~6개의 색상과 별도로 추가합니다.
  scales.push({
    name: "gray",
    gray: true,
    colors: createScale({ h: 0, s: 0, l: 50 }, { fixedSaturation: 0 }),
  });
  return scales;
}
// 팔레트 CSS 토큰 생성
export function buildCss(colors) {
  const { primary, secondary, accent } = paletteRoles(colors);
  const assignments = roles(colors);
  const scales = templateScales(colors);
  const lines = [":root {"];
  lines.push("  /* 선택한 조합의 원본 색상: 편집 순서대로 번호를 부여합니다. */");
  colors.forEach((hex, i) => lines.push(`  --ds-color-${i + 1}: ${hex};`));
  scales.forEach((scale) => {
    lines.push(
      "",
      `  /* ${scale.name} 팔레트: 10 → 100은 밝은 색 → 어두운 색.${scale.gray ? " Gray는 자동 생성하는 중립색입니다." : " 60은 선택한 원본 색입니다."} */`,
    );
    scale.colors.forEach((s) => lines.push(`  --ds-${scale.name}-${s.step}: ${s.hex};`));
  });
  lines.push(
    "",
    "  /* 번호 기반 별칭: 색상 계열 이름이 바뀌어도 같은 번호로 단계 토큰을 참조합니다. */",
  );
  scales
    .filter((scale) => !scale.gray)
    .forEach((scale) =>
      scale.colors.forEach((s) =>
        lines.push(`  --ds-color-${scale.index + 1}-${s.step}: var(--ds-${scale.name}-${s.step});`),
      ),
    );
  assignments.forEach((c) =>
    lines.push(
      "  --ds-role-" +
        c.role.toLowerCase().replaceAll(" ", "-") +
        ": var(--ds-color-" +
        (c.index + 1) +
        ");",
    ),
  );
  lines.push("  --ds-color-primary: " + primary + ";", "  --ds-on-primary: " + ink(primary) + ";");
  lines.push(
    "  --ds-color-secondary: " + secondary + ";",
    "  --ds-on-secondary: " + ink(secondary) + ";",
  );
  lines.push("  --ds-color-accent: " + accent + ";", "  --ds-on-accent: " + ink(accent) + ";");
  lines.push("}");
  return lines.join("\n");
}

const storageKey = "ds-palette-draft-v2";
// 적용 색으로 편집 초안 생성
export const paletteDraft = (colors) => ({
  colors: colors.map((hex) => ({ hex: normalizeHex(hex), locked: true })),
  selected: 0,
  generation: 0,
  brandVersion: 2,
});
// 저장한 팔레트 초안 복원
export function readDraft(colors) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (
      saved &&
      Array.isArray(saved.colors) &&
      saved.colors.length >= 1 &&
      saved.colors.length <= 6 &&
      saved.colors.every(
        (c) => typeof c.hex === "string" && normalizeHex(c.hex) && typeof c.locked === "boolean",
      )
    ) {
      const restored = saved.colors.map((c) => ({ ...c, hex: normalizeHex(c.hex) }));
      // 이전 초안은 색상 개수나 추천 조합에 관계없이 기존 기본 Primary만 교체한다.
      if (saved.brandVersion !== 2 && restored[0].hex.toLowerCase() === previousBrand) {
        restored[0].hex = normalizeHex(colors[0]);
      }
      return {
        brandVersion: 2,
        colors: restored,
        selected: Number.isInteger(saved.selected) ? clamp(saved.selected, 0, 3) : 0,
        generation: Number.isInteger(saved.generation) ? clamp(saved.generation, 0, 10000) : 0,
      };
    }
  } catch {
    /* 저장된 데이터가 유효하지 않으면 기본 팔레트로 시작합니다. */
  }
  return paletteDraft(colors);
}
// 팔레트 초안 저장
export function saveDraft(state) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {}
}
