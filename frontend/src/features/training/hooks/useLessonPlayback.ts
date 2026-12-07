import { useGetLessonPlayback } from '@/api/generated/training/training';

const THREE_HOURS_MS = 3 * 60 * 60 * 1000;

/**
 * The temporary link the player streams from. It lasts four hours, so it is reused for three and
 * never refetched when the window regains focus (a new link would restart the video).
 */
export function useLessonPlayback(lessonId: string) {
  return useGetLessonPlayback(lessonId, {
    query: { staleTime: THREE_HOURS_MS, refetchOnWindowFocus: false },
  });
}
