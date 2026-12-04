import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => {
    window.removeEventListener('scroll', onChange);
  };
}

/**
 * Whether the page is scrolled past `offset` pixels. False on the server and in the first client
 * render, so prerendered HTML and hydration agree.
 */
export function useIsScrolled(offset = 16): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.scrollY > offset,
    () => false,
  );
}
