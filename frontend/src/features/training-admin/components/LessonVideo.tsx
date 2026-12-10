import { useState } from 'react';
import { FilmIcon, UploadIcon, XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LessonResponse } from '@/api/generated/model';
import { Button, buttonVariants } from '@/components/ui/button';
import { formatDuration, formatFileSize } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog';
import { useLessonVideo } from '../hooks/useLessonVideo';
import { hasVideo } from '../lib/course-content';
import { VIDEO_TYPE } from '../lib/video-upload';

type LessonVideoProps = { lesson: LessonResponse };

/** The video of a lesson: what it has now, and upload, replace and remove. */
export function LessonVideo({ lesson }: LessonVideoProps) {
  const { t, i18n } = useTranslation('trainingAdmin');
  const { upload, remove, percent } = useLessonVideo(lesson);
  const [isConfirmingRemoval, setIsConfirmingRemoval] = useState(false);
  const isAttached = hasVideo(lesson);

  if (upload.isPending) {
    return (
      <div className="flex items-center gap-3 text-sm" role="status">
        <progress
          aria-label={t('video.uploading', { name: lesson.title })}
          value={percent}
          max={100}
          className="h-2 w-40 appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
        />
        <span className="text-muted-foreground tabular-nums">{percent}%</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <FilmIcon className="size-4" aria-hidden />
        {isAttached
          ? t('video.summary', {
              duration: formatDuration(lesson.durationSeconds ?? 0),
              size: formatFileSize(lesson.videoSizeBytes ?? 0, i18n.language),
            })
          : t('video.none')}
      </span>
      <label
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'cursor-pointer focus-within:ring-2 focus-within:ring-ring',
        )}
      >
        <UploadIcon aria-hidden />
        {isAttached ? t('video.replace') : t('video.upload')}
        <input
          type="file"
          accept={VIDEO_TYPE}
          className="sr-only"
          aria-label={t(isAttached ? 'video.replaceFor' : 'video.uploadFor', {
            name: lesson.title,
          })}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = ''; // choosing the same file again must work
            if (file) upload.mutate(file);
          }}
        />
      </label>
      {isAttached && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={t('video.removeFor', { name: lesson.title })}
          onClick={() => {
            setIsConfirmingRemoval(true);
          }}
        >
          <XIcon aria-hidden />
          {t('video.remove')}
        </Button>
      )}
      <ConfirmDeleteDialog
        title={isConfirmingRemoval ? t('video.removeTitle', { name: lesson.title }) : undefined}
        description={t('video.removeDescription')}
        isPending={remove.isPending}
        onClose={() => {
          setIsConfirmingRemoval(false);
        }}
        onConfirm={() => {
          remove.mutate(
            { lessonId: lesson.id },
            {
              onSettled: () => {
                setIsConfirmingRemoval(false);
              },
            },
          );
        }}
      />
    </div>
  );
}
