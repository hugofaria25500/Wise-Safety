import { ArrowDownIcon, ArrowUpIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { ModuleResponse } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import { useSizeSummary } from '../hooks/useSizeSummary';
import { totalSeconds } from '../lib/course-content';
import { ModuleLessons } from './ModuleLessons';

type ModulePanelProps = {
  module: ModuleResponse;
  /** Its place in the course, from 1. */
  number: number;
  isFirst: boolean;
  isLast: boolean;
  /** Disables the arrows while a new order of the modules is being saved. */
  isMoving: boolean;
  onMove: (offset: -1 | 1) => void;
  onEdit: () => void;
  onDelete: () => void;
};

/** One module of the course page: its details and actions, then its lessons. */
export function ModulePanel({
  module,
  number,
  isFirst,
  isLast,
  isMoving,
  onMove,
  onEdit,
  onDelete,
}: ModulePanelProps) {
  const { t } = useTranslation('trainingAdmin');
  const sizeSummary = useSizeSummary();
  const titleId = useId();

  return (
    <article aria-labelledby={titleId} className="rounded-lg border bg-card shadow-sm">
      <header className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium tracking-wide text-highlight uppercase">
            {t('modules.label', { number })}
          </p>
          <h2 id={titleId} className="text-lg font-medium">
            {module.title}
          </h2>
          {module.description && (
            <p className="text-sm text-muted-foreground">{module.description}</p>
          )}
          <p className="text-sm text-muted-foreground">
            {sizeSummary({ lessons: module.lessons.length, seconds: totalSeconds(module.lessons) })}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="icon"
            disabled={isMoving || isFirst}
            aria-label={t('modules.moveUp', { name: module.title })}
            onClick={() => {
              onMove(-1);
            }}
          >
            <ArrowUpIcon aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            disabled={isMoving || isLast}
            aria-label={t('modules.moveDown', { name: module.title })}
            onClick={() => {
              onMove(1);
            }}
          >
            <ArrowDownIcon aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('modules.edit', { name: module.title })}
            onClick={onEdit}
          >
            <PencilIcon aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('modules.delete', { name: module.title })}
            onClick={onDelete}
          >
            <Trash2Icon aria-hidden />
          </Button>
        </div>
      </header>
      <ModuleLessons module={module} />
    </article>
  );
}
