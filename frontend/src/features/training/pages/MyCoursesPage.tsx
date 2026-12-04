import { GraduationCapIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';

/**
 * The trainee's home in the training area. Courses arrive with the courses feature
 * (docs/features/training-courses.md); until then it shows the empty state.
 */
export function MyCoursesPage() {
  const { t } = useTranslation('training');

  return (
    <>
      <PageHeader title={t('myCourses.title')} description={t('myCourses.description')} />
      <EmptyState
        icon={GraduationCapIcon}
        title={t('myCourses.empty.title')}
        description={t('myCourses.empty.description')}
      />
    </>
  );
}

// Route module: the router loads the default export (see src/routes.ts).
export default MyCoursesPage;
