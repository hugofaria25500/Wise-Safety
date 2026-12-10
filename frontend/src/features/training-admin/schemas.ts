import { z } from 'zod';
import type {
  CourseResponseIcon,
  CreateCourseRequest,
  CreateLessonRequest,
  CreateModuleRequest,
} from '@/api/generated/model';

export const COURSE_ICONS = [
  'FIRE',
  'EVENTS',
  'FIRST_AID',
  'BUILDINGS',
] as const satisfies readonly CourseResponseIcon[];

// Limits match the backend (title varchar(160), description varchar(2000)).
// Messages are error codes translated in the "errors" namespace.
export const courseFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: 'course.title.required' })
    .max(160, { error: 'course.title.tooLong' }),
  description: z.string().trim().max(2000, { error: 'course.description.tooLong' }),
  icon: z.enum(COURSE_ICONS, { error: 'course.icon.required' }),
});

export type CourseFormValues = z.infer<typeof courseFormSchema>;

/** A new course is always a draft: it is published from its page, once it has content. */
export function toCreateCourseRequest(values: CourseFormValues): CreateCourseRequest {
  return { ...values, status: 'DRAFT' };
}

export const moduleFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: 'module.title.required' })
    .max(160, { error: 'module.title.tooLong' }),
  description: z.string().trim().max(2000, { error: 'module.description.tooLong' }),
});

export type ModuleFormValues = z.infer<typeof moduleFormSchema>;

export function toModuleRequest(values: ModuleFormValues): CreateModuleRequest {
  return { ...values };
}

export const lessonFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: 'lesson.title.required' })
    .max(160, { error: 'lesson.title.tooLong' }),
  description: z.string().trim().max(2000, { error: 'lesson.description.tooLong' }),
});

export type LessonFormValues = z.infer<typeof lessonFormSchema>;

export function toLessonRequest(values: LessonFormValues): CreateLessonRequest {
  return { ...values };
}
