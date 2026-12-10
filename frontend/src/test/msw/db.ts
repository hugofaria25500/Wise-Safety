import type {
  AdminUserResponse,
  CourseResponse,
  LessonResponse,
  ModuleResponse,
  OrganizationResponse,
  TraineeCatalogResponse,
  UserResponse,
} from '@/api/generated/model';

type Catalog = TraineeCatalogResponse;

/** A course as stored: its modules are worked out when it is returned. */
export type CatalogCourse = Omit<CourseResponse, 'modules'>;

/** A module as stored: its lessons are worked out when it is returned. */
export type CatalogModule = Omit<ModuleResponse, 'lessons'>;

/** In-memory data behind the fake API. Reset before every test. */

export const DEMO_USER: UserResponse = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'demo@example.com',
  displayName: 'Demo User',
  role: 'USER',
  createdAt: '2026-01-01T10:00:00Z',
};
export const DEMO_ADMIN: UserResponse = {
  id: '00000000-0000-4000-8000-000000000002',
  email: 'admin@example.com',
  displayName: 'Demo Admin',
  role: 'ADMIN',
  createdAt: '2026-01-01T10:00:00Z',
};
export const DEMO_PASSWORD = 'Password123!';
export const TEST_TOKEN = 'test-access-token';
export const TEST_ADMIN_TOKEN = 'test-admin-access-token';

type State = {
  users: (UserResponse & { password: string })[];
  /** Whether the browser has a valid refresh cookie (controls /auth/refresh). */
  hasRefreshCookie: boolean;
  organizations: OrganizationResponse[];
  catalog: {
    courses: CatalogCourse[];
    modules: CatalogModule[];
    lessons: LessonResponse[];
    /** Upload keys whose file reached the fake storage. */
    uploads: Map<string, number>; // key → size in bytes
  };
  /** What a trainee sees, and which lessons the signed-in user finished. */
  training: { catalog: Catalog; completed: Set<string> };
  /** Ids of organizations that still have users (delete is refused). */
  organizationsWithUsers: Set<string>;
  /** Accounts as the admin list shows them. */
  adminUsers: AdminUserResponse[];
  /** Invitation links: token → id of the invited account. */
  invitationTokens: Map<string, string>;
};

function emptyTraining(): State['training'] {
  return {
    catalog: { courses: [], modules: [], lessons: [], completedLessonIds: [] },
    completed: new Set(),
  };
}

const state: State = {
  users: [],
  hasRefreshCookie: false,
  organizations: [],
  catalog: { courses: [], modules: [], lessons: [], uploads: new Map() },
  training: emptyTraining(),
  organizationsWithUsers: new Set(),
  adminUsers: [],
  invitationTokens: new Map(),
};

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
    state.users = [
      { ...DEMO_USER, password: DEMO_PASSWORD },
      { ...DEMO_ADMIN, password: DEMO_PASSWORD },
    ];
    state.hasRefreshCookie = false;
    state.organizations = [];
    state.catalog = { courses: [], modules: [], lessons: [], uploads: new Map() };
    state.training = emptyTraining();
    state.organizationsWithUsers = new Set();
    state.adminUsers = [];
    state.invitationTokens = new Map();
  },
};

db.reset();

/** A builder for the accounts of the admin list, so tests state only what matters to them. */
export function adminUser(overrides: Partial<AdminUserResponse> = {}): AdminUserResponse {
  const id = overrides.id ?? nextId();
  return {
    id,
    email: `person-${id.slice(-4)}@example.com`,
    displayName: 'Some Person',
    role: 'USER',
    status: 'ACTIVE',
    language: 'pt-PT',
    organizationId: null,
    organizationName: null,
    lastLoginAt: null,
    inviteExpiresAt: null,
    createdAt: '2026-12-01T10:00:00Z',
    ...overrides,
  };
}
