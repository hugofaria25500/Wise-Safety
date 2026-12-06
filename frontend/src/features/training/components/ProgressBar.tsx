import { useTranslation } from 'react-i18next';
import type { Progress } from '../progress';

type ProgressBarProps = { progress: Progress; label: string };

/** Native <progress> (so assistive tech announces it) with the value shown as text next to it. */
export function ProgressBar({ progress, label }: ProgressBarProps) {
  const { t } = useTranslation('training');
  return (
    <div className="flex items-center gap-3">
      <progress
        aria-label={label}
        value={progress.done}
        max={Math.max(progress.total, 1)}
        className="h-2 flex-1 appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
      />
      <span className="text-xs font-medium text-muted-foreground tabular-nums">
        {t('progress.lessonsDone', { done: progress.done, total: progress.total })}
      </span>
    </div>
  );
}
