import { useTranslation } from 'react-i18next';

type Size = { modules?: number; lessons: number; seconds?: number };

/** "3 modules · 12 lessons · 75 min": only the parts that are given (and a length above zero). */
export function useSizeSummary() {
  const { t } = useTranslation('trainingAdmin');
  return ({ modules, lessons, seconds = 0 }: Size) =>
    [
      modules === undefined ? undefined : t('summary.modules', { count: modules }),
      t('summary.lessons', { count: lessons }),
      seconds > 0
        ? t('summary.minutes', { count: Math.max(1, Math.round(seconds / 60)) })
        : undefined,
    ]
      .filter(Boolean)
      .join(' · ');
}
