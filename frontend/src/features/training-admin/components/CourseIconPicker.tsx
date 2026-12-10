import { useTranslation } from 'react-i18next';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { FieldLegend, FieldSet } from '@/components/ui/field';
import { CourseIcon } from '@/features/training';
import { COURSE_ICONS } from '../schemas';

type CourseIconPickerProps = UseFormRegisterReturn<'icon'>;

/** The icon of a course as a row of choices (native radios), each showing the icon itself. */
export function CourseIconPicker(registration: CourseIconPickerProps) {
  const { t } = useTranslation('trainingAdmin');

  return (
    <FieldSet>
      <FieldLegend variant="label">{t('form.icon')}</FieldLegend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {COURSE_ICONS.map((icon) => (
          <label
            key={icon}
            className="flex cursor-pointer flex-col items-center gap-2 rounded-md border px-2 py-3 text-xs font-medium transition-colors hover:bg-accent has-checked:border-primary has-checked:bg-primary/5 has-checked:text-primary has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input type="radio" value={icon} className="sr-only" {...registration} />
            <CourseIcon icon={icon} className="size-5" />
            {t(`icon.${icon}`)}
          </label>
        ))}
      </div>
    </FieldSet>
  );
}
