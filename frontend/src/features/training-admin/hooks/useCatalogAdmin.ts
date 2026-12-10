import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useRemoveVideo as useRemoveVideoRequest } from '@/api/generated/lesson-videos-admin/lesson-videos-admin';
import {
  getListCoursesQueryKey,
  useCreateCourse as useCreateCourseRequest,
  useDeleteCourse as useDeleteCourseRequest,
  useGetCourse,
  useListCourses,
  useUpdateCourse as useUpdateCourseRequest,
} from '@/api/generated/training-courses-admin/training-courses-admin';
import {
  useCreateLesson as useCreateLessonRequest,
  useCreateModule as useCreateModuleRequest,
  useDeleteLesson as useDeleteLessonRequest,
  useDeleteModule as useDeleteModuleRequest,
  useReorderLessons as useReorderLessonsRequest,
  useReorderModules as useReorderModulesRequest,
  useUpdateLesson as useUpdateLessonRequest,
  useUpdateModule as useUpdateModuleRequest,
} from '@/api/generated/training-modules-and-lessons-admin/training-modules-and-lessons-admin';

/** The admin catalogue is small, so the list loads one page of the largest allowed size. */
export function useCourses() {
  return useListCourses({ size: 100, sort: ['title,asc'] });
}

/** One course with its modules and their lessons, in order. */
export function useCourse(courseId: string) {
  return useGetCourse(courseId);
}

/**
 * Refetches what a change can affect: the open course and the course list (its counts). Their keys
 * share the path prefix of the list, not the full key.
 */
export function useInvalidateCatalog() {
  const queryClient = useQueryClient();
  const prefix = getListCoursesQueryKey()[0];
  return () =>
    queryClient.invalidateQueries({
      predicate: ({ queryKey }) =>
        typeof queryKey[0] === 'string' && queryKey[0].startsWith(prefix),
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

export function useCreateCourse() {
  return useCreateCourseRequest({ mutation: { onSuccess: useDone('created') } });
}

export function useUpdateCourse() {
  return useUpdateCourseRequest({ mutation: { onSuccess: useDone('updated') } });
}

/** Publishing is an update of the status; the message says which way it went. */
export function useSetCourseStatus() {
  const { t } = useTranslation('trainingAdmin');
  const invalidate = useInvalidateCatalog();
  return useUpdateCourseRequest({
    mutation: {
      onSuccess: async (course) => {
        toast.success(t(course.status === 'PUBLISHED' ? 'toast.published' : 'toast.unpublished'));
        await invalidate();
      },
    },
  });
}

export function useDeleteCourse() {
  const { t } = useTranslation('trainingAdmin');
  const queryClient = useQueryClient();
  return useDeleteCourseRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t('toast.deleted'));
        // Only the list: the deleted course would answer 404, and its page is being left.
        await queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() });
      },
    },
  });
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

/**
 * Reordering is quiet: the list simply shows the new order. It stays pending until the course is
 * loaded again, because a new order changes the versions the next move must send.
 */
export function useReorderModules() {
  const invalidate = useInvalidateCatalog();
  return useReorderModulesRequest({ mutation: { onSuccess: invalidate } });
}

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
