import { act, renderHook } from '@testing-library/react';
import type { FocusEvent } from 'react';
import { useCarousel } from './useCarousel';

describe('useCarousel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('advances on its own and wraps around', () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(result.current.index).toBe(0);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.index).toBe(1);
  });

  it('goes back from the first slide to the last', () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));

    act(() => {
      result.current.previous();
    });

    expect(result.current.index).toBe(2);
  });

  it('stays still once paused', () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));

    act(() => {
      result.current.togglePlaying();
    });
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(result.current.index).toBe(0);
    expect(result.current.isPlaying).toBe(false);
  });

  it('holds the slide while hovered and resumes after', () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));

    act(() => {
      result.current.holdHandlers.onMouseEnter();
    });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.index).toBe(0);

    act(() => {
      result.current.holdHandlers.onMouseLeave();
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.index).toBe(1);
  });

  it('holds while focus moves inside it and resumes when focus leaves', () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));
    const carousel = document.createElement('div');
    const button = carousel.appendChild(document.createElement('button'));
    const blur = (relatedTarget: Element | null) =>
      ({ currentTarget: carousel, relatedTarget }) as unknown as FocusEvent<HTMLElement>;

    act(() => {
      result.current.holdHandlers.onFocus();
      result.current.holdHandlers.onBlur(blur(button));
    });
    expect(result.current.isMoving).toBe(false);

    act(() => {
      result.current.holdHandlers.onBlur(blur(null));
    });
    expect(result.current.isMoving).toBe(true);
  });

  it('starts moving when play is pressed, even while hovered', () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));
    act(() => {
      result.current.togglePlaying();
      result.current.holdHandlers.onMouseEnter();
    });

    act(() => {
      result.current.togglePlaying();
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.index).toBe(1);
  });

  it('never moves on its own when the visitor prefers reduced motion', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('reduce'),
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList,
    );
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(result.current.index).toBe(0);
    expect(result.current.canPlay).toBe(false);
  });
});
