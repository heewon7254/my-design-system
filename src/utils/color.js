export const paletteSteps = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const paletteLightness = [97, 92, 84, 74, 62, 48, 38, 30, 23, 17];

// 범위 제한
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// HEX 색상값 정규화
export function normalizeHex(value) {
  const hex = value.trim().replace("#", "");
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return `#${hex
      .split("")
      .map((char) => char + char)
      .join("")}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(hex)) return `#${hex}`.toUpperCase();
  return null;
}

// HEX를 RGB로 변환
export function hexToRgb(hex) {
  const cleanHex = normalizeHex(hex);
  if (!cleanHex) return null;
  const value = cleanHex.slice(1);
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

// RGB를 HEX로 변환
function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

// RGB를 HSL로 변환
export function rgbToHsl({ r, g, b }) {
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
    s = l > 0.5 ? diff / (2 - max - min) : diff / (max + min);
    if (max === red) h = (green - blue) / diff + (green < blue ? 6 : 0);
    if (max === green) h = (blue - red) / diff + 2;
    if (max === blue) h = (red - green) / diff + 4;
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

// HSL을 HEX로 변환
export function hslToHex({ h, s, l }) {
  const hue = (((h % 360) + 360) % 360) / 360;
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;

  if (saturation === 0) {
    const gray = Math.round(lightness * 255);
    return rgbToHex({ r: gray, g: gray, b: gray });
  }

  // 색상각으로 RGB 채널 계산
  const hueToRgb = (p, q, t) => {
    let nextT = t;
    if (nextT < 0) nextT += 1;
    if (nextT > 1) nextT -= 1;
    if (nextT < 1 / 6) return p + (q - p) * 6 * nextT;
    if (nextT < 1 / 2) return q;
    if (nextT < 2 / 3) return p + (q - p) * (2 / 3 - nextT) * 6;
    return p;
  };

  const q =
    lightness < 0.5
      ? lightness * (1 + saturation)
      : lightness + saturation - lightness * saturation;
  const p = 2 * lightness - q;

  return rgbToHex({
    r: Math.round(hueToRgb(p, q, hue + 1 / 3) * 255),
    g: Math.round(hueToRgb(p, q, hue) * 255),
    b: Math.round(hueToRgb(p, q, hue - 1 / 3) * 255),
  });
}

// 색상 단계 생성
export function createScale(baseHsl, options = {}) {
  const saturationOffset = options.saturationOffset ?? 0;
  const fixedSaturation = options.fixedSaturation;
  return paletteSteps.map((step, index) => {
    const saturation =
      fixedSaturation ?? clamp(baseHsl.s + saturationOffset - Math.abs(index - 5) * 2, 18, 92);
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

// 상대 휘도 계산
export function luminance(hex) {
  const channels = hex
    .match(/[\da-f]{2}/gi)
    .map((v) => parseInt(v, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return channels.reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
}

// 색상 대비율 계산
export function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
