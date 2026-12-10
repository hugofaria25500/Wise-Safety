import { ArrowRightIcon, CheckIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { NotFoundPage } from '@/components/NotFoundPage';
import { Breadcrumb } from '@/components/Breadcrumb';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { moduleTrail } from '../breadcrumbs';
import { CatalogGate } from '../components/CatalogGate';
import { LessonPlayer } from '../components/LessonPlayer';
import { useCompleteLesson } from '../hooks/useCatalog';
import { lessonsOfModule } from '../progress';

/** A video lesson with the other lessons of its module beside it. */
export function LessonPage() {
  const { t } = useTranslation('training');
  const { lessonId } = useParams();
  const { mutate: complete, isPending } = useCompleteLesson();

  return (
    <CatalogGate>
      {(catalog) => {
        const lesson = catalog.lessons.find((entry) => entry.id === lessonId);
        const module = catalog.modules.find((entry) => entry.id === lesson?.moduleId);
        if (!lesson || !module) return <NotFoundPage />;
        const lessons = lessonsOfModule(catalog, module);
        const completed = new Set(catalog.completedLessonIds);
        const isDone = completed.has(lesson.id);
        const following = lessons[lessons.findIndex((entry) => entry.id === lesson.id) + 1];

        return (
          <>
            <Breadcrumb
              label={t('nav.breadcrumb')}
              items={[...moduleTrail(catalog, module, t, true), { label: lesson.title }]}
            />
            <PageHeader
              title={lesson.title}
              description={t('lesson.inModule', { module: module.title })}
            />
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-4 lg:col-span-2">
                <LessonPlayer lessonId={lesson.id} title={lesson.title} />
                {lesson.description && (
                  <p className="text-sm text-muted-foreground">{lesson.description}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => {
                      complete(lesson.id);
                    }}
                    disabled={isDone || isPending}
                    variant={isDone ? 'outline' : 'default'}
                  >
                    <CheckIcon aria-hidden />
                    {isDone ? t('lesson.done') : t('lesson.markDone')}
                  </Button>
                  {following && (
                    <Button asChild variant="outline">
                      <Link to={`/formacao/aulas/${following.id}`}>
                        {t('lesson.next')}
                        <ArrowRightIcon aria-hidden />
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
              <nav aria-label={t('lesson.listLabel')}>
                <h2 className="mb-2 text-sm font-medium">{module.title}</h2>
                <ol className="space-y-1">
                  {lessons.map((entry) => (
                    <li key={entry.id}>
                      <Link
                        to={`/formacao/aulas/${entry.id}`}
                        aria-current={entry.id === lesson.id ? 'page' : undefined}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
                      >
                        <span className="flex-1">{entry.title}</span>
                        {completed.has(entry.id) && (
                          <>
                            <CheckIcon className="size-4 text-success" aria-hidden />
                            <span className="sr-only">{t('status.lessonCompleted')}</span>
                          </>
                        )}
                      </Link>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </>
        );
      }}
    </CatalogGate>
  );
}

export default LessonPage;
