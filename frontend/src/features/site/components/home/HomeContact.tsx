import { MailIcon, PhoneIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { COMPANY, phoneHref } from '@/features/site/company';

/** Contact call to action. The contact form comes with its own feature (public-website spec). */
export function HomeContact() {
  const { t } = useTranslation('site');
  const [mainPhone] = COMPANY.phones;

  return (
    <section id="contact" className="border-t">
      <div className="mx-auto max-w-3xl px-4 py-20 text-center md:px-6 md:py-28 lg:px-8">
        <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">
          {t('home.contact.title')}
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">{t('home.contact.lead')}</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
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
      </div>
    </section>
  );
}
