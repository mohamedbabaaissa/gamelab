import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import dictionaries from './locales';
import { setCurrencyLang } from '../utils/currency';

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'fr', label: 'Français', short: 'FR', dir: 'ltr' },
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
];
const CODES = LANGUAGES.map((l) => l.code);
const LOCALES = { en: 'en-US', fr: 'fr-FR', ar: 'ar-DZ-u-nu-latn' };

const I18nContext = createContext(null);

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* ignore */ } };

function initialLang() {
  const saved = read('gl_lang');
  if (CODES.includes(saved)) return saved;
  const nav = (typeof navigator !== 'undefined' && (navigator.language || '')).slice(0, 2).toLowerCase();
  return CODES.includes(nav) ? nav : 'en';
}

/** Replace {name} placeholders. */
const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k]))) : text);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);
  // The admin panel stays English / left-to-right whatever the visitor chose.
  const inAdmin = useLocation().pathname.startsWith('/admin');
  const active = inAdmin ? 'en' : lang;
  const dir = LANGUAGES.find((l) => l.code === active).dir;
  setCurrencyLang(active); // synchronous on purpose: children format prices while rendering

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', active);
    root.setAttribute('dir', dir);
  }, [active, dir]);

  const setLang = useCallback((code) => {
    if (!CODES.includes(code)) return;
    write('gl_lang', code);
    setLangState(code);
  }, []);

  const t = useCallback((key, vars) => {
    let k = key;
    if (vars && typeof vars.count === 'number') {
      const rule = new Intl.PluralRules(LOCALES[active]).select(vars.count); // zero | one | two | few | many | other
      const dict = dictionaries[active] || {};
      if (dict[`${key}_${rule}`] !== undefined) k = `${key}_${rule}`;
      else if (dict[`${key}_other`] !== undefined) k = `${key}_other`;
      else if (dictionaries.en[`${key}_${rule}`] !== undefined) k = `${key}_${rule}`;
      else if (dictionaries.en[`${key}_other`] !== undefined) k = `${key}_other`;
    }
    const text = dictionaries[active]?.[k] ?? dictionaries.en[k];
    if (text === undefined) {
      if (import.meta.env.DEV) console.warn(`[i18n] missing key: ${k}`);
      return k;
    }
    return fill(text, vars);
  }, [active]);

  /** Translate a message that came from the API (they are written in English). Unknown messages are returned as they are. */
  const tServer = useCallback((message) => {
    if (!message) return message;
    const stock = /^Insufficient stock for (.+)\.$/.exec(message);
    if (stock) return fill(dictionaries[active]?.['server.insufficient_stock'] ?? message, { name: stock[1] });
    const text = dictionaries[active]?.[`server.${message}`];
    return text ?? message;
  }, [active]);

  /** Category name: translated for the seeded categories, the stored name for any the admin adds. */
  const tCat = useCallback((slug, fallback) => dictionaries[active]?.[`cat.${slug}`] ?? fallback ?? slug, [active]);

  const value = useMemo(() => {
    const locale = LOCALES[active];
    return {
      lang: active, preferred: lang, dir, isRtl: dir === 'rtl', setLang, t, tServer, tCat,
      formatNumber: (n) => Number(n || 0).toLocaleString(locale),
      formatDate: (d, opts = { year: 'numeric', month: 'short', day: 'numeric' }) => {
        const date = d instanceof Date ? d : new Date(d);
        return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(locale, opts);
      },
    };
  }, [active, lang, dir, setLang, t, tServer, tCat]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
