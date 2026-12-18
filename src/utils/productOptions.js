export function parseOptionList(value = '') {
  const chunks = String(value).split(/[\n,]+/).map((part) => part.trim()).filter(Boolean);
  const values = chunks.length === 1 ? chunks[0].split(/\s+/) : chunks;
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

const COLORS = { balck: '#000000', black: '#000000', white: '#ffffff', red: '#ef4444', pink: '#ec4899', blue: '#3b82f6', green: '#22a06b', yellow: '#facc15', purple: '#a855f7', orange: '#f97316', gray: '#9ca3af', grey: '#9ca3af', silver: '#c0c0c0' };

export function colorValue(name = '') {
  const value = name.trim().toLowerCase();
  if (/^#[\da-f]{3}(?:[\da-f]{3})?(?:[\da-f]{2})?$/i.test(value)) return value;
  return COLORS[value] || value;
}

export function colorLabel(name = '') {
  return name.toLowerCase() === 'balck' ? 'Black' : name;
}
