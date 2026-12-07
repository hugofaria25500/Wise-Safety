import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getGetTrainingCatalogQueryKey,
  useCompleteLesson as useCompleteLessonRequest,
  useGetTrainingCatalog,
} from '@/api/generated/training/training';
import { useErrorMessage } from '@/hooks/useErrorMessage';

/** The published training with the user's progress: small enough to load at once. */
export function useCatalog() {
  return useGetTrainingCatalog();
}

export function useCompleteLesson() {
  const queryClient = useQueryClient();
  const errorMessage = useErrorMessage();
  const { mutate, isPending } = useCompleteLessonRequest({
    mutation: {
      onError: (error) => {
        toast.error(errorMessage(error));
      },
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
