import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAppSelector } from '@/app/hooks';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const darkMode = useAppSelector((state) => state.theme.darkMode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return children;
}
