import { luminance } from "../utils/color";

export const scopes = ["client", "admin", "compare"];
export const devices = ["desktop", "tablet", "mobile"];
export const modes = ["light", "dark"];
const storageKey = "ds-docs-preferences";
export const previousBrand = "#6750a4";
const defaultBrand = "#092357";
const defaultPalette = defaultBrand.slice(1) + ",d8a71d,10b981";
const hexPattern = /^#[0-9a-f]{6}$/i;
const palettePattern = /^(?:[0-9a-f]{6},){0,5}[0-9a-f]{6}$/i;
// 팔레트 저장 형식 검증
const isPalette = (value) => typeof value === "string" && palettePattern.test(value);
// HEX 색상 형식 검증
const isHex = (value) => typeof value === "string" && hexPattern.test(value);

// 주소와 저장소에서 설정 복원
export function readPreferences() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {}
  const query = Object.fromEntries(new URLSearchParams(location.search));
  // 이전 버전은 기본 팔레트도 URL과 로컬 저장소에 자동으로 기록했다.
  for (const source of [query, saved]) {
    if (source.brandVersion || !isPalette(source.palette)) continue;
    const [primary, ...others] = source.palette.toLowerCase().split(",");
    if ("#" + primary !== previousBrand) continue;
    if (source.brand && source.brand.toLowerCase?.() !== previousBrand) continue;
    source.palette = [defaultBrand.slice(1), ...others].join(",");
    source.brand = defaultBrand;
  }
  const palette = [query.palette, saved.palette, defaultPalette].find(isPalette);
  const brand = [
    query.brand,
    isPalette(query.palette) && "#" + palette.split(",")[0],
    saved.brand,
    defaultBrand,
  ].find(isHex);
  return {
    scope: [query.scope, saved.scope, "client"].find((value) => scopes.includes(value)),
    device: [query.device, saved.device, "desktop"].find((value) => devices.includes(value)),
    mode: [query.mode, saved.mode, "light"].find((value) => modes.includes(value)),
    brand: brand.toLowerCase(),
    palette: [brand.slice(1), ...palette.split(",").slice(1)].join(",").toLowerCase(),
  };
}

// 설정을 주소와 저장소에 저장
export function persistPreferences(settings) {
  const persisted = settings.brand === previousBrand ? { ...settings, brandVersion: 1 } : settings;
  try {
    localStorage.setItem(storageKey, JSON.stringify(persisted));
  } catch {}
  const url = new URL(location.href);
  url.searchParams.delete("brandVersion");
  Object.entries(persisted).forEach(([key, value]) => url.searchParams.set(key, value));
  history.replaceState(history.state, "", url);
}

// 적용된 팔레트의 색상 목록 조회
export const appliedPalette = (settings) => settings.palette.split(",").map((hex) => "#" + hex);
// 주요 색상 역할 배정
export const paletteRoles = ([primary, secondary = primary, accent = secondary]) => ({
  primary,
  secondary,
  accent,
});
// 적용 가능한 색상 목록인지 검증
export const validPalette = (colors) =>
  Array.isArray(colors) && colors.length >= 1 && colors.length <= 6 && colors.every(isHex);

// 문서에 브랜드와 글자색 적용
export function applyTheme(settings) {
  const root = document.documentElement;
  root.dataset.typeMode = settings.scope === "client" ? "user" : settings.scope;
  Object.entries(paletteRoles(appliedPalette(settings))).forEach(([role, value]) => {
    root.style.setProperty("--ds-color-" + role, value);
    const blackThreshold = role === "primary" ? Math.sqrt(0.0525) - 0.05 : 0.179;
    root.style.setProperty(
      "--ds-on-" + role,
      luminance(value) >= blackThreshold ? "#000000" : "#ffffff",
    );
  });
}
