import { useEffect } from 'react';
import { isDarkTheme, useThemeStore } from '@/stores/theme-store';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Puts the `dark` class on <html> according to the chosen theme, following OS changes live. */
export function useApplyTheme(): void {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const apply = () => {
      document.documentElement.classList.toggle('dark', isDarkTheme(theme, media.matches));
    };
    apply();
    media.addEventListener('change', apply);
    return () => {
      media.removeEventListener('change', apply);
    };
  }, [theme]);
}
