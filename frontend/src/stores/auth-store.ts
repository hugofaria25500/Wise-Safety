import { create } from 'zustand';
import type { AuthResponse, UserResponse } from '@/api/generated/model';

/**
 * - `unknown`: app just started, we don't know yet if there is a session (refresh pending)
 * - `authenticated`: we have an access token
 * - `anonymous`: no session — show public pages / redirect to login
 */
export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

type AuthState = {
  status: SessionStatus;
  accessToken: string | null;
  user: UserResponse | null;
  setSession: (auth: AuthResponse) => void;
  clearSession: () => void;
};

/**
 * Current session. Lives in memory ONLY — never persisted to localStorage, so an XSS
 * cannot read a stored token (see .claude/rules/security.md). On page load the session
 * is restored with the httpOnly refresh cookie (see refreshSession in http-client.ts).
 */
export const useAuthStore = create<AuthState>()((set) => ({
  status: 'unknown',
  accessToken: null,
  user: null,
  setSession: (auth) => {
    set({ status: 'authenticated', accessToken: auth.accessToken, user: auth.user });
  },
  clearSession: () => {
    set({ status: 'anonymous', accessToken: null, user: null });
  },
}));
