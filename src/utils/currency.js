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

/** 5400 → "5,400 DZD" (non-breaking space so the amount never wraps from its currency). */
export function formatPrice(amount) {
  const n = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return `${Math.round(n).toLocaleString('en-US')}\u00A0${CURRENCY_CODE}`;
}
