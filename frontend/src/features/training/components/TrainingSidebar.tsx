import { CheckCircle2Icon, HomeIcon, PlayCircleIcon, ShieldIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useCatalog } from '../hooks/useCatalog';
import { categoryProgress } from '../progress';
import { CategoryIcon } from './CategoryIcon';

/** A sidebar entry: soft rounded, with the blue wash of the brand when it is the current page. */
const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
    isActive && 'bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary',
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

/** "2/5" beside a category; screen readers get the full sentence. */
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

/** What the trainee can open: overview, progress lists and one entry per category. */
export function TrainingSidebar({ onNavigate }: TrainingSidebarProps) {
  const { t } = useTranslation('training');
  const { data } = useCatalog();
  const isAdmin = useAuthStore((state) => state.user?.role === 'ADMIN');

  return (
    <nav aria-label={t('nav.label')} className="space-y-6 rounded-lg border bg-card p-3 shadow-xs">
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
                <CategoryIcon icon={category.icon} className="size-4 shrink-0" />
                <span className="flex-1">{category.title}</span>
                <Count progress={categoryProgress(data, category)} />
              </NavLink>
            </li>
          ))}
        </Group>
      )}
      {isAdmin && (
        <ul className="border-t pt-4">
          <li>
            <NavLink to="/admin" className={linkClass} onClick={onNavigate}>
              <ShieldIcon className="size-4" aria-hidden />
              {t('nav.admin')}
            </NavLink>
          </li>
        </ul>
      )}
    </nav>
  );
}
