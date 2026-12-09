import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const COUNT_PATTERN = /^(\D*)(\d+)(\D*)$/;

/** Splits a figure such as "+300" or "20+" into its text around the number, or null if it has none. */
export function parseCount(text: string) {
  const match = COUNT_PATTERN.exec(text);
  if (!match) return null;
  return { prefix: match[1] ?? '', target: Number(match[2]), suffix: match[3] ?? '' };
}

/**
 * Counts from 0 to `target` the first time the element scrolls into view. Without motion (reduced
 * motion, or no IntersectionObserver) the final number is shown at once.
 */
export function useCountUp<T extends HTMLElement>(target: number, durationMs = 3500) {
  const ref = useRef<T>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const canAnimate = !prefersReducedMotion && typeof IntersectionObserver !== 'undefined';
  const [value, setValue] = useState(canAnimate ? 0 : target);

  useEffect(() => {
    const element = ref.current;
    if (!canAnimate || !element) {
      setValue(target);
      return;
    }
    // Start from 0 again if the page was prerendered with the final number.
    setValue(0);
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / durationMs, 1);
        setValue(Math.round(target * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [canAnimate, target, durationMs]);

  return { ref, value };
}
