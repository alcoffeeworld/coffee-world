/* Thmanyah Serif Text for the whole site. Its licence lets a website carry the font only as a packed,
   obfuscated part of it, so there is no font file here: assets/letters/ holds the unchanged official font,
   compressed and scrambled (scripts/pack-letters.mjs), and only this script puts it back, in memory.
   Until it is ready, and in browsers that can't unpack it, the page uses IBM Plex Sans Arabic. */
(() => {
  if (!window.FontFace || !window.DecompressionStream || !document.fonts) return;
  const src = (document.currentScript && document.currentScript.src) || '';
  const base = src.replace(/js\/letters\.js(\?.*)?$/, 'letters/');
  const scramble = d => { const o = new Uint8Array(d.length); let k = 0x5a17; for (let i = 0; i < d.length; i++) { k = (k * 75 + 74) % 65537; o[i] = d[i] ^ (k & 255); } return o; };
  const unpack = t => { const b = Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0)); return new Response(new Blob([scramble(b)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); };
  [400, 500, 700].forEach(w => fetch(base + 'sft-' + w + '.txt?v=1')
    .then(r => r.ok ? r.text() : Promise.reject(r.status)).then(unpack)
    .then(buf => new FontFace('Thmanyah Serif Text', buf, { weight: String(w), style: 'normal', display: 'swap' }).load())
    .then(f => document.fonts.add(f)).catch(() => {}));
})();
