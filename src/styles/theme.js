/* contrast-color()를 지원하지 않는 브라우저에서 글자색을 계산합니다.
   CSS 뒤에 불러오고 --ds-color-primary로 브랜드 색을 바꿉니다. */
// 브랜드 글자색 보정 연결
(() => {
  const root = document.documentElement;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  let previous = "";
  // 브랜드 글자색 갱신
  function syncForeground() {
    const brand = getComputedStyle(root).getPropertyValue("--ds-color-primary").trim();
    if (!brand || brand === previous || !CSS.supports("color", brand)) return;
    previous = brand;
    context.fillStyle = brand;
    context.fillRect(0, 0, 1, 1);
    const channels = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const luminance = channels.reduce(
      (sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index],
      0,
    );
    root.style.setProperty(
      "--ds-on-primary",
      1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? "#ffffff" : "#000000",
    );
  }
  syncForeground();
  new MutationObserver(syncForeground).observe(root, {
    attributes: true,
    attributeFilter: ["style", "class"],
  });
  window.addEventListener("load", syncForeground);
})();
