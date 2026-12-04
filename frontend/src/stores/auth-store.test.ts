import { DEMO_USER } from '@/test/msw/db';
import { useAuthStore } from './auth-store';

describe('auth store', () => {
  it('starts unknown, then holds and clears the session', () => {
    expect(useAuthStore.getInitialState().status).toBe('unknown'); // before the session is restored

    useAuthStore
      .getState()
      .setSession({ accessToken: 't', tokenType: 'Bearer', expiresIn: 900, user: DEMO_USER });
    expect(useAuthStore.getState()).toMatchObject({ status: 'authenticated', accessToken: 't' });

    useAuthStore.getState().clearSession();
    expect(useAuthStore.getState()).toMatchObject({ status: 'anonymous', user: null });
  });

  it('never stores the token in localStorage', () => {
    useAuthStore
      .getState()
      .setSession({ accessToken: 'secret', tokenType: 'Bearer', expiresIn: 900, user: DEMO_USER });

    const stored = Object.keys(localStorage).map((key) => localStorage.getItem(key));
    expect(stored.join()).not.toContain('secret');
  });
});
