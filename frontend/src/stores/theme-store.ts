import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';

type ThemeState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  /** True while a page that is always light (the public site) is shown. Not saved. */
  isLightForced: boolean;
  setLightForced: (isLightForced: boolean) => void;
};

/** The user's theme choice. Persisted (it is a preference, not sensitive data). */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => {
        set({ theme });
      },
      isLightForced: false,
      setLightForced: (isLightForced) => {
        set({ isLightForced });
      },
    }),
    // Only the choice is a preference; the forced state belongs to the page being shown.
    { name: 'theme', partialize: ({ theme }) => ({ theme }) },
  ),
);

/** Whether the UI should be dark for a theme choice and the OS preference. */
export function isDarkTheme(theme: Theme, systemPrefersDark: boolean): boolean {
  return theme === 'dark' || (theme === 'system' && systemPrefersDark);
}
