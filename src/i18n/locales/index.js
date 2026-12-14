/* Every file in this folder exports { en: {...}, fr: {...}, ar: {...} } (flat "namespace.key": "text").
   They are merged here, so each page can own its own file and nothing clashes. */
const modules = import.meta.glob('./*.js', { eager: true });
const out = { en: {}, fr: {}, ar: {} };
for (const [path, mod] of Object.entries(modules)) {
  if (path === './index.js') continue;
  const d = mod.default || {};
  for (const lang of Object.keys(out)) Object.assign(out[lang], d[lang] || {});
}
export default out;
