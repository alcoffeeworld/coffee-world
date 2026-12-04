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
    back: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    tissue: '<path d="M4 11h16v8H4z"/><path d="M9 11c0-3 1.5-5 3-6 1.5 1 3 3 3 6"/>',
    lbag: '<path d="M6 8h12l-1 13H7z"/><path d="M8 8c0-2 2-4 4-4s4 2 4 4M10 5.5 12 8l2-2.5"/>',
    sew: '<path d="M5 19 18 6M15.5 5.5l3 3"/><path d="M5 19c3 0 3-4 6-4s3 4 6 4"/>',
    shine: '<path d="M4 15h13a3 3 0 0 1 0 6H4z"/><path d="M6 15v-3M9 15v-3M12 15v-3M15 15v-3M8 6l2 2M12 4v3M16 6l-2 2"/>',
    pen: '<rect x="4" y="3" width="11" height="18" rx="1.5"/><path d="M7 8h5M7 12h5M19 4v13l-1 3-1-3V4z"/>',
    soap: '<rect x="4" y="9" width="16" height="10" rx="4"/><circle cx="9" cy="5" r="1.6"/><circle cx="14" cy="4" r="1"/>',
    tooth: '<path d="M7 4c2 0 3 1 5 1s3-1 5-1c2 0 3 2 3 4 0 3-2 4-2 7s-1 5-2 5-1.5-4-4-4-3 4-4 4-2-2-2-5-2-4-2-7c0-2 1-4 3-4z"/>',
    razor: '<path d="M5 5h14v4H5zM12 9v12M9 5V3h6v2"/>',
    comb: '<path d="M3 8h18v4H3zM5 12v6M8 12v6M11 12v6M14 12v6M17 12v6M20 12v4"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
    bean: '<ellipse cx="12" cy="12" rx="6" ry="8.5" transform="rotate(30 12 12)"/><path d="M9 6c4 3 2 9 6 12"/>',
    leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15z"/><path d="M5 19c4-5 7-8 11-11"/>',
    capsule: '<path d="M6 9h12l-2 10H8z"/><path d="M5 9h14M9 9V6h6v3"/>',
    sugar: '<rect x="5" y="9" width="7" height="7" rx="1"/><rect x="12" y="12" width="7" height="7" rx="1"/><path d="M8 4v3M13 5l-1 3"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    robe: '<path d="M8 3 4 7l2 4 2-1v11h8V10l2 1 2-4-4-4"/><path d="m8 3 4 7 4-7M12 10v11"/>',
    sheet: '<path d="M3 7h18v10H3z"/><path d="M3 11h18M7 7v4"/>',
    pillow: '<path d="M4 8c3-2 13-2 16 0 1 3 1 5 0 8-3 2-13 2-16 0-1-3-1-5 0-8z"/>',
    mattress: '<rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 8v9M12 8v9M17 8v9"/>',
    pot: '<path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 10h2M19 10h2M9 7h6M12 5v2"/>',
    sponge: '<rect x="4" y="9" width="16" height="9" rx="2"/><path d="M4 13h16M14 5c1 0 2 1 2 2M18 4c.6 0 1 .4 1 1"/>',
    washer: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4.5"/><path d="M8 6.5h.01M11 6.5h5"/>',
    roll: '<ellipse cx="8" cy="12" rx="3" ry="7"/><path d="M8 5h9c1.7 0 3 3 3 7s-1.3 7-3 7H8"/><ellipse cx="8" cy="12" rx="1" ry="2.4"/>',
    spray: '<path d="M7 10h7v11H7zM8 10V6h5v4M13 6h4l2 2M17 3l1.5 1M19 5.5h2"/>',
    shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    glove: '<path d="M7 21v-8L5 9.5a1.4 1.4 0 0 1 2.3-1.6L9 10V4.5a1.3 1.3 0 0 1 2.6 0V9m0-5.5a1.3 1.3 0 0 1 2.6 0V9m0-3.5a1.3 1.3 0 0 1 2.6 0V13l-1 8"/>',
    wbag: '<path d="M6 9h12l-1.5 12h-9z"/><path d="M9 9 8 4l4 3 4-3-1 5"/>',
    cloth: '<path d="M4 6h13l3 3v9H7l-3-3z"/><path d="M17 6v3h3M4 15h13v3"/>',
    air: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>'
  };
  const ic = (n, cls = 'bi') => P[n] ? `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[n]}</svg>` : '';
  /* icon of each space, product, supply model and supply type */
  const SPACE = ['bed', 'bottle', 'cup', 'towel', 'apt', 'cart'], PRODUCT = ['slipper', 'towel', 'bottle', 'gift'];
  const MODEL = { opening: 'key', periodic: 'repeat', seasonal: 'sun', expansion: 'expand' }, SUPPLY = ['key', 'box', 'repeat', 'sun', 'expand'];
  /* the same icon drawn inside an SVG scene, centred on x, y */
  const draw = (n, x, y, size = 24, color = '#F45124') => P[n] ? `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${P[n]}</g>` : '';
  /* icon of each product, in the same order as HD.SPACES[i].p */
  const ITEM = [['slipper', 'tissue', 'lbag', 'sew', 'shine', 'pen'], ['bottle', 'bottle', 'drop', 'drop', 'soap', 'tooth', 'razor', 'comb', 'shield'], ['bean', 'leaf', 'capsule', 'sugar', 'cup', 'gift', 'star'], ['towel', 'robe', 'sheet', 'pillow', 'mattress', 'repeat'], ['pot', 'sponge', 'washer', 'roll', 'box'], ['spray', 'shield', 'glove', 'wbag', 'cloth', 'air']];
  return { ic, draw, SPACE, PRODUCT, MODEL, SUPPLY, ITEM };
})();
