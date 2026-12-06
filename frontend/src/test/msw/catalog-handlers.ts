import { http, HttpResponse } from 'msw';
import type {
  CategoryResponse,
  CreateCategoryRequest,
  CreateLessonRequest,
  CreateModuleRequest,
  LessonOrderRequest,
  LessonResponse,
  UpdateCategoryRequest,
  UpdateLessonRequest,
  UpdateModuleRequest,
} from '@/api/generated/model';
import { type CatalogModule, TEST_ADMIN_TOKEN, TEST_TOKEN, db, nextId } from './db';
import { problem } from './problem';

/** Same rules as the admin catalogue API: admins only, optimistic locking, module in use. */

function guard(request: Request) {
  const authorization = request.headers.get('Authorization');
  if (authorization === `Bearer ${TEST_ADMIN_TOKEN}`) return undefined;
  if (authorization === `Bearer ${TEST_TOKEN}`) return problem(403, 'auth.forbidden');
  return problem(401, 'auth.unauthorized');
}

const catalog = () => db.state.catalog;

function lessonsOf(moduleId: string) {
  return catalog()
    .lessons.filter((lesson) => lesson.moduleId === moduleId)
    .sort((a, b) => a.position - b.position);
}

function moduleResponse(module: CatalogModule) {
  return {
    ...module,
    lessons: lessonsOf(module.id),
    categoryIds: catalog()
      .categories.filter((category) => category.moduleIds.includes(module.id))
      .map((category) => category.id),
  };
}

function page(items: unknown[], params: URLSearchParams) {
  const number = Number(params.get('page') ?? 0);
  const size = Number(params.get('size') ?? 20);
  return HttpResponse.json({
    content: items.slice(number * size, (number + 1) * size),
    page: number,
    size,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
  });
}

/** The backend's rules for a category's module list: no repeats, every module must exist. */
function moduleIdsError(moduleIds: string[]) {
  if (new Set(moduleIds).size !== moduleIds.length)
    return problem(422, 'category.duplicateModules');
  if (moduleIds.some((id) => !catalog().modules.some((module) => module.id === id))) {
    return problem(422, 'category.unknownModule');
  }
  return undefined;
}

function touch(entity: { updatedAt: string; version: number }) {
  entity.updatedAt = new Date().toISOString();
  entity.version += 1;
}

const byTitle = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title);

export const catalogHandlers = [
  // ---- categories ----
  http.get('*/api/v1/admin/categories', ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    return page([...catalog().categories].sort(byTitle), new URL(request.url).searchParams);
  }),

  http.post('*/api/v1/admin/categories', async ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    const body = (await request.json()) as CreateCategoryRequest;
    const invalid = moduleIdsError(body.moduleIds);
    if (invalid) return invalid;
    const now = new Date().toISOString();
    const category: CategoryResponse = {
      id: nextId(),
      ...body,
      createdAt: now,
      updatedAt: now,
      version: 0,
    };
    catalog().categories.push(category);
    return HttpResponse.json(category, { status: 201 });
  }),

  http.put('*/api/v1/admin/categories/:id', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const category = catalog().categories.find((other) => other.id === params.id);
    if (!category) return problem(404, 'category.notFound');
    const body = (await request.json()) as UpdateCategoryRequest;
    if (body.version !== category.version) return problem(409, 'resource.stale');
    const invalid = moduleIdsError(body.moduleIds);
    if (invalid) return invalid;
    const { version: _version, ...changes } = body;
    Object.assign(category, changes);
    touch(category);
    return HttpResponse.json(category);
  }),

  http.delete('*/api/v1/admin/categories/:id', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const category = catalog().categories.find((other) => other.id === params.id);
    if (!category) return problem(404, 'category.notFound');
    catalog().categories = catalog().categories.filter((other) => other !== category);
    return new HttpResponse(null, { status: 204 });
  }),

  // ---- modules ----
  http.get('*/api/v1/admin/modules/:id', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const module = catalog().modules.find((other) => other.id === params.id);
    if (!module) return problem(404, 'module.notFound');
    return HttpResponse.json(moduleResponse(module));
  }),

  http.get('*/api/v1/admin/modules', ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    const modules = [...catalog().modules].sort(byTitle).map(moduleResponse);
    return page(modules, new URL(request.url).searchParams);
  }),

  http.post('*/api/v1/admin/modules', async ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    const body = (await request.json()) as CreateModuleRequest;
    const now = new Date().toISOString();
    const module: CatalogModule = {
      id: nextId(),
      ...body,
      createdAt: now,
      updatedAt: now,
      version: 0,
    };
    catalog().modules.push(module);
    return HttpResponse.json(moduleResponse(module), { status: 201 });
  }),

  http.put('*/api/v1/admin/modules/:id', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const module = catalog().modules.find((other) => other.id === params.id);
    if (!module) return problem(404, 'module.notFound');
    const body = (await request.json()) as UpdateModuleRequest;
    if (body.version !== module.version) return problem(409, 'resource.stale');
    Object.assign(module, { title: body.title, description: body.description });
    touch(module);
    return HttpResponse.json(moduleResponse(module));
  }),

  http.delete('*/api/v1/admin/modules/:id', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const module = catalog().modules.find((other) => other.id === params.id);
    if (!module) return problem(404, 'module.notFound');
    if (catalog().categories.some((category) => category.moduleIds.includes(module.id))) {
      return problem(422, 'module.inUse');
    }
    catalog().modules = catalog().modules.filter((other) => other !== module);
    catalog().lessons = catalog().lessons.filter((lesson) => lesson.moduleId !== module.id);
    return new HttpResponse(null, { status: 204 });
  }),

  // ---- lessons ----
  http.post('*/api/v1/admin/modules/:moduleId/lessons', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const moduleId = String(params.moduleId);
    if (!catalog().modules.some((module) => module.id === moduleId)) {
      return problem(404, 'module.notFound');
    }
    const body = (await request.json()) as CreateLessonRequest;
    const now = new Date().toISOString();
    const lesson: LessonResponse = {
      id: nextId(),
      moduleId,
      position: lessonsOf(moduleId).length,
      ...body,
      durationSeconds: null,
      createdAt: now,
      updatedAt: now,
      version: 0,
    };
    catalog().lessons.push(lesson);
    return HttpResponse.json(lesson, { status: 201 });
  }),

  http.put('*/api/v1/admin/modules/:moduleId/lesson-order', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const module = catalog().modules.find((other) => other.id === params.moduleId);
    if (!module) return problem(404, 'module.notFound');
    const body = (await request.json()) as LessonOrderRequest;
    if (body.version !== module.version) return problem(409, 'resource.stale');
    const current = lessonsOf(module.id);
    const sameLessons =
      body.lessonIds.length === current.length &&
      current.every((lesson) => body.lessonIds.includes(lesson.id));
    if (!sameLessons) return problem(422, 'module.invalidLessonOrder');
    body.lessonIds.forEach((id, index) => {
      const lesson = current.find((other) => other.id === id);
      if (lesson) lesson.position = index;
    });
    touch(module);
    return HttpResponse.json(lessonsOf(module.id));
  }),

  http.put('*/api/v1/admin/lessons/:id', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const lesson = catalog().lessons.find((other) => other.id === params.id);
    if (!lesson) return problem(404, 'lesson.notFound');
    const body = (await request.json()) as UpdateLessonRequest;
    if (body.version !== lesson.version) return problem(409, 'resource.stale');
    Object.assign(lesson, { title: body.title, description: body.description });
    touch(lesson);
    return HttpResponse.json(lesson);
  }),

  http.delete('*/api/v1/admin/lessons/:id', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const lesson = catalog().lessons.find((other) => other.id === params.id);
    if (!lesson) return problem(404, 'lesson.notFound');
    catalog().lessons = catalog().lessons.filter((other) => other !== lesson);
    lessonsOf(lesson.moduleId).forEach((other, index) => {
      other.position = index;
    });
    return new HttpResponse(null, { status: 204 });
  }),
];

const STAMP = '2026-03-01T10:00:00Z';

/** Test data builders: add to the fake API and return what was added. */
export function addCatalogModule(overrides: Partial<CatalogModule> = {}) {
  const module: CatalogModule = {
    id: nextId(),
    title: `Module ${String(catalog().modules.length + 1)}`,
    description: '',
    createdAt: STAMP,
    updatedAt: STAMP,
    version: 0,
    ...overrides,
  };
  catalog().modules.push(module);
  return module;
}

export function addCatalogLesson(moduleId: string, overrides: Partial<LessonResponse> = {}) {
  const lesson: LessonResponse = {
    id: nextId(),
    moduleId,
    position: lessonsOf(moduleId).length,
    title: `Lesson ${String(catalog().lessons.length + 1)}`,
    description: '',
    durationSeconds: null,
    createdAt: STAMP,
    updatedAt: STAMP,
    version: 0,
    ...overrides,
  };
  catalog().lessons.push(lesson);
  return lesson;
}

export function addCatalogCategory(overrides: Partial<CategoryResponse> = {}) {
  const category: CategoryResponse = {
    id: nextId(),
    title: `Category ${String(catalog().categories.length + 1)}`,
    description: '',
    icon: 'FIRE',
    status: 'DRAFT',
    moduleIds: [],
    createdAt: STAMP,
    updatedAt: STAMP,
    version: 0,
    ...overrides,
  };
  catalog().categories.push(category);
  return category;
}
