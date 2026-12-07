import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useLessonPlayback } from '../hooks/useLessonPlayback';

type LessonPlayerProps = { lessonId: string; title: string };

/** The video of a lesson, streamed from the storage with a temporary link. */
export function LessonPlayer({ lessonId, title }: LessonPlayerProps) {
  const { t } = useTranslation('training');
  const { data, isPending, isError, refetch } = useLessonPlayback(lessonId);

  if (isPending) return <Skeleton className="aspect-video w-full rounded-lg" />;
  if (isError) {
    return (
      <ErrorState
        title={t('lesson.videoError.title')}
        message={t('lesson.videoError.message')}
        onRetry={() => void refetch()}
      />
    );
  }
  return (
    // Subtitles are out of scope for now (docs/features/training-courses.md).
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <video
      key={lessonId}
      src={data.url}
      aria-label={title}
      controls
      preload="metadata"
      className="aspect-video w-full rounded-lg bg-inverse"
    />
  );
}
