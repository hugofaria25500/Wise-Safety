import type { ProjectResponse, UserResponse } from '@/api/generated/model';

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
  projects: ProjectResponse[];
  /** Whether the browser has a valid refresh cookie (controls /auth/refresh). */
  hasRefreshCookie: boolean;
};

const state: State = { users: [], projects: [], hasRefreshCookie: false };

let sequence = 0;
export function nextId(): string {
  sequence += 1;
  return `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`;
}

export function buildProject(overrides: Partial<ProjectResponse> = {}): ProjectResponse {
  const now = new Date(Date.UTC(2026, 0, 1, 10, 0, sequence)).toISOString();
  return {
    id: nextId(),
    name: `Project ${String(sequence)}`,
    description: null,
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
    version: 0,
    ...overrides,
  };
}

export const db = {
  get state() {
    return state;
  },
  reset() {
    sequence = 100;
    state.users = [{ ...DEMO_USER, password: DEMO_PASSWORD }];
    state.projects = [];
    state.hasRefreshCookie = false;
  },
  addProjects(...projects: Partial<ProjectResponse>[]): ProjectResponse[] {
    const created = projects.map((overrides) => buildProject(overrides));
    state.projects.push(...created);
    return created;
  },
};

db.reset();
