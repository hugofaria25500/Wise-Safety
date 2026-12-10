import { ArrowDownIcon, ArrowUpIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LessonResponse } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import { LessonVideo } from './LessonVideo';

type LessonListProps = {
  lessons: LessonResponse[];
  /** Disables the arrows while a new order is being saved. */
  isBusy: boolean;
  onMove: (lesson: LessonResponse, offset: -1 | 1) => void;
  onEdit: (lesson: LessonResponse) => void;
  onDelete: (lesson: LessonResponse) => void;
};

/** The lessons of a module in the order trainees see them. */
export function LessonList({ lessons, isBusy, onMove, onEdit, onDelete }: LessonListProps) {
  const { t } = useTranslation('trainingAdmin');

  return (
    <ol className="divide-y rounded-md border">
      {lessons.map((lesson, index) => (
        <li key={lesson.id} className="flex items-start gap-2 py-2 pr-2 pl-4">
          <span className="w-6 pt-2 text-sm text-muted-foreground tabular-nums">{index + 1}</span>
          {/* On a phone the buttons go under the text, so long titles stay readable. */}
          <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-start sm:gap-2">
            <div className="min-w-0 flex-1 space-y-1 py-1.5">
              <p className="text-sm font-medium">{lesson.title}</p>
              {lesson.description && (
                <p className="line-clamp-2 text-sm text-muted-foreground">{lesson.description}</p>
              )}
              <LessonVideo lesson={lesson} />
            </div>
            <div className="flex shrink-0 gap-1">
              <Button
                variant="ghost"
                size="icon"
                disabled={isBusy || index === 0}
                aria-label={t('lessons.moveUp', { name: lesson.title })}
                onClick={() => {
                  onMove(lesson, -1);
                }}
              >
                <ArrowUpIcon aria-hidden />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                disabled={isBusy || index === lessons.length - 1}
                aria-label={t('lessons.moveDown', { name: lesson.title })}
                onClick={() => {
                  onMove(lesson, 1);
                }}
              >
                <ArrowDownIcon aria-hidden />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('lessons.edit', { name: lesson.title })}
                onClick={() => {
                  onEdit(lesson);
                }}
              >
                <PencilIcon aria-hidden />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('lessons.delete', { name: lesson.title })}
                onClick={() => {
                  onDelete(lesson);
                }}
              >
                <Trash2Icon aria-hidden />
              </Button>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
