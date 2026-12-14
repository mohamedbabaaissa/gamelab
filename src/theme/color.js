export const DEFAULT_ACCENT = '#5b3df5';
export const isHex = (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);

function channels(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
const lin = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
export function luminance(hex) {
  const [r, g, b] = channels(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
/** WCAG contrast ratio between two hex colours. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
/** Text colour that stays readable on top of the accent. */
export const onAccent = (hex) => (contrast(hex, '#ffffff') >= contrast(hex, '#0b0b0f') ? '#ffffff' : '#0b0b0f');

/** Apply an accent colour to the whole page right now (and remember it for the next visit, to avoid a flash). */
export function applyAccent(hex) {
  const root = document.documentElement;
  root.style.setProperty('--accent-base', hex);
  root.style.setProperty('--color-on-accent', onAccent(hex));
  try { localStorage.setItem('gl_accent', hex); } catch { /* ignore */ }
}
