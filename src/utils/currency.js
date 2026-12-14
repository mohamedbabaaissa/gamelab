/**
 * currency.js — Algerian dinar (DZD) helpers
 *
 * All prices in src/data/*.js are stored in DZD (whole dinars).
 * Use formatPrice() everywhere a price is shown so the format stays consistent.
 */
export const CURRENCY_CODE = 'DZD';

/** Store policy numbers (DZD) — shared by Cart, Checkout, Home, Product page and Info. */
export const FREE_SHIPPING_THRESHOLD = 7000;
export const STANDARD_SHIPPING = 800;
export const EXPRESS_SHIPPING = 1500;

let currencyLang = 'en';
/** Called by the language provider so every price follows the visitor's language. */
export function setCurrencyLang(lang) { currencyLang = lang; }

/** 5400 → "5,400 DZD" (en) · "5 400 DZD" (fr) · "5,400 د.ج" (ar). Non-breaking space keeps amount and currency together. */
export function formatPrice(amount, lang = currencyLang) {
  const n = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const rounded = Math.round(n);
  if (lang === 'ar') return `${rounded.toLocaleString('en-US')}\u00A0د.ج`;
  if (lang === 'fr') return `${rounded.toLocaleString('fr-FR').replace(/\u202F/g, '\u00A0')}\u00A0${CURRENCY_CODE}`;
  return `${rounded.toLocaleString('en-US')}\u00A0${CURRENCY_CODE}`;
}
