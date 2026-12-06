import { useTranslation } from 'react-i18next';

/** Tells the admin the numbers on the page are samples, not real accounts. */
export function SampleDataNotice() {
  const { t } = useTranslation('admin');
  return (
    <p
      role="note"
      className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground"
    >
      {t('sampleData')}
    </p>
  );
}
