import { CheckCircle2Icon, HomeIcon, PlayCircleIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { sidebarLinkClass } from '@/components/sidebar-link-class';
import { useCatalog } from '../hooks/useCatalog';
import { categoryProgress } from '../progress';
import { CategoryIcon } from './CategoryIcon';

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <p
        id="training-courses"
        className="px-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase"
      >
        {title}
      </p>
      <ul aria-labelledby="training-courses" className="space-y-1">
        {children}
      </ul>
    </div>
  );
}

/** "2/5" beside a course; screen readers get the full sentence. */
function Count({ progress }: { progress: { done: number; total: number } }) {
  const { t } = useTranslation('training');
  return (
    <>
      <span className="text-xs tabular-nums" aria-hidden>
        {progress.done}/{progress.total}
      </span>
      <span className="sr-only">{t('nav.progress', progress)}</span>
    </>
  );
}

type TrainingSidebarProps = { onNavigate?: () => void };

/** What the trainee can open: overview, progress lists and one entry per course. */
export function TrainingSidebar({ onNavigate }: TrainingSidebarProps) {
  const { t } = useTranslation('training');
  const { data } = useCatalog();

  return (
    <nav aria-label={t('nav.label')} className="space-y-6">
      <ul className="space-y-1">
        <li>
          <NavLink to="/formacao" end className={sidebarLinkClass} onClick={onNavigate}>
            <HomeIcon className="size-4" aria-hidden />
            {t('nav.home')}
          </NavLink>
        </li>
        <li>
          <NavLink to="/formacao/em-curso" className={sidebarLinkClass} onClick={onNavigate}>
            <PlayCircleIcon className="size-4" aria-hidden />
            {t('nav.inProgress')}
          </NavLink>
        </li>
        <li>
          <NavLink to="/formacao/concluidas" className={sidebarLinkClass} onClick={onNavigate}>
            <CheckCircle2Icon className="size-4" aria-hidden />
            {t('nav.completed')}
          </NavLink>
        </li>
      </ul>
      {data && data.categories.length > 0 && (
        <Group title={t('nav.courses')}>
          {data.categories.map((category) => (
            <li key={category.id}>
              <NavLink
                to={`/formacao/cursos/${category.id}`}
                className={sidebarLinkClass}
                onClick={onNavigate}
              >
                <CategoryIcon icon={category.icon} className="size-4 shrink-0" />
                <span className="flex-1">{category.title}</span>
                <Count progress={categoryProgress(data, category)} />
              </NavLink>
            </li>
          ))}
        </Group>
      )}
    </nav>
  );
}
