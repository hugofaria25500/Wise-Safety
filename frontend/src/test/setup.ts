import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import i18n from '@/i18n';
import { useAuthStore } from '@/stores/auth-store';
import { db } from './msw/db';
import { server } from './msw/server';

// ---- Browser APIs that jsdom doesn't implement (used by Radix UI / theme) ----
window.matchMedia = (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }) as unknown as MediaQueryList;
window.ResizeObserver = class {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
};
Element.prototype.scrollIntoView = () => undefined;
Element.prototype.hasPointerCapture = () => false;
Element.prototype.releasePointerCapture = () => undefined;

// ---- Fake API + clean state for every test ----
beforeAll(async () => {
  server.listen({ onUnhandledFrame: 'error' }); // fail on requests the fake API doesn't know
  await i18n.changeLanguage('en'); // tests read English text
});

// Every test starts logged out, as after a failed session restore. Use signIn() to log in.
beforeEach(() => {
  useAuthStore.setState({ status: 'anonymous', accessToken: null, user: null });
});

afterEach(async () => {
  cleanup();
  await i18n.changeLanguage('en'); // public pages switch the language to their URL's
  server.resetHandlers();
  server.events.removeAllListeners();
  db.reset();
  localStorage.clear();
});

afterAll(() => {
  server.close();
});
