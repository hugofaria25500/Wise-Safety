import { useEffect } from 'react';
import { useThemeStore } from '@/stores/theme-store';

/** Keeps the page light, whatever the visitor's theme choice or operating system prefers, while it is shown. */
export function useForceLightTheme(): void {
  const setLightForced = useThemeStore((state) => state.setLightForced);

  useEffect(() => {
    setLightForced(true);
    return () => {
      setLightForced(false);
    };
  }, [setLightForced]);
}
