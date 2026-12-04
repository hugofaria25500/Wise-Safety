import { MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { COMPANY, addressLines, phoneHref } from '@/features/site/company';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';

/** Contact call to action. The contact form comes with its own feature (public-website spec). */
export function HomeContact() {
  const { t } = useTranslation('site');
  const [mainPhone] = COMPANY.phones;

  return (
    <section id="contact" className="bg-muted">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-7">
          <SiteEyebrow>{t('home.contact.eyebrow')}</SiteEyebrow>
          <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
            {t('home.contact.title')}
          </h2>
          <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">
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
          <address className="mt-10 flex gap-2 text-muted-foreground not-italic">
            <MapPinIcon className="mt-1 size-4 shrink-0" aria-hidden />
            <span>{addressLines().join(', ')}</span>
          </address>
          <p className="mt-3 text-sm font-medium tracking-widest text-highlight uppercase">
            {t('home.contact.presence')}
          </p>
        </div>
        <figure className="lg:col-span-5">
          <SitePhoto
            photo="sintra"
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-4/5 w-full rounded-lg"
          />
          <figcaption className="mt-3 text-sm text-muted-foreground">
            {t('home.contact.photoCaption')}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
