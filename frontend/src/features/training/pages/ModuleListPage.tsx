import { CheckCircle2Icon, PlayCircleIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { CatalogGate } from '../components/CatalogGate';
import { ModuleCard } from '../components/ModuleCard';
import { moduleProgress, moduleStatus, type ModuleStatus } from '../progress';

type ModuleListPageProps = { status: Extract<ModuleStatus, 'inProgress' | 'completed'> };

/** Modules the trainee has started but not finished, or finished. */
export function ModuleListPage({ status }: ModuleListPageProps) {
  const { t } = useTranslation('training');
  const Icon = status === 'completed' ? CheckCircle2Icon : PlayCircleIcon;

  return (
    <>
      <PageHeader title={t(`${status}.title`)} description={t(`${status}.description`)} />
      <CatalogGate>
        {(catalog) => {
          const modules = catalog.modules
            .map((module) => ({ module, progress: moduleProgress(catalog, module) }))
            .filter((entry) => moduleStatus(entry.progress) === status);
          if (modules.length === 0) {
            return (
              <EmptyState
                icon={Icon}
                title={t(`${status}.empty.title`)}
                description={t(`${status}.empty.description`)}
              />
            );
          }
          return (
            <ul className="grid gap-4 lg:grid-cols-2">
              {modules.map(({ module, progress }) => (
                <li key={module.id} className="relative">
                  <ModuleCard module={module} progress={progress} status={status} />
                </li>
              ))}
            </ul>
          );
        }}
      </CatalogGate>
    </>
  );
}
