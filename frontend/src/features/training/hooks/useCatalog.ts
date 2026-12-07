import { useQueryClient } from '@tanstack/react-query';
import {
  getGetTrainingCatalogQueryKey,
  useCompleteLesson as useCompleteLessonRequest,
  useGetTrainingCatalog,
} from '@/api/generated/training/training';

/** The published training with the user's progress: small enough to load at once. */
export function useCatalog() {
  return useGetTrainingCatalog();
}

export function useCompleteLesson() {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useCompleteLessonRequest({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTrainingCatalogQueryKey() }),
    },
  });
  return {
    mutate: (lessonId: string) => {
      mutate({ lessonId });
    },
    isPending,
  };
}
