import { useTranslation } from 'react-i18next';
import { TrainingSidebar } from '@/features/training';
import { RequireRole } from '../RequireRole';
import { AppShell } from '../layouts/AppShell';

/** Layout route for /formacao: trainees only, with the training sidebar beside each page. */
export default function TrainingRoute() {
  const { t } = useTranslation('training');

  return (
    <RequireRole requiredRole="USER">
      <AppShell
        menuLabel={t('nav.menu')}
        navigation={(closeMenu) => <TrainingSidebar onNavigate={closeMenu} />}
      />
    </RequireRole>
  );
}
