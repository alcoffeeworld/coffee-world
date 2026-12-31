// Packs a Thmanyah Serif Text weight for assets/letters/ (the font file itself never goes in the repo).
// Thmanyah's licence lets a website carry the font only as a packed, obfuscated part of it:
// the unchanged official .woff2 is compressed, then scrambled, and only assets/js/letters.js puts it back, in memory.
// Usage: node scripts/pack-letters.mjs <thmanyahseriftext-Regular.woff2> 400
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
export function scramble(data) {
  const out = new Uint8Array(data.length); let k = 0x5a17;
  for (let i = 0; i < data.length; i++) { k = (k * 75 + 74) % 65537; out[i] = data[i] ^ (k & 255); }
  return out;
}
const [font, weight] = process.argv.slice(2);
if (font && weight) writeFileSync(new URL(`../assets/letters/sft-${weight}.txt`, import.meta.url), Buffer.from(scramble(deflateSync(readFileSync(font), { level: 9 }))).toString('base64'));
