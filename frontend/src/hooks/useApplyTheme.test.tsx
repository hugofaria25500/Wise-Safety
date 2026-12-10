import { renderHook } from '@testing-library/react';
import { useThemeStore } from '@/stores/theme-store';
import { useApplyTheme } from './useApplyTheme';
import { useForceLightTheme } from './useForceLightTheme';

describe('useApplyTheme', () => {
  afterEach(() => {
    useThemeStore.setState({ theme: 'system', isLightForced: false });
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  it('turns the page dark when the visitor chose dark', () => {
    useThemeStore.setState({ theme: 'dark' });

    renderHook(() => {
      useApplyTheme();
    });

    expect(document.documentElement).toHaveClass('dark');
  });

  it('keeps an always-light page light, even for a visitor who chose dark, and restores the choice after', () => {
    useThemeStore.setState({ theme: 'dark' });
    renderHook(() => {
      useApplyTheme();
    });

    const light = renderHook(() => {
      useForceLightTheme();
    });
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');

    light.unmount();
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('');
  });
});
