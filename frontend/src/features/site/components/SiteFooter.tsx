import { MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Wordmark } from '@/components/Wordmark';
import { COMPANY, addressLines, phoneHref } from '../company';
import { InstagramIcon } from './InstagramIcon';
import { LinkedInIcon } from './LinkedInIcon';

const SOCIAL_LINKS = [
  { name: 'LinkedIn', href: COMPANY.social.linkedin, Icon: LinkedInIcon },
  { name: 'Instagram', href: COMPANY.social.instagram, Icon: InstagramIcon },
];

const linkClass = 'transition-colors hover:text-inverse-foreground';

export function SiteFooter() {
  const { t } = useTranslation('site');
  const [street, locality] = addressLines();

  return (
    <footer className="bg-inverse text-inverse-muted-foreground">
      {/* The green-to-blue of the logo ring. */}
      <div className="h-1 bg-linear-to-r from-logo-green to-logo-blue" aria-hidden />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 md:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <Wordmark tone="inverse" className="text-inverse-foreground" />
          <p className="text-sm">{t('footer.tagline')}</p>
        </div>

        <div className="space-y-3 text-sm">
          <h2 className="text-xs font-semibold tracking-wide text-inverse-foreground uppercase">
            {t('footer.contacts')}
          </h2>
          <address className="space-y-2 not-italic">
            <p className="flex gap-2">
              <MapPinIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                {street}
                <br />
                {locality}
              </span>
            </p>
            {COMPANY.phones.map((phone) => (
              <p key={phone}>
                <a href={phoneHref(phone)} className={`flex items-center gap-2 ${linkClass}`}>
                  <PhoneIcon className="size-4" aria-hidden />
                  {phone}
                </a>
              </p>
            ))}
            <p>
              <a
                href={`mailto:${COMPANY.email}`}
                className={`flex items-center gap-2 ${linkClass}`}
              >
                <MailIcon className="size-4" aria-hidden />
                {COMPANY.email}
              </a>
            </p>
          </address>
        </div>

        <div className="space-y-3 text-sm">
          <h2 className="text-xs font-semibold tracking-wide text-inverse-foreground uppercase">
            {t('footer.follow')}
          </h2>
          <ul className="flex gap-3">
            {SOCIAL_LINKS.map(({ name, href, Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className={`flex size-10 items-center justify-center rounded-md border border-inverse-muted-foreground/30 ${linkClass}`}
                >
                  <Icon className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <h2 className="text-xs font-semibold tracking-wide text-inverse-foreground uppercase">
            {t('footer.training')}
          </h2>
          <Link to="/formacao" className={linkClass}>
            {t('footer.trainingLink')}
          </Link>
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
