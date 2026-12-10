import { CheckCircle2Icon, CircleIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { NotFoundPage } from '@/components/NotFoundPage';
import { Breadcrumb } from '@/components/Breadcrumb';
import { PageHeader } from '@/components/PageHeader';
import { Badge } from '@/components/ui/badge';
import { moduleTrail } from '../breadcrumbs';
import { CatalogGate } from '../components/CatalogGate';
import { ProgressBar } from '../components/ProgressBar';
import { categoriesOfModule, lessonsOfModule, moduleProgress } from '../progress';

/** One module and its video lessons. */
export function ModulePage() {
  const { t } = useTranslation('training');
  const { moduleId } = useParams();

  return (
    <CatalogGate>
      {(catalog) => {
        const module = catalog.modules.find((entry) => entry.id === moduleId);
        if (!module) return <NotFoundPage />;
        const completed = new Set(catalog.completedLessonIds);
        return (
          <>
            <Breadcrumb label={t('nav.breadcrumb')} items={moduleTrail(catalog, module, t)} />
            <PageHeader title={module.title} description={module.description} />
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">{t('module.partOf')}</span>
              {categoriesOfModule(catalog, module.id).map((category) => (
                <Badge key={category.id} variant="outline" asChild>
                  <Link to={`/formacao/categorias/${category.id}`}>{category.title}</Link>
                </Badge>
              ))}
            </div>
            <div className="max-w-md">
              <ProgressBar progress={moduleProgress(catalog, module)} label={module.title} />
            </div>
            <ol className="divide-y rounded-lg border">
              {lessonsOfModule(catalog, module).map((lesson, index) => (
                <li key={lesson.id}>
                  <Link
                    to={`/formacao/aulas/${lesson.id}`}
                    className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {completed.has(lesson.id) ? (
                      <CheckCircle2Icon className="size-5 text-success" aria-hidden />
                    ) : (
                      <CircleIcon className="size-5 text-muted-foreground" aria-hidden />
                    )}
                    <span className="flex-1 text-sm font-medium">
                      {index + 1}. {lesson.title}
                    </span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {t('lesson.minutes', {
                        count: Math.max(1, Math.round(lesson.durationSeconds / 60)),
                      })}
                    </span>
                    {completed.has(lesson.id) && (
                      <span className="sr-only">{t('status.lessonCompleted')}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          </>
        );
      }}
    </CatalogGate>
  );
}

export default ModulePage;
