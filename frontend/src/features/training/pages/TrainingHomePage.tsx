import { ArrowRightIcon, GraduationCapIcon, PartyPopperIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CatalogGate } from '../components/CatalogGate';
import { CategoryCard } from '../components/CategoryCard';
import { ProgressBar } from '../components/ProgressBar';
import { nextLesson, overallProgress } from '../progress';

/** The trainee's home: where to continue, overall progress and every category. */
export function TrainingHomePage() {
  const { t } = useTranslation('training');

  return (
    <>
      <PageHeader title={t('home.title')} description={t('home.description')} />
      <CatalogGate>
        {(catalog) => {
          const next = nextLesson(catalog);
          const overall = overallProgress(catalog);
          return (
            <>
              {next ? (
                <Card>
                  <CardHeader>
                    <CardDescription>{t('home.continue.label')}</CardDescription>
                    <CardTitle className="text-lg">{next.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="sm:w-80">
                      <ProgressBar progress={overall} label={t('home.overall')} />
                    </div>
                    <Button asChild>
                      <Link to={`/formacao/aulas/${next.id}`}>
                        {t('home.continue.action')}
                        <ArrowRightIcon aria-hidden />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : overall.total === 0 ? (
                <EmptyState
                  icon={GraduationCapIcon}
                  title={t('home.nothingYet.title')}
                  description={t('home.nothingYet.description')}
                />
              ) : (
                <EmptyState
                  icon={PartyPopperIcon}
                  title={t('home.allDone.title')}
                  description={t('home.allDone.description')}
                />
              )}
              <section aria-labelledby="categories-title" className="space-y-4">
                <h2 id="categories-title" className="text-xl font-semibold tracking-tight">
                  {t('home.categories')}
                </h2>
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {catalog.categories.map((category) => (
                    <li key={category.id} className="relative">
                      <CategoryCard catalog={catalog} category={category} />
                    </li>
                  ))}
                </ul>
              </section>
            </>
          );
        }}
      </CatalogGate>
    </>
  );
}

export default TrainingHomePage;
