import { useTranslation } from 'react-i18next';
import { SidebarLayout } from '@/components/SidebarLayout';
import { TrainingSidebar } from '../components/TrainingSidebar';

/** The trainee's area: the training sidebar and the page beside it. */
export function TrainingLayout() {
  const { t } = useTranslation('training');

  return (
    <SidebarLayout
      menuLabel={t('nav.menu')}
      navigation={(closeMenu) => <TrainingSidebar onNavigate={closeMenu} />}
    />
  );
}
