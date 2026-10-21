/* Optional contrast-color() fallback for product pages in older browsers.
   Load after CSS. Only --ds-color-primary is needed to change the brand. */
(() => {
  const root = document.documentElement;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return;
  let previous = '';
  function syncForeground() {
    const brand = getComputedStyle(root).getPropertyValue('--ds-color-primary').trim();
    if (!brand || brand === previous || !CSS.supports('color', brand)) return;
    previous = brand;
    context.fillStyle = brand;
    context.fillRect(0, 0, 1, 1);
    const channels = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map(value => {
      const channel = value / 255;
      return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
    });
    const luminance = channels.reduce((sum, value, index) => sum + value * [.2126,.7152,.0722][index], 0);
    root.style.setProperty('--ds-on-primary', 1.05 / (luminance + .05) >= (luminance + .05) / .05 ? '#ffffff' : '#000000');
  }
  syncForeground();
  new MutationObserver(syncForeground).observe(root, { attributes: true, attributeFilter: ['style', 'class'] });
  window.addEventListener('load', syncForeground);
})();
