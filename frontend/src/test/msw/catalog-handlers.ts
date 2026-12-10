import { http, HttpResponse } from 'msw';
import type {
  CompleteVideoUploadRequest,
  CourseSummary,
  CreateCourseRequest,
  CreateLessonRequest,
  CreateModuleRequest,
  LessonOrderRequest,
  LessonResponse,
  ModuleOrderRequest,
  StartVideoUploadRequest,
  UpdateCourseRequest,
  UpdateLessonRequest,
  UpdateModuleRequest,
} from '@/api/generated/model';
import {
  type CatalogCourse,
  type CatalogModule,
  TEST_ADMIN_TOKEN,
  TEST_TOKEN,
  db,
  nextId,
} from './db';
import { problem } from './problem';

/**
 * Same rules as the admin catalogue API: admins only, optimistic locking, and orders that must
 * list every module (or lesson) exactly once.
 */

function guard(request: Request) {
  const authorization = request.headers.get('Authorization');
  if (authorization === `Bearer ${TEST_ADMIN_TOKEN}`) return undefined;
  if (authorization === `Bearer ${TEST_TOKEN}`) return problem(403, 'auth.forbidden');
  return problem(401, 'auth.unauthorized');
}

const catalog = () => db.state.catalog;
const MAX_VIDEO_BYTES = 2 * 1024 ** 3;

const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;
const byTitle = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title);

function lessonsOf(moduleId: string) {
  return catalog()
    .lessons.filter((lesson) => lesson.moduleId === moduleId)
    .sort(byPosition);
}

function modulesOf(courseId: string) {
  return catalog()
    .modules.filter((module) => module.courseId === courseId)
    .sort(byPosition);
}

function moduleResponse(module: CatalogModule) {
  return { ...module, lessons: lessonsOf(module.id) };
}

function courseResponse(course: CatalogCourse) {
  return { ...course, modules: modulesOf(course.id).map(moduleResponse) };
}

function courseSummary({ version: _version, ...course }: CatalogCourse): CourseSummary {
  const lessons = modulesOf(course.id).flatMap((module) => lessonsOf(module.id));
  return {
    ...course,
    moduleCount: modulesOf(course.id).length,
    lessonCount: lessons.length,
    lessonsWithoutVideo: lessons.filter((lesson) => lesson.videoSizeBytes == null).length,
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

function touch(entity: { updatedAt: string; version: number }) {
  entity.updatedAt = new Date().toISOString();
  entity.version += 1;
}

/** Gives each item its index as position; like the backend, only a moved item changes version. */
function renumber(items: { position: number; updatedAt: string; version: number }[]) {
  items.forEach((item, index) => {
    if (item.position === index) return;
    item.position = index;
    touch(item);
  });
}

/** The rule of both order endpoints: every item exactly once, and nothing else. */
function listsEachOnce(ids: string[], items: { id: string }[]) {
  return (
    ids.length === items.length &&
    new Set(ids).size === ids.length &&
    items.every((item) => ids.includes(item.id))
  );
}

function inOrder<T extends { id: string }>(ids: string[], items: T[]): T[] {
  return ids.flatMap((id) => items.find((item) => item.id === id) ?? []);
}

function deleteModules(modules: CatalogModule[]) {
  const ids = new Set(modules.map((module) => module.id));
  catalog().modules = catalog().modules.filter((module) => !ids.has(module.id));
  catalog().lessons = catalog().lessons.filter((lesson) => !ids.has(lesson.moduleId));
}

const findCourse = (id: unknown) => catalog().courses.find((course) => course.id === id);
const findModule = (id: unknown) => catalog().modules.find((module) => module.id === id);

export const catalogHandlers = [
  // ---- courses ----
  http.get('*/api/v1/admin/courses', ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    const params = new URL(request.url).searchParams;
    const status = params.get('status');
    const courses = catalog()
      .courses.filter((course) => !status || course.status === status)
      .sort(byTitle)
      .map(courseSummary);
    return page(courses, params);
  }),

  http.post('*/api/v1/admin/courses', async ({ request }) => {
    const denied = guard(request);
    if (denied) return denied;
    const body = (await request.json()) as CreateCourseRequest;
    const now = new Date().toISOString();
    const course: CatalogCourse = {
      id: nextId(),
      ...body,
      createdAt: now,
      updatedAt: now,
      version: 0,
    };
    catalog().courses.push(course);
    return HttpResponse.json(courseResponse(course), { status: 201 });
  }),

  http.get('*/api/v1/admin/courses/:id', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const course = findCourse(params.id);
    if (!course) return problem(404, 'course.notFound');
    return HttpResponse.json(courseResponse(course));
  }),

  http.put('*/api/v1/admin/courses/:id', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const course = findCourse(params.id);
    if (!course) return problem(404, 'course.notFound');
    const body = (await request.json()) as UpdateCourseRequest;
    if (body.version !== course.version) return problem(409, 'resource.stale');
    const { version: _version, ...changes } = body;
    Object.assign(course, changes);
    touch(course);
    return HttpResponse.json(courseResponse(course));
  }),

  http.delete('*/api/v1/admin/courses/:id', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const course = findCourse(params.id);
    if (!course) return problem(404, 'course.notFound');
    deleteModules(modulesOf(course.id));
    catalog().courses = catalog().courses.filter((other) => other !== course);
    return new HttpResponse(null, { status: 204 });
  }),

  // ---- modules ----
  http.post('*/api/v1/admin/courses/:courseId/modules', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const course = findCourse(params.courseId);
    if (!course) return problem(404, 'course.notFound');
    const body = (await request.json()) as CreateModuleRequest;
    const now = new Date().toISOString();
    const module: CatalogModule = {
      id: nextId(),
      courseId: course.id,
      position: modulesOf(course.id).length,
      ...body,
      createdAt: now,
      updatedAt: now,
      version: 0,
    };
    catalog().modules.push(module);
    return HttpResponse.json(moduleResponse(module), { status: 201 });
  }),

  http.put('*/api/v1/admin/courses/:courseId/module-order', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const course = findCourse(params.courseId);
    if (!course) return problem(404, 'course.notFound');
    const body = (await request.json()) as ModuleOrderRequest;
    if (body.version !== course.version) return problem(409, 'resource.stale');
    const current = modulesOf(course.id);
    if (!listsEachOnce(body.moduleIds, current)) return problem(422, 'course.invalidModuleOrder');
    renumber(inOrder(body.moduleIds, current));
    touch(course);
    return HttpResponse.json(modulesOf(course.id).map(moduleResponse));
  }),

  http.put('*/api/v1/admin/modules/:id', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const module = findModule(params.id);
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
    const module = findModule(params.id);
    if (!module) return problem(404, 'module.notFound');
    deleteModules([module]);
    renumber(modulesOf(module.courseId));
    return new HttpResponse(null, { status: 204 });
  }),

  // ---- lesson videos ----
  http.post('*/api/v1/admin/lessons/:id/video-upload', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    if (!catalog().lessons.some((lesson) => lesson.id === params.id)) {
      return problem(404, 'lesson.notFound');
    }
    const body = (await request.json()) as StartVideoUploadRequest;
    if (body.contentType !== 'video/mp4') return problem(422, 'lesson.video.notMp4');
    if (body.sizeBytes > MAX_VIDEO_BYTES) return problem(422, 'lesson.video.tooLarge');
    const key = `lessons/${String(params.id)}/${nextId()}.mp4`;
    return HttpResponse.json({
      uploadUrl: `https://storage.test/videos/${key}`,
      key,
      expiresAt: new Date(Date.now() + 7_200_000).toISOString(),
    });
  }),

  // The fake storage that the presigned URL points to. It allows cross-origin uploads, like the
  // real one is configured to.
  http.options(
    'https://storage.test/videos/*',
    () =>
      new HttpResponse(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'PUT',
          'Access-Control-Allow-Headers': '*',
        },
      }),
  ),

  http.put('https://storage.test/videos/*', ({ request }) => {
    const size = Number(request.headers.get('content-length') ?? 0);
    catalog().uploads.set(new URL(request.url).pathname.replace('/videos/', ''), size);
    return new HttpResponse(null, {
      status: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  }),

  http.post('*/api/v1/admin/lessons/:id/video-upload/complete', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const lesson = catalog().lessons.find((other) => other.id === params.id);
    if (!lesson) return problem(404, 'lesson.notFound');
    const body = (await request.json()) as CompleteVideoUploadRequest;
    if (!catalog().uploads.has(body.key)) return problem(422, 'lesson.video.notUploaded');
    Object.assign(lesson, {
      durationSeconds: body.durationSeconds,
      videoSizeBytes: catalog().uploads.get(body.key),
    });
    touch(lesson);
    return HttpResponse.json(lesson);
  }),

  http.delete('*/api/v1/admin/lessons/:id/video', ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const lesson = catalog().lessons.find((other) => other.id === params.id);
    if (!lesson) return problem(404, 'lesson.notFound');
    Object.assign(lesson, { durationSeconds: null, videoSizeBytes: null });
    touch(lesson);
    return HttpResponse.json(lesson);
  }),

  // ---- lessons ----
  http.post('*/api/v1/admin/modules/:moduleId/lessons', async ({ request, params }) => {
    const denied = guard(request);
    if (denied) return denied;
    const module = findModule(params.moduleId);
    if (!module) return problem(404, 'module.notFound');
    const body = (await request.json()) as CreateLessonRequest;
    const now = new Date().toISOString();
    const lesson: LessonResponse = {
      id: nextId(),
      moduleId: module.id,
      position: lessonsOf(module.id).length,
      ...body,
      durationSeconds: null,
      videoSizeBytes: null,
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
    const module = findModule(params.moduleId);
    if (!module) return problem(404, 'module.notFound');
    const body = (await request.json()) as LessonOrderRequest;
    if (body.version !== module.version) return problem(409, 'resource.stale');
    const current = lessonsOf(module.id);
    if (!listsEachOnce(body.lessonIds, current)) return problem(422, 'module.invalidLessonOrder');
    renumber(inOrder(body.lessonIds, current));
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
    renumber(lessonsOf(lesson.moduleId));
    return new HttpResponse(null, { status: 204 });
  }),
];

const STAMP = '2026-03-01T10:00:00Z';

/** Test data builders: add to the fake API and return what was added. */
export function addCatalogCourse(overrides: Partial<CatalogCourse> = {}) {
  const course: CatalogCourse = {
    id: nextId(),
    title: `Course ${String(catalog().courses.length + 1)}`,
    description: '',
    icon: 'FIRE',
    status: 'DRAFT',
    createdAt: STAMP,
    updatedAt: STAMP,
    version: 0,
    ...overrides,
  };
  catalog().courses.push(course);
  return course;
}

export function addCatalogModule(courseId: string, overrides: Partial<CatalogModule> = {}) {
  const module: CatalogModule = {
    id: nextId(),
    courseId,
    position: modulesOf(courseId).length,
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
    videoSizeBytes: null,
    createdAt: STAMP,
    updatedAt: STAMP,
    version: 0,
    ...overrides,
  };
  catalog().lessons.push(lesson);
  return lesson;
}
