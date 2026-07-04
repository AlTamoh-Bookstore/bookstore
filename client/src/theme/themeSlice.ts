import { createSlice } from '@reduxjs/toolkit';

const THEME_STORAGE_KEY = 'maktabat-tumouh:theme';

function loadInitialDarkMode(): boolean {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored) return stored === 'dark';
  } catch {
    // ignore
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

const themeSlice = createSlice({
  name: 'theme',
  initialState: { darkMode: loadInitialDarkMode() },
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
    },
  },
});

export const { toggleDarkMode } = themeSlice.actions;
export default themeSlice.reducer;

export function persistThemeToStorage(darkMode: boolean) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
  } catch {
    // non-fatal
  }
}
