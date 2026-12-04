import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Wordmark } from '@/components/Wordmark';
import { COMPANY, addressLines, phoneHref } from '../company';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { SITE_SECTIONS } from '../site-nav';
import { InstagramIcon } from './InstagramIcon';
import { LinkedInIcon } from './LinkedInIcon';

const SOCIAL_LINKS = [
  { name: 'LinkedIn', href: COMPANY.social.linkedin, Icon: LinkedInIcon },
  { name: 'Instagram', href: COMPANY.social.instagram, Icon: InstagramIcon },
];

const linkClass = 'transition-colors hover:text-inverse-foreground';
const headingClass = 'text-xs font-semibold tracking-widest text-inverse-foreground uppercase';

export function SiteFooter() {
  const { t } = useTranslation('site');
  const language = useSiteLanguage();
  const [street, locality] = addressLines();

  return (
    <footer className="bg-inverse text-sm text-inverse-muted-foreground">
      {/* The green-to-blue of the logo ring. */}
      <div className="h-1 bg-linear-to-r from-logo-green to-logo-blue" aria-hidden />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:grid-cols-2 md:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-4 lg:col-span-4">
          <Wordmark tone="inverse" className="text-inverse-foreground" />
          <p className="max-w-xs">{t('footer.tagline')}</p>
          <ul className="flex gap-3 pt-2" aria-label={t('footer.follow')}>
            {SOCIAL_LINKS.map(({ name, href, Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${name} ${t('newTab')}`}
                  className={`flex size-10 items-center justify-center rounded-full border border-inverse-muted-foreground/30 ${linkClass}`}
                >
                  <Icon className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-labelledby="footer-explore" className="space-y-4 lg:col-span-2">
          <h2 id="footer-explore" className={headingClass}>
            {t('footer.explore')}
          </h2>
          <ul className="space-y-2">
            {SITE_SECTIONS.map((section) => (
              <li key={section.id}>
                <Link to={`/${language}#${section.id}`} className={linkClass}>
                  {t(section.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-4 lg:col-span-3">
          <h2 className={headingClass}>{t('footer.contacts')}</h2>
          <address className="space-y-2 not-italic">
            <p>
              {street}
              <br />
              {locality}
            </p>
            {COMPANY.phones.map((phone) => (
              <p key={phone}>
                <a href={phoneHref(phone)} className={linkClass}>
                  {phone}
                </a>
              </p>
            ))}
            <p>
              <a href={`mailto:${COMPANY.email}`} className={linkClass}>
                {COMPANY.email}
              </a>
            </p>
          </address>
        </div>

        <div className="space-y-4 lg:col-span-3">
          <h2 className={headingClass}>{t('footer.legal')}</h2>
          <a
            href={COMPANY.complaintsBookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {t('footer.complaintsBook')}
            <span className="sr-only">{` ${t('newTab')}`}</span>
          </a>
        </div>
      </div>
      <div className="border-t border-inverse-muted-foreground/20">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs md:px-6 lg:px-8">
          {t('footer.rights', { year: __BUILD_YEAR__ })}
        </p>
      </div>
    </footer>
  );
}
