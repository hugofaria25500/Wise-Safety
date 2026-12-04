import { isDarkTheme, useThemeStore } from './theme-store';

describe('theme store', () => {
  it.each([
    ['light', false, false],
    ['light', true, false],
    ['dark', false, true],
    ['system', true, true],
    ['system', false, false],
  ] as const)('theme %s with system dark=%s → dark=%s', (theme, systemDark, expected) => {
    expect(isDarkTheme(theme, systemDark)).toBe(expected);
  });

  it('remembers the choice', () => {
    useThemeStore.getState().setTheme('dark');

    expect(useThemeStore.getState().theme).toBe('dark');
    expect(localStorage.getItem('theme')).toContain('"dark"');
  });
});
