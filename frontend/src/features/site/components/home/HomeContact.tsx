import { type LucideIcon, MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { COMPANY, addressLines, phoneHref } from '@/features/site/company';
import { DecorativeRings } from '../DecorativeRings';
import { SiteEyebrow } from '../SiteEyebrow';

/** Contact call to action and details. The contact form comes with its own feature. */
export function HomeContact() {
  const { t } = useTranslation('site');
  const [mainPhone] = COMPANY.phones;
  const [street, locality] = addressLines();

  return (
    <div className="relative isolate overflow-hidden">
      <DecorativeRings className="-bottom-40 -left-44" />
      <section id="contact" className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
        <div className="animate-reveal">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SiteEyebrow>{t('home.contact.eyebrow')}</SiteEyebrow>
              <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
                {t('home.contact.title')}
              </h2>
              <p className="mt-4 text-lg text-pretty text-muted-foreground">
                {t('home.contact.lead')}
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="xl">
                  <a href={`mailto:${COMPANY.email}`}>
                    <MailIcon aria-hidden />
                    {t('home.contact.email')}
                  </a>
                </Button>
                <Button asChild size="xl" variant="outline">
                  <a href={phoneHref(mainPhone)}>
                    <PhoneIcon aria-hidden />
                    {t('home.contact.call', { phone: mainPhone })}
                  </a>
                </Button>
              </div>
              <p className="mt-10 text-sm font-medium tracking-widest text-highlight uppercase">
                {t('home.contact.presence')}
              </p>
            </div>

            <ul className="grid gap-4 lg:col-span-6 lg:col-start-7">
              <ContactCard Icon={MailIcon} label={t('home.contact.emailLabel')}>
                <a href={`mailto:${COMPANY.email}`} className="hover:text-primary">
                  {COMPANY.email}
                </a>
              </ContactCard>
              <ContactCard Icon={PhoneIcon} label={t('home.contact.phone')}>
                {COMPANY.phones.map((phone) => (
                  <a key={phone} href={phoneHref(phone)} className="block hover:text-primary">
                    {phone}
                  </a>
                ))}
              </ContactCard>
              <ContactCard Icon={MapPinIcon} label={t('home.contact.address')}>
                <address className="not-italic">
                  {street}
                  <br />
                  {locality}
                </address>
                <a
                  href={COMPANY.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm text-primary underline-offset-4 hover:underline"
                >
                  {t('home.contact.map')}
                  <span className="sr-only">{` ${t('newTab')}`}</span>
                </a>
              </ContactCard>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

type ContactCardProps = { Icon: LucideIcon; label: string; children: ReactNode };

function ContactCard({ Icon, label, children }: ContactCardProps) {
  return (
    <li className="flex gap-5 rounded-lg border bg-card p-6 shadow-sm">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-highlight/10 text-highlight">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
        <div className="mt-1 text-lg break-words">{children}</div>
      </div>
    </li>
  );
}
