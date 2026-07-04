import { configureStore } from '@reduxjs/toolkit';
import { registerAuthFailureHandler } from '@/lib/axiosClient';
import authReducer, { loggedOut } from '@/features/auth/authSlice';
import cartReducer, { persistCartToStorage } from '@/features/cart/cartSlice';
import themeReducer, { persistThemeToStorage } from '@/theme/themeSlice';
import { authApi } from '@/features/auth/authApi';
import { booksApi } from '@/features/books/booksApi';
import { ordersApi } from '@/features/checkout/ordersApi';
import { paymentsApi } from '@/features/checkout/paymentsApi';
import { hostApi } from '@/features/host/hostApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    theme: themeReducer,
    [authApi.reducerPath]: authApi.reducer,
    [booksApi.reducerPath]: booksApi.reducer,
    [ordersApi.reducerPath]: ordersApi.reducer,
    [paymentsApi.reducerPath]: paymentsApi.reducer,
    [hostApi.reducerPath]: hostApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      booksApi.middleware,
      ordersApi.middleware,
      paymentsApi.middleware,
      hostApi.middleware,
    ),
});

registerAuthFailureHandler(() => store.dispatch(loggedOut()));

let previousCartState = store.getState().cart;
let previousTheme = store.getState().theme.darkMode;
store.subscribe(() => {
  const state = store.getState();
  if (state.cart !== previousCartState) {
    previousCartState = state.cart;
    persistCartToStorage(state.cart);
  }
  if (state.theme.darkMode !== previousTheme) {
    previousTheme = state.theme.darkMode;
    persistThemeToStorage(state.theme.darkMode);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
