/* Runs before the page paints so there is no light/dark or colour flash.
   Kept as a separate file because the site's Content-Security-Policy blocks inline scripts. */
(function () {
  try {
    var d = document.documentElement;
    var admin = location.pathname.indexOf('/admin') === 0;
    var saved = localStorage.getItem('gl_theme');
    var dark = saved ? saved === 'dark' : window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
    if (dark && !admin) d.setAttribute('data-theme', 'dark');
    var accent = localStorage.getItem('gl_accent');
    if (accent && /^#[0-9a-fA-F]{6}$/.test(accent)) {
      d.style.setProperty('--accent-base', accent);
      var n = parseInt(accent.slice(1), 16);
      var lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
      d.style.setProperty('--color-on-accent', lum > 0.62 ? '#0b0b0f' : '#ffffff');
    }
    var lang = localStorage.getItem('gl_lang');
    if (lang === 'fr' || lang === 'ar' || lang === 'en') {
      d.setAttribute('lang', lang);
      d.setAttribute('dir', lang === 'ar' && !admin ? 'rtl' : 'ltr');
    }
  } catch (e) { /* storage blocked: defaults apply */ }
})();
