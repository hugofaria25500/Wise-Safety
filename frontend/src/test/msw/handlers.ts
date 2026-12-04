import { http, HttpResponse } from 'msw';
import type { LoginRequest, RegisterRequest } from '@/api/generated/model';
import { DEMO_USER, TEST_TOKEN, db, nextId } from './db';

/**
 * A fake backend with the same rules and error codes as the real one, so tests exercise
 * real flows (validation conflicts, stale versions, session expiry...).
 */

function problem(status: number, code: string, extra: Record<string, unknown> = {}) {
  return HttpResponse.json(
    { status, code, title: code, detail: code, correlationId: 'test-correlation', ...extra },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}

function authResponse(user = DEMO_USER) {
  return { accessToken: TEST_TOKEN, tokenType: 'Bearer', expiresIn: 900, user };
}

function isAuthenticated(request: Request): boolean {
  return request.headers.get('Authorization') === `Bearer ${TEST_TOKEN}`;
}

export const handlers = [
  // ---- auth ----
  http.post('*/api/v1/auth/login', async ({ request }) => {
    const body = (await request.json()) as LoginRequest;
    const user = db.state.users.find(
      (candidate) => candidate.email === body.email && candidate.password === body.password,
    );
    if (!user) return problem(401, 'auth.invalidCredentials');
    db.state.hasRefreshCookie = true;
    return HttpResponse.json(authResponse(user));
  }),

  http.post('*/api/v1/auth/register', async ({ request }) => {
    const body = (await request.json()) as RegisterRequest;
    if (db.state.users.some((user) => user.email === body.email.toLowerCase())) {
      return problem(409, 'user.emailAlreadyUsed');
    }
    const user = {
      id: nextId(),
      email: body.email.toLowerCase(),
      displayName: body.displayName,
      role: 'USER' as const,
      createdAt: new Date().toISOString(),
    };
    db.state.users.push({ ...user, password: body.password });
    db.state.hasRefreshCookie = true;
    return HttpResponse.json(authResponse(user), { status: 201 });
  }),

  http.post('*/api/v1/auth/refresh', () => {
    if (!db.state.hasRefreshCookie) return problem(401, 'auth.invalidRefreshToken');
    return HttpResponse.json(authResponse());
  }),

  http.post('*/api/v1/auth/logout', () => {
    db.state.hasRefreshCookie = false;
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('*/api/v1/users/me', ({ request }) => {
    if (!isAuthenticated(request)) return problem(401, 'auth.unauthorized');
    return HttpResponse.json(DEMO_USER);
  }),
];
