/**
 * adminData.js — display helpers for the admin area (formatting, badges, SKU).
 * No data lives here any more: everything comes from the services in src/services.
 */
import { formatPrice } from '../utils/currency';
export { LOW_STOCK_THRESHOLD } from '../services/statsService';
export { ORDER_STATUS_LIST } from '../services/orderService';
import { LOW_STOCK_THRESHOLD } from '../services/statsService';

export const formatMoney = formatPrice; // DZD

export const formatDate = (iso) =>
  new Date(/T/.test(iso) ? iso : `${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

export function getStockStatus(stock) {
  if (stock <= 0) return { label: 'Out of stock', tone: 'danger' };
  if (stock <= LOW_STOCK_THRESHOLD) return { label: 'Low stock', tone: 'warning' };
  return { label: 'In stock', tone: 'success' };
}

export const makeSku = (product, index) => {
  const brand = (product.brand || 'GEN').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
  const cat = (product.category || 'xx').replace(/[^a-z]/g, '').slice(0, 3).toUpperCase();
  return `GL-${cat}-${brand}-${String(index + 1).padStart(3, '0')}`;
};

const UPDATED = ['2026-09-30', '2026-09-28', '2026-09-27', '2026-09-24', '2026-09-22', '2026-09-19'];
export const lastUpdatedFor = (index) => UPDATED[index % UPDATED.length];

export const ORDER_TONE = {
  Processing: 'info', Shipped: 'warning', Completed: 'success', Cancelled: 'danger',
};
export const PAYMENT_TONE = { Paid: 'success', Pending: 'warning', Refunded: 'neutral' };
