import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  getListCategoriesQueryKey,
  useCreateCategory as useCreateCategoryRequest,
  useDeleteCategory as useDeleteCategoryRequest,
  useListCategories,
  useUpdateCategory as useUpdateCategoryRequest,
} from '@/api/generated/training-categories-admin/training-categories-admin';
import { useRemoveVideo as useRemoveVideoRequest } from '@/api/generated/lesson-videos-admin/lesson-videos-admin';
import {
  getListModulesQueryKey,
  useCreateLesson as useCreateLessonRequest,
  useCreateModule as useCreateModuleRequest,
  useDeleteLesson as useDeleteLessonRequest,
  useDeleteModule as useDeleteModuleRequest,
  useListModules,
  useReorderLessons as useReorderLessonsRequest,
  useUpdateLesson as useUpdateLessonRequest,
  useUpdateModule as useUpdateModuleRequest,
} from '@/api/generated/training-modules-and-lessons-admin/training-modules-and-lessons-admin';

// The admin catalogue is small, so the lists load one page of the largest allowed size.
const ALL = { size: 100 } as const;

export function useCategories() {
  return useListCategories({ ...ALL, sort: ['title,asc'] });
}

export function useModules() {
  return useListModules({ ...ALL, sort: ['title,asc'] });
}

/**
 * Refetches what a change can affect. Categories show their modules, and modules show their
 * categories and lessons, so any change reloads all of them.
 */
export function useInvalidateCatalog() {
  const queryClient = useQueryClient();
  // The list keys and the detail keys of a module share the path prefix, not the full key.
  const prefixes = [getListCategoriesQueryKey()[0], getListModulesQueryKey()[0]];
  return () =>
    queryClient.invalidateQueries({
      predicate: ({ queryKey }) =>
        typeof queryKey[0] === 'string' &&
        prefixes.some((prefix) => (queryKey[0] as string).startsWith(prefix)),
    });
}

type ToastKey = 'created' | 'updated' | 'deleted';

function useDone(key: ToastKey) {
  const { t } = useTranslation('trainingAdmin');
  const invalidate = useInvalidateCatalog();
  return async () => {
    toast.success(t(`toast.${key}`));
    await invalidate();
  };
}

export function useCreateCategory() {
  return useCreateCategoryRequest({ mutation: { onSuccess: useDone('created') } });
}

export function useUpdateCategory() {
  return useUpdateCategoryRequest({ mutation: { onSuccess: useDone('updated') } });
}

export function useDeleteCategory() {
  return useDeleteCategoryRequest({ mutation: { onSuccess: useDone('deleted') } });
}

export function useCreateModule() {
  return useCreateModuleRequest({ mutation: { onSuccess: useDone('created') } });
}

export function useUpdateModule() {
  return useUpdateModuleRequest({ mutation: { onSuccess: useDone('updated') } });
}

export function useDeleteModule() {
  return useDeleteModuleRequest({ mutation: { onSuccess: useDone('deleted') } });
}

export function useCreateLesson() {
  return useCreateLessonRequest({ mutation: { onSuccess: useDone('created') } });
}

export function useUpdateLesson() {
  return useUpdateLessonRequest({ mutation: { onSuccess: useDone('updated') } });
}

export function useDeleteLesson() {
  return useDeleteLessonRequest({ mutation: { onSuccess: useDone('deleted') } });
}

/** Reordering is quiet: the list simply shows the new order. */
export function useReorderLessons() {
  const invalidate = useInvalidateCatalog();
  return useReorderLessonsRequest({ mutation: { onSuccess: invalidate } });
}

export function useRemoveVideo() {
  const { t } = useTranslation('trainingAdmin');
  const invalidate = useInvalidateCatalog();
  return useRemoveVideoRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t('video.removed'));
        await invalidate();
      },
    },
  });
}
