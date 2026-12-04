import { http, HttpResponse } from 'msw';
import type {
  CreateOrganizationRequest,
  OrganizationResponse,
  UpdateOrganizationRequest,
} from '@/api/generated/model';
import { TEST_ADMIN_TOKEN, TEST_TOKEN, db, nextId } from './db';
import { problem } from './problem';

/** Same rules as /api/v1/admin/organizations: admins only, unique names, optimistic locking. */

function guard(request: Request) {
  const authorization = request.headers.get('Authorization');
  if (authorization === `Bearer ${TEST_ADMIN_TOKEN}`) return undefined;
  if (authorization === `Bearer ${TEST_TOKEN}`) return problem(403, 'auth.forbidden');
  return problem(401, 'auth.unauthorized');
}

function nameTaken(name: string, exceptId?: string) {
  return db.state.organizations.some(
    (organization) =>
      organization.name.toLowerCase() === name.toLowerCase() && organization.id !== exceptId,
  );
}

function find(id: unknown) {
  return db.state.organizations.find((organization) => organization.id === id);
}

export const organizationHandlers = [
  http.get('*/api/v1/admin/organizations', ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    const params = new URL(request.url).searchParams;
    const q = (params.get('q') ?? '').toLowerCase();
    const type = params.get('type');
    const page = Number(params.get('page') ?? 0);
    const size = Number(params.get('size') ?? 20);
    const matching = db.state.organizations
      .filter((organization) => organization.name.toLowerCase().includes(q))
      .filter((organization) => !type || organization.type === type)
      .sort((a, b) => a.name.localeCompare(b.name));
    return HttpResponse.json({
      content: matching.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: matching.length,
      totalPages: Math.ceil(matching.length / size),
    });
  }),

  http.post('*/api/v1/admin/organizations', async ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    const body = (await request.json()) as CreateOrganizationRequest;
    if (nameTaken(body.name)) return problem(409, 'organization.nameAlreadyExists');
    const now = new Date().toISOString();
    const organization: OrganizationResponse = {
      id: nextId(),
      ...body,
      createdAt: now,
      updatedAt: now,
      version: 0,
    };
    db.state.organizations.push(organization);
    return HttpResponse.json(organization, { status: 201 });
  }),

  http.put('*/api/v1/admin/organizations/:id', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const organization = find(params.id);
    if (!organization) return problem(404, 'organization.notFound');
    const body = (await request.json()) as UpdateOrganizationRequest;
    if (body.version !== organization.version) return problem(409, 'resource.stale');
    if (nameTaken(body.name, organization.id)) {
      return problem(409, 'organization.nameAlreadyExists');
    }
    Object.assign(organization, {
      name: body.name,
      type: body.type,
      updatedAt: new Date().toISOString(),
      version: organization.version + 1,
    });
    return HttpResponse.json(organization);
  }),

  http.delete('*/api/v1/admin/organizations/:id', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const organization = find(params.id);
    if (!organization) return problem(404, 'organization.notFound');
    if (db.state.organizationsWithUsers.has(organization.id)) {
      return problem(422, 'organization.hasUsers');
    }
    db.state.organizations = db.state.organizations.filter((other) => other !== organization);
    return new HttpResponse(null, { status: 204 });
  }),
];

/** Test data builder: adds an organization to the fake API and returns it. */
export function addOrganization(overrides: Partial<OrganizationResponse> = {}) {
  const organization: OrganizationResponse = {
    id: nextId(),
    name: `Organization ${String(db.state.organizations.length + 1)}`,
    type: 'COMPANY',
    createdAt: '2026-03-01T10:00:00Z',
    updatedAt: '2026-03-01T10:00:00Z',
    version: 0,
    ...overrides,
  };
  db.state.organizations.push(organization);
  return organization;
}
