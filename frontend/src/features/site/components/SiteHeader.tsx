import { MenuIcon, XIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Wordmark } from '@/components/Wordmark';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useIsScrolled } from '../hooks/useIsScrolled';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { SiteLanguageLinks } from './SiteLanguageLinks';

/** Sections of the home page linked from the menu (ids in the home page components). */
const NAV_ITEMS = [
  { id: 'about', labelKey: 'nav.about' },
  { id: 'services', labelKey: 'nav.services' },
  { id: 'commitment', labelKey: 'nav.commitment' },
  { id: 'clients', labelKey: 'nav.clients' },
  { id: 'contact', labelKey: 'nav.contact' },
] as const;

/**
 * Fixed header of the public site. Transparent over the dark photo hero that every public page starts
 * with; solid once the page scrolls or the mobile menu opens.
 */
export function SiteHeader() {
  const { t } = useTranslation('site');
  const language = useSiteLanguage();
  const isScrolled = useIsScrolled();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isSolid = isScrolled || isMenuOpen;
  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-200',
        isSolid
          ? 'border-b bg-background/95 text-foreground shadow-sm backdrop-blur'
          : 'bg-transparent text-inverse-foreground',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 md:px-6 lg:px-8">
        <Link to={`/${language}`} aria-label={t('nav.home')} onClick={closeMenu}>
          <Wordmark tone={isSolid ? 'default' : 'inverse'} />
        </Link>

        <nav aria-label={t('nav.label')} className="hidden flex-1 justify-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.id}
              to={`/${language}#${item.id}`}
              className={cn(
                'rounded-md px-2 py-2 text-sm font-medium whitespace-nowrap transition-colors lg:px-3',
                isSolid
                  ? 'text-muted-foreground hover:text-foreground'
                  : 'text-inverse-foreground hover:text-inverse-primary focus-visible:outline-inverse-ring',
              )}
            >
              {t(item.labelKey)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <SiteLanguageLinks className="hidden lg:flex" />
          <Button
            asChild
            size="sm"
            variant={isSolid ? 'default' : 'inverse'}
            className="hidden lg:inline-flex"
          >
            <Link to="/formacao">{t('nav.training')}</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="site-menu"
            aria-label={isMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            onClick={() => {
              setIsMenuOpen((open) => !open);
            }}
          >
            {isMenuOpen ? <XIcon aria-hidden /> : <MenuIcon aria-hidden />}
          </Button>
        </div>
      </div>

      {isMenuOpen && (
        <nav
          id="site-menu"
          aria-label={t('nav.label')}
          className="border-t bg-background px-4 pt-2 pb-4 lg:hidden"
        >
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/${language}#${item.id}`}
                  onClick={closeMenu}
                  className="block rounded-md px-3 py-3 text-base font-medium hover:bg-accent"
                >
                  {t(item.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between gap-3 border-t pt-4">
            <SiteLanguageLinks />
            <Button asChild>
              <Link to="/formacao">{t('nav.training')}</Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
