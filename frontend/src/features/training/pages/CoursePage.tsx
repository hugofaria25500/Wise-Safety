import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { NotFoundPage } from '@/components/NotFoundPage';
import { Breadcrumb } from '@/components/Breadcrumb';
import { PageHeader } from '@/components/PageHeader';
import { CatalogGate } from '../components/CatalogGate';
import { ModuleCard } from '../components/ModuleCard';
import { ProgressBar } from '../components/ProgressBar';
import { courseProgress, moduleProgress, moduleStatus, modulesOfCourse } from '../progress';

/** One course and its modules, in order. */
export function CoursePage() {
  const { t } = useTranslation('training');
  const { courseId } = useParams();

  return (
    <CatalogGate>
      {(catalog) => {
        const course = catalog.courses.find((entry) => entry.id === courseId);
        if (!course) return <NotFoundPage />;
        return (
          <>
            <Breadcrumb
              label={t('nav.breadcrumb')}
              items={[{ label: t('nav.home'), to: '/formacao' }, { label: course.title }]}
            />
            <PageHeader title={course.title} description={course.description} />
            <div className="max-w-md">
              <ProgressBar progress={courseProgress(catalog, course)} label={course.title} />
            </div>
            <ol className="grid gap-4 lg:grid-cols-2">
              {modulesOfCourse(catalog, course).map((module) => {
                const progress = moduleProgress(catalog, module);
                return (
                  <li key={module.id} className="relative">
                    <ModuleCard
                      module={module}
                      progress={progress}
                      status={moduleStatus(progress)}
                    />
                  </li>
                );
              })}
            </ol>
          </>
        );
      }}
    </CatalogGate>
  );
}

export default CoursePage;
