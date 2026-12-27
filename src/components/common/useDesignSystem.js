import { useEffect, useLayoutEffect, useRef } from "react";

// 미리보기 동작 초기화
function initializeExamples(section) {
  const apis = [
    window.DSForms,
    window.DSFeedback,
    window.DSLayers,
    window.DSClient,
    window.DSAdmin,
    window.DSDatePicker,
    window.DSAdvancedForms,
  ];
  apis.forEach((api) => api.init(section));
}

export function useDesignSystem(settings) {
  const host = useRef(null);
  useLayoutEffect(() => {
    initializeExamples(host.current);
  }, [settings]);
  useEffect(() => () => window.DSDatePicker.pruneDetached(), [settings]);
  return host;
}
