import { http, HttpResponse } from 'msw';
import type { AcceptInvitationRequest, LoginRequest, RegisterRequest } from '@/api/generated/model';
import { DEMO_ADMIN, DEMO_USER, TEST_ADMIN_TOKEN, TEST_TOKEN, db, nextId } from './db';
import { adminUserHandlers } from './admin-user-handlers';
import { catalogHandlers } from './catalog-handlers';
import { organizationHandlers } from './organization-handlers';
import { problem } from './problem';
import { trainingHandlers } from './training-handlers';

/**
 * A fake backend with the same rules and error codes as the real one, so tests exercise
 * real flows (validation conflicts, stale versions, session expiry...).
 */

function authResponse(user = DEMO_USER) {
  const accessToken = user.role === 'ADMIN' ? TEST_ADMIN_TOKEN : TEST_TOKEN;
  return { accessToken, tokenType: 'Bearer', expiresIn: 900, user };
}

function isAuthenticated(request: Request): boolean {
  const authorization = request.headers.get('Authorization');
  return authorization === `Bearer ${TEST_TOKEN}` || authorization === `Bearer ${TEST_ADMIN_TOKEN}`;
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

  http.post('*/api/v1/auth/invitations/accept', async ({ request }) => {
    const body = (await request.json()) as AcceptInvitationRequest;
    const userId = db.state.invitationTokens.get(body.token);
    const invited = db.state.adminUsers.find((user) => user.id === userId);
    const expired = invited?.inviteExpiresAt && new Date(invited.inviteExpiresAt) < new Date();
    if (invited?.status !== 'INVITED' || expired) {
      return problem(410, 'auth.tokenInvalidOrExpired');
    }
    db.state.invitationTokens.delete(body.token);
    invited.status = 'ACTIVE';
    invited.inviteExpiresAt = null;
    invited.lastLoginAt = new Date().toISOString();
    const user = {
      id: invited.id,
      email: invited.email,
      displayName: invited.displayName,
      role: 'USER' as const,
      createdAt: invited.createdAt,
    };
    db.state.users.push({ ...user, password: body.password });
    db.state.hasRefreshCookie = true;
    return HttpResponse.json(authResponse(user));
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
    if (request.headers.get('Authorization') === `Bearer ${TEST_ADMIN_TOKEN}`) {
      return HttpResponse.json(DEMO_ADMIN);
    }
    if (!isAuthenticated(request)) return problem(401, 'auth.unauthorized');
    return HttpResponse.json(DEMO_USER);
  }),

  ...organizationHandlers,
  ...adminUserHandlers,
  ...catalogHandlers,
  ...trainingHandlers,
];
