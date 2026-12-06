import { http, HttpResponse } from 'msw';
import type { AdminUserResponse, InviteUserRequest } from '@/api/generated/model';
import { TEST_ADMIN_TOKEN, TEST_TOKEN, db, nextId } from './db';
import { problem } from './problem';

/** Same rules as /api/v1/admin/users: admins only, invitations valid for 72 hours. */

const HOURS_72 = 72 * 60 * 60 * 1000;

function guard(request: Request) {
  const authorization = request.headers.get('Authorization');
  if (authorization === `Bearer ${TEST_ADMIN_TOKEN}`) return undefined;
  if (authorization === `Bearer ${TEST_TOKEN}`) return problem(403, 'auth.forbidden');
  return problem(401, 'auth.unauthorized');
}

function find(id: unknown) {
  return db.state.adminUsers.find((user) => user.id === id);
}

function sendInvitation(user: AdminUserResponse) {
  // The previous link stops working.
  for (const [token, userId] of db.state.invitationTokens) {
    if (userId === user.id) db.state.invitationTokens.delete(token);
  }
  db.state.invitationTokens.set(`invite-${nextId()}`, user.id);
  user.inviteExpiresAt = new Date(Date.now() + HOURS_72).toISOString();
}

export const adminUserHandlers = [
  http.get('*/api/v1/admin/users', ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    const params = new URL(request.url).searchParams;
    const q = (params.get('q') ?? '').toLowerCase();
    const status = params.get('status');
    const page = Number(params.get('page') ?? 0);
    const size = Number(params.get('size') ?? 20);
    const matching = db.state.adminUsers
      .filter((user) => !status || user.status === status)
      .filter(
        (user) =>
          user.displayName.toLowerCase().includes(q) || user.email.toLowerCase().includes(q),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return HttpResponse.json({
      content: matching.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: matching.length,
      totalPages: Math.ceil(matching.length / size),
    });
  }),

  http.post('*/api/v1/admin/users/invitations', async ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    const body = (await request.json()) as InviteUserRequest;
    const email = body.email.trim().toLowerCase();
    if (db.state.adminUsers.some((user) => user.email === email)) {
      return problem(409, 'user.emailAlreadyUsed');
    }
    const user: AdminUserResponse = {
      id: nextId(),
      email,
      displayName: body.displayName,
      role: 'USER',
      status: 'INVITED',
      language: body.language,
      organizationId: body.organizationId ?? null,
      organizationName:
        db.state.organizations.find((organization) => organization.id === body.organizationId)
          ?.name ?? null,
      lastLoginAt: null,
      inviteExpiresAt: null,
      createdAt: new Date().toISOString(),
    };
    sendInvitation(user);
    db.state.adminUsers.push(user);
    return HttpResponse.json(user, { status: 201 });
  }),

  http.post('*/api/v1/admin/users/:id/resend-invitation', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const user = find(params.id);
    if (!user) return problem(404, 'user.notFound');
    if (user.status !== 'INVITED') return problem(422, 'user.notInvited');
    sendInvitation(user);
    return HttpResponse.json(user);
  }),

  http.post('*/api/v1/admin/users/:id/deactivate', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const user = find(params.id);
    if (!user) return problem(404, 'user.notFound');
    user.status = 'DISABLED';
    user.inviteExpiresAt = null;
    return HttpResponse.json(user);
  }),

  http.post('*/api/v1/admin/users/:id/reactivate', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const user = find(params.id);
    if (!user) return problem(404, 'user.notFound');
    user.status = user.lastLoginAt ? 'ACTIVE' : 'INVITED';
    return HttpResponse.json(user);
  }),
];
