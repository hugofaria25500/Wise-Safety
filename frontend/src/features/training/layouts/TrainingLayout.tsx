import { MenuIcon, XIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router';
import { Button } from '@/components/ui/button';
import { TrainingSidebar } from '../components/TrainingSidebar';

/**
 * The trainee's area: a sidebar on the left (a collapsible menu on small screens) and the page on
 * the right. Sits inside the app layout, which owns the header.
 */
export function TrainingLayout() {
  const { t } = useTranslation('training');
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();

  return (
    <div className="flex flex-col gap-6 md:flex-row md:gap-10">
      <div className="md:hidden">
        <Button
          variant="outline"
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => {
            setIsOpen((open) => !open);
          }}
        >
          {isOpen ? <XIcon aria-hidden /> : <MenuIcon aria-hidden />}
          {t('nav.menu')}
        </Button>
      </div>
      <aside id={menuId} className={`${isOpen ? 'block' : 'hidden'} md:block md:w-64 md:shrink-0`}>
        <TrainingSidebar
          onNavigate={() => {
            setIsOpen(false);
          }}
        />
      </aside>
      <div className="min-w-0 flex-1 space-y-6">
        <Outlet />
      </div>
    </div>
  );
}
