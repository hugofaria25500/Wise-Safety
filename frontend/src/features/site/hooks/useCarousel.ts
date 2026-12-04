import { useCallback, useEffect, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

type CarouselOptions = {
  /** Time each slide stays before the next one, when playing. */
  intervalMs: number;
};

/**
 * State of a carousel that advances on its own. It never moves while the visitor hovers or
 * focuses it, after they press pause, or when they prefer reduced motion (WCAG 2.2.2).
 */
export function useCarousel(count: number, { intervalMs }: CarouselOptions) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isPlaying = !isPaused && !prefersReducedMotion;
  const isMoving = isPlaying && !isHeld;

  const goTo = useCallback(
    (target: number) => {
      setIndex(((target % count) + count) % count);
    },
    [count],
  );
  const next = useCallback(() => {
    setIndex((current) => (current + 1) % count);
  }, [count]);
  const previous = useCallback(() => {
    setIndex((current) => (current - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (!isMoving) return undefined;
    const timer = window.setInterval(next, intervalMs);
    return () => {
      window.clearInterval(timer);
    };
  }, [isMoving, next, intervalMs]);

  return {
    index,
    goTo,
    next,
    previous,
    /** Whether it advances on its own (pause button state). */
    isPlaying,
    /** Whether it is advancing right now: screen readers hear the changes only when it isn't. */
    isMoving,
    canPlay: !prefersReducedMotion,
    togglePlaying: () => {
      setIsPaused((paused) => !paused);
    },
    /** Spread on the carousel: hovering or focusing it holds the current slide. */
    holdHandlers: {
      onMouseEnter: () => {
        setIsHeld(true);
      },
      onMouseLeave: () => {
        setIsHeld(false);
      },
      onFocus: () => {
        setIsHeld(true);
      },
      onBlur: () => {
        setIsHeld(false);
      },
    },
  };
}
