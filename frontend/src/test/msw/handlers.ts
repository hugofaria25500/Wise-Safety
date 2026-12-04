import { http, HttpResponse } from 'msw';
import type {
  CreateProjectRequest,
  LoginRequest,
  ProjectResponse,
  RegisterRequest,
  UpdateProjectRequest,
} from '@/api/generated/model';
import { DEMO_USER, TEST_TOKEN, buildProject, db, nextId } from './db';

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

function findProject(id: string | readonly string[] | undefined): ProjectResponse | undefined {
  return db.state.projects.find((project) => project.id === id);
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

  // ---- projects ----
  http.get('*/api/v1/projects', ({ request }) => {
    if (!isAuthenticated(request)) return problem(401, 'auth.unauthorized');
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') ?? '').toLowerCase();
    const status = url.searchParams.get('status');
    const page = Number(url.searchParams.get('page') ?? 0);
    const size = Number(url.searchParams.get('size') ?? 20);

    const matching = db.state.projects
      .filter((project) => project.name.toLowerCase().includes(q))
      .filter((project) => !status || project.status === status)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return HttpResponse.json({
      content: matching.slice(page * size, page * size + size),
      page,
      size,
      totalElements: matching.length,
      totalPages: Math.ceil(matching.length / size),
    });
  }),

  http.post('*/api/v1/projects', async ({ request }) => {
    if (!isAuthenticated(request)) return problem(401, 'auth.unauthorized');
    const body = (await request.json()) as CreateProjectRequest;
    if (db.state.projects.some((p) => p.name.toLowerCase() === body.name.toLowerCase())) {
      return problem(409, 'project.nameAlreadyExists');
    }
    const project = buildProject({ name: body.name, description: body.description ?? null });
    db.state.projects.push(project);
    return HttpResponse.json(project, { status: 201 });
  }),

  http.put('*/api/v1/projects/:id', async ({ request, params }) => {
    if (!isAuthenticated(request)) return problem(401, 'auth.unauthorized');
    const project = findProject(params.id);
    if (!project) return problem(404, 'project.notFound');
    const body = (await request.json()) as UpdateProjectRequest;
    if (body.version !== project.version) return problem(409, 'resource.stale');
    if (project.status === 'ARCHIVED') return problem(422, 'project.archived');
    Object.assign(project, {
      name: body.name,
      description: body.description ?? null,
      version: project.version + 1,
    });
    return HttpResponse.json(project);
  }),

  http.post('*/api/v1/projects/:id/archive', ({ request, params }) => {
    if (!isAuthenticated(request)) return problem(401, 'auth.unauthorized');
    const project = findProject(params.id);
    if (!project) return problem(404, 'project.notFound');
    project.status = 'ARCHIVED';
    return HttpResponse.json(project);
  }),

  http.delete('*/api/v1/projects/:id', ({ request, params }) => {
    if (!isAuthenticated(request)) return problem(401, 'auth.unauthorized');
    const index = db.state.projects.findIndex((project) => project.id === params.id);
    if (index === -1) return problem(404, 'project.notFound');
    db.state.projects.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
