import { z } from 'zod';
import type {
  CategoryResponseIcon,
  CategoryResponseStatus,
  CreateCategoryRequest,
  CreateLessonRequest,
  CreateModuleRequest,
} from '@/api/generated/model';

export const CATEGORY_ICONS = [
  'FIRE',
  'EVENTS',
  'FIRST_AID',
  'BUILDINGS',
] as const satisfies readonly CategoryResponseIcon[];

export const CATEGORY_STATUSES = [
  'DRAFT',
  'PUBLISHED',
] as const satisfies readonly CategoryResponseStatus[];

// Limits match the backend (title varchar(160), description varchar(2000)).
// Messages are error codes translated in the "errors" namespace.
export const categoryFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: 'category.title.required' })
    .max(160, { error: 'category.title.tooLong' }),
  description: z.string().trim().max(2000, { error: 'category.description.tooLong' }),
  icon: z.enum(CATEGORY_ICONS, { error: 'category.icon.required' }),
  status: z.enum(CATEGORY_STATUSES, { error: 'category.status.required' }),
  moduleIds: z.array(z.string()),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export function toCategoryRequest(values: CategoryFormValues): CreateCategoryRequest {
  return { ...values };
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
