import type { UserResponse } from '@/api/generated/model';

/** In-memory data behind the fake API. Reset before every test. */

export const DEMO_USER: UserResponse = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'demo@example.com',
  displayName: 'Demo User',
  role: 'USER',
  createdAt: '2026-01-01T10:00:00Z',
};
export const DEMO_PASSWORD = 'Password123!';
export const TEST_TOKEN = 'test-access-token';

type State = {
  users: (UserResponse & { password: string })[];
  /** Whether the browser has a valid refresh cookie (controls /auth/refresh). */
  hasRefreshCookie: boolean;
};

const state: State = { users: [], hasRefreshCookie: false };

let sequence = 0;
export function nextId(): string {
  sequence += 1;
  return `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`;
}

export const db = {
  get state() {
    return state;
  },
  reset() {
    sequence = 100;
    state.users = [{ ...DEMO_USER, password: DEMO_PASSWORD }];
    state.hasRefreshCookie = false;
  },
};

db.reset();
