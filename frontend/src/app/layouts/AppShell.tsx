import { MenuIcon, XIcon } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import { Wordmark } from '@/components/Wordmark';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toSiteLanguage } from '@/features/site';
import { PreferencesBar } from './PreferencesBar';
import { UserCard } from './UserCard';

type AppShellProps = {
  /** Label of the button that opens the menu on small screens. */
  menuLabel: string;
  /** The area's navigation. Call `closeMenu` when a link is chosen, so the small-screen menu closes. */
  navigation: (closeMenu: () => void) => ReactNode;
};

/**
 * The signed-in app: a sidebar from the top to the bottom of the screen (the logo, the area's
 * navigation, the signed-in person and, small at the foot, the language and theme) with the page
 * beside it. On small screens the sidebar folds into a menu under a top bar.
 */
export function AppShell({ menuLabel, navigation }: AppShellProps) {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const closeMenu = () => {
    setIsOpen(false);
  };

  // The logo leads back to the public site, in the user's language.
  const brand = (
    <Link
      to={`/${toSiteLanguage(i18n.language)}`}
      aria-label={t('nav.site')}
      className="rounded-md"
    >
      <Wordmark />
    </Link>
  );

  return (
    <div className="min-h-svh bg-background md:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {t('skipToContent')}
      </a>

      <div className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b bg-card px-4 md:hidden">
        {brand}
        <Button
          variant="outline"
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => {
            setIsOpen((open) => !open);
          }}
        >
          {isOpen ? <XIcon aria-hidden /> : <MenuIcon aria-hidden />}
          {menuLabel}
        </Button>
      </div>

      <aside
        id={menuId}
        className={cn(
          'flex-col border-b bg-card md:sticky md:top-0 md:flex md:h-svh md:w-64 md:shrink-0 md:border-r md:border-b-0',
          isOpen ? 'flex' : 'hidden',
        )}
      >
        <div className="hidden h-0.5 shrink-0 bg-linear-to-r from-logo-green to-logo-blue md:block" />
        <div className="hidden h-16 shrink-0 items-center px-5 md:flex">{brand}</div>
        <div className="flex-1 overflow-y-auto px-3 py-4">{navigation(closeMenu)}</div>
        <div className="space-y-2 border-t p-3">
          <UserCard />
          <PreferencesBar />
        </div>
      </aside>

      <main id="main" className="min-w-0 flex-1">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
