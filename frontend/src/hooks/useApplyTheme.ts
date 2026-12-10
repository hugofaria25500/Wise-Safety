import { useEffect } from 'react';
import { isDarkTheme, useThemeStore } from '@/stores/theme-store';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Puts the `dark` class on <html> according to the chosen theme, following OS changes live. Pages
 * that are always light (the public site) win over the choice, and also make the browser draw its
 * own controls and scrollbars light.
 */
export function useApplyTheme(): void {
  const theme = useThemeStore((state) => state.theme);
  const isLightForced = useThemeStore((state) => state.isLightForced);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia(DARK_QUERY);
    const apply = () => {
      root.classList.toggle('dark', !isLightForced && isDarkTheme(theme, media.matches));
      root.style.colorScheme = isLightForced ? 'light' : '';
    };
    apply();
    media.addEventListener('change', apply);
    return () => {
      media.removeEventListener('change', apply);
    };
  }, [theme, isLightForced]);
}
