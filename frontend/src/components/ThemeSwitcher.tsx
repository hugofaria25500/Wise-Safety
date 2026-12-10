import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { type Theme, useThemeStore } from '@/stores/theme-store';
import { preferenceButtonClass } from './preference-button-class';

const THEMES: { value: Theme; icon: typeof SunIcon }[] = [
  { value: 'light', icon: SunIcon },
  { value: 'dark', icon: MoonIcon },
  { value: 'system', icon: MonitorIcon },
];

/** Light, dark or the system's theme, as three small icon buttons. The choice is remembered. */
export function ThemeSwitcher() {
  const { t } = useTranslation();
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  return (
    <div role="group" aria-label={t('theme.label')} className="flex items-center gap-0.5">
      {THEMES.map(({ value, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          aria-label={t(`theme.${value}`)}
          title={t(`theme.${value}`)}
          onClick={() => {
            setTheme(value);
          }}
          className={preferenceButtonClass(theme === value)}
        >
          <Icon className="size-4" aria-hidden />
        </button>
      ))}
    </div>
  );
}
