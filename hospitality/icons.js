/* Line icons for the page's buttons, tabs and choices: one stroke weight, drawn in currentColor. */
window.HUI = (() => {
  const P = {
    share: '<rect x="5.5" y="4" width="13" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
    explore: '<path d="M5 21V6l7-3 7 3v15M3 21h18M9 9h1.5M13.5 9H15M9 13h1.5M13.5 13H15M10 21v-4h4v4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    layers: '<path d="M12 3 3 8l9 5 9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
    zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4M11 8.5v5M8.5 11h5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.4 3.2 14.6 0 18M12 3c-3.2 3.4-3.2 14.6 0 18"/>',
    slipper: '<path d="M8 21c-3 0-3.6-3.4-3.6-8.2C4.4 7.6 6 3 9 3s4.4 4.2 4.4 9.2C13.4 17 12 21 8 21z"/><path d="M4.6 10.5c2.6 1.2 6 1.2 8.7 0"/><path d="M15.5 9.5h4M15.5 13h3"/>',
    towel: '<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M5 16h14"/>',
    bottle: '<path d="M10 3h4v3h-4zM9 6h6l1.5 3v10a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V9z"/><path d="M7.5 13h9"/>',
    gift: '<rect x="4" y="9" width="16" height="12" rx="1.5"/><path d="M3 9h18M12 9v12M12 9C10 5 6 5 6.5 7.5 7 9 10 9 12 9zm0 0c2-4 6-4 5.5-1.5C17 9 14 9 12 9z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16.5 6.5l2 2M14 9l2 2"/>',
    repeat: '<path d="M4 11a8 8 0 0 1 14-4.6L20 8.5M20 4v4.5h-4.5M20 13a8 8 0 0 1-14 4.6L4 15.5M4 20v-4.5h4.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    expand: '<path d="M3 21h18M5 21V9l5-3v15M14 21V11h5v10M17.5 3v5M15 5.5h5"/>',
    box: '<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4zM3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>',
    calc: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM12 11v6M9 14h6"/>',
    send: '<path d="M21 3 3 10.5l7.5 3L13.5 21z"/><path d="m10.5 13.5 4-4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    chat: '<path d="M4.5 19.5 5.8 15.6A8 8 0 1 1 8.4 18.2z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    bed: '<path d="M3 19V7M3 15h18v4M21 15v-2.5A2.5 2.5 0 0 0 18.5 10H11v5"/><circle cx="7" cy="12" r="1.8"/>',
    cup: '<path d="M5 9h11v4.5A5.5 5.5 0 0 1 10.5 19h0A5.5 5.5 0 0 1 5 13.5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5v2.5M12 3.5v2.5M4 21h13"/>',
    apt: '<rect x="5" y="3" width="14" height="18" rx="1.2"/><path d="M9 7h1.5M13.5 7H15M9 11h1.5M13.5 11H15M10 21v-4h4v4"/>',
    cart: '<path d="M3.5 4H6l2 11h10l2-7.5H7"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>',
    back: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  const ic = (n, cls = 'bi') => P[n] ? `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[n]}</svg>` : '';
  /* icon of each space, product, supply model and supply type */
  const SPACE = ['bed', 'bottle', 'cup', 'towel', 'apt', 'cart'], PRODUCT = ['slipper', 'towel', 'bottle', 'gift'];
  const MODEL = { opening: 'key', periodic: 'repeat', seasonal: 'sun', expansion: 'expand' }, SUPPLY = ['key', 'box', 'repeat', 'sun', 'expand'];
  /* the same icon drawn inside an SVG scene, centred on x, y */
  const draw = (n, x, y, size = 24, color = '#F45124') => P[n] ? `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${P[n]}</g>` : '';
  return { ic, draw, SPACE, PRODUCT, MODEL, SUPPLY };
})();
