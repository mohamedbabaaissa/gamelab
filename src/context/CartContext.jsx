/**
 * CartContext — global cart state
 *
 * Persists to localStorage. No backend required.
 * When a backend is added, replace localStorage reads/writes
 * with API calls inside the same handlers — UI is untouched.
 */
import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext(null);

// v2: prices are now stored in DZD, so carts saved with the old USD prices are ignored
const STORAGE_KEY = 'gamelab_cart_v2';

/* ── Helpers ────────────────────────────────── */
function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(i => i && i.id && Number.isFinite(i.price) && Number.isFinite(i.qty) && i.qty > 0);
  } catch { return []; }
}

function saveCart(items) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {}
}

const variantKey = (item) => JSON.stringify([item.id, item.selectedOptions?.color || '', item.selectedOptions?.length || '']);

/* ── Reducer ────────────────────────────────── */
function cartReducer(state, action) {
  switch (action.type) {

    case 'ADD': {
      const key = variantKey(action.product);
      const exists = state.find(i => variantKey(i) === key);
      if (exists) {
        return state.map(i =>
          variantKey(i) === key
            ? { ...i, qty: Math.min(i.qty + (action.qty ?? 1), 10) }
            : i
        );
      }
      return [...state, { ...action.product, qty: action.qty ?? 1 }];
    }

    case 'REMOVE':
      return state.filter(i => variantKey(i) !== action.id);

    case 'SET_QTY':
      if (action.qty < 1) return state.filter(i => variantKey(i) !== action.id);
      return state.map(i =>
        variantKey(i) === action.id ? { ...i, qty: Math.min(action.qty, 10) } : i
      );

    case 'CLEAR':
      return [];

    default:
      return state;
  }
}

/* ── Provider ───────────────────────────────── */
export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [], loadCart);

  /* Sync to localStorage whenever cart changes */
  useEffect(() => { saveCart(items); }, [items]);

  const addToCart    = (product, qty = 1) => dispatch({ type: 'ADD', product, qty });
  const removeItem   = (item)              => dispatch({ type: 'REMOVE', id: typeof item === 'string' ? item : variantKey(item) });
  const setQty       = (item, qty)         => dispatch({ type: 'SET_QTY', id: typeof item === 'string' ? item : variantKey(item), qty });
  const clearCart    = ()                => dispatch({ type: 'CLEAR' });

  const totalItems   = items.reduce((s, i) => s + i.qty, 0);
  const subtotal     = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{
      items, addToCart, removeItem, setQty, clearCart,
      totalItems, subtotal,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
