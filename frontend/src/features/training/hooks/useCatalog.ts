import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { completeLesson, fetchCatalog } from '../mock/mock-api';

const CATALOG_KEY = ['training', 'catalog'] as const;

/** The whole catalogue with the user's progress: small enough to load at once. */
export function useCatalog() {
  return useQuery({ queryKey: CATALOG_KEY, queryFn: fetchCatalog });
}

export function useCompleteLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completeLesson,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CATALOG_KEY }),
  });
}
