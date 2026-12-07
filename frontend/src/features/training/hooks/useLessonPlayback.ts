import { useGetLessonPlayback } from '@/api/generated/training/training';

const MARGIN_MS = 10 * 60 * 1000;

/**
 * The temporary link the player streams from. It is reused until shortly before it expires (the
 * server sets the lifetime) and never refetched when the window regains focus: a new link would
 * restart the video.
 */
export function useLessonPlayback(lessonId: string) {
  return useGetLessonPlayback(lessonId, {
    query: {
      staleTime: (query) =>
        query.state.data
          ? Math.max(0, Date.parse(query.state.data.expiresAt) - Date.now() - MARGIN_MS)
          : 0,
      refetchOnWindowFocus: false,
    },
  });
}
