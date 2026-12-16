import { useCallback, useState } from "react";
import { applyTheme, persistPreferences, readPreferences, validPalette } from "./preferences";

// 초기 미리보기 설정 적용
function initialSettings() {
  const settings = readPreferences();
  applyTheme(settings);
  return settings;
}

// 미리보기 테마 상태 관리
export function usePreviewTheme() {
  const [settings, setSettings] = useState(initialSettings);
  // 설정 반영 및 저장
  const updateSettings = useCallback((next) => {
    applyTheme(next);
    persistPreferences(next);
    setSettings(next);
  }, []);
  // 미리보기 설정 항목 변경
  const changeSetting = useCallback(
    (key, value) => {
      updateSettings({ ...settings, [key]: value });
    },
    [settings, updateSettings],
  );
  // 선택한 팔레트 적용
  const applyPalette = useCallback(
    (colors) => {
      if (!validPalette(colors)) return false;
      updateSettings({
        ...settings,
        brand: colors[0].toLowerCase(),
        palette: colors.map((hex) => hex.slice(1).toLowerCase()).join(","),
      });
      return true;
    },
    [settings, updateSettings],
  );

  // 이동한 주소의 설정 복원
  const restoreSettings = useCallback(() => {
    const next = readPreferences();
    applyTheme(next);
    setSettings((current) =>
      Object.keys(next).every((key) => next[key] === current[key]) ? current : next,
    );
  }, []);

  return { settings, changeSetting, applyPalette, restoreSettings };
}
