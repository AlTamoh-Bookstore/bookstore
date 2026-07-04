import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface CartLine {
  bookId: number;
  qty: number;
}

interface CartState {
  items: CartLine[];
}

const CART_STORAGE_KEY = 'maktabat-tumouh:cart';

function loadInitialState(): CartState {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return { items: [] };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.items)) return parsed;
  } catch {
    // ignore corrupt/blocked storage, start empty
  }
  return { items: [] };
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadInitialState(),
  reducers: {
    addToCart(state, action: PayloadAction<{ bookId: number; qty: number }>) {
      const existing = state.items.find((i) => i.bookId === action.payload.bookId);
      if (existing) existing.qty += action.payload.qty;
      else state.items.push({ bookId: action.payload.bookId, qty: action.payload.qty });
    },
    incrementQty(state, action: PayloadAction<number>) {
      const item = state.items.find((i) => i.bookId === action.payload);
      if (item) item.qty += 1;
    },
    decrementQty(state, action: PayloadAction<number>) {
      const item = state.items.find((i) => i.bookId === action.payload);
      if (item) item.qty = Math.max(1, item.qty - 1);
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((i) => i.bookId !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addToCart, incrementQty, decrementQty, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

export function persistCartToStorage(state: CartState) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable (private mode / quota) — non-fatal, cart just won't persist
  }
}
