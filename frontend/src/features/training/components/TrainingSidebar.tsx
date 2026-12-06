import { CheckCircle2Icon, HomeIcon, PlayCircleIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { cn } from '@/lib/utils';
import { useCatalog } from '../hooks/useCatalog';
import { CategoryIcon } from './CategoryIcon';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
    isActive && 'bg-accent text-accent-foreground',
  );

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <p
        id="training-categories"
        className="px-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase"
      >
        {title}
      </p>
      <ul aria-labelledby="training-categories" className="space-y-1">
        {children}
      </ul>
    </div>
  );
}

type TrainingSidebarProps = { onNavigate?: () => void };

/** What the trainee can open: overview, progress lists and one entry per category. */
export function TrainingSidebar({ onNavigate }: TrainingSidebarProps) {
  const { t } = useTranslation('training');
  const { data } = useCatalog();

  return (
    <nav aria-label={t('nav.label')} className="space-y-6">
      <ul className="space-y-1">
        <li>
          <NavLink to="/formacao" end className={linkClass} onClick={onNavigate}>
            <HomeIcon className="size-4" aria-hidden />
            {t('nav.home')}
          </NavLink>
        </li>
        <li>
          <NavLink to="/formacao/em-curso" className={linkClass} onClick={onNavigate}>
            <PlayCircleIcon className="size-4" aria-hidden />
            {t('nav.inProgress')}
          </NavLink>
        </li>
        <li>
          <NavLink to="/formacao/concluidas" className={linkClass} onClick={onNavigate}>
            <CheckCircle2Icon className="size-4" aria-hidden />
            {t('nav.completed')}
          </NavLink>
        </li>
      </ul>
      {data && (
        <Group title={t('nav.categories')}>
          {data.categories.map((category) => (
            <li key={category.id}>
              <NavLink
                to={`/formacao/categorias/${category.id}`}
                className={linkClass}
                onClick={onNavigate}
              >
                <CategoryIcon icon={category.icon} className="size-4" />
                {category.title}
              </NavLink>
            </li>
          ))}
        </Group>
      )}
    </nav>
  );
}
