import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { NotFoundPage } from '@/components/NotFoundPage';
import { Breadcrumb } from '@/components/Breadcrumb';
import { PageHeader } from '@/components/PageHeader';
import { CatalogGate } from '../components/CatalogGate';
import { ModuleCard } from '../components/ModuleCard';
import { ProgressBar } from '../components/ProgressBar';
import { categoryProgress, moduleProgress, moduleStatus, modulesOfCategory } from '../progress';

/** One category and its modules. */
export function CategoryPage() {
  const { t } = useTranslation('training');
  const { categoryId } = useParams();

  return (
    <CatalogGate>
      {(catalog) => {
        const category = catalog.categories.find((entry) => entry.id === categoryId);
        if (!category) return <NotFoundPage />;
        return (
          <>
            <Breadcrumb
              label={t('nav.breadcrumb')}
              items={[{ label: t('nav.home'), to: '/formacao' }, { label: category.title }]}
            />
            <PageHeader title={category.title} description={category.description} />
            <div className="max-w-md">
              <ProgressBar progress={categoryProgress(catalog, category)} label={category.title} />
            </div>
            <ul className="grid gap-4 lg:grid-cols-2">
              {modulesOfCategory(catalog, category).map((module) => {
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
            </ul>
          </>
        );
      }}
    </CatalogGate>
  );
}

export default CategoryPage;
