import type { MetaFunction } from 'react-router';
import i18n from '@/i18n';
import { HomeAbout } from '../components/home/HomeAbout';
import { HomeTraining } from '../components/home/HomeTraining';
import { HomeClients } from '../components/home/HomeClients';
import { HomeCommitment } from '../components/home/HomeCommitment';
import { HomeContact } from '../components/home/HomeContact';
import { HomeExperience } from '../components/home/HomeExperience';
import { HomeHero } from '../components/home/HomeHero';
import { HomeProSafe } from '../components/home/HomeProSafe';
import { HomeServices } from '../components/home/HomeServices';
import { HomeTestimonials } from '../components/home/HomeTestimonials';
import { organizationJsonLd, pageMeta } from '../seo';
import { DEFAULT_SITE_LANGUAGE, SITE_LANGUAGES, isSiteLanguage } from '../site-language';

export const meta: MetaFunction = ({ params }) => {
  const language = isSiteLanguage(params.lang) ? params.lang : DEFAULT_SITE_LANGUAGE;
  const t = i18n.getFixedT(SITE_LANGUAGES[language], 'site');
  return [
    ...pageMeta({
      language,
      path: '',
      title: t('home.metaTitle'),
      description: t('home.metaDescription'),
    }),
    organizationJsonLd(),
  ];
};

export function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeAbout />
      <HomeServices />
      <HomeCommitment />
      <HomeExperience />
      <HomeProSafe />
      <HomeTestimonials />
      <HomeClients />
      <HomeTraining />
      <HomeContact />
    </>
  );
}

// Route module: the router loads the default export (see src/routes.ts).
export default HomePage;
