import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { cn } from '@/lib/utils';

type PreferencesBarProps = { className?: string };

/** The display preferences, small and out of the way: the app's language and its theme. */
export function PreferencesBar({ className }: PreferencesBarProps) {
  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <LanguageSwitcher />
      <ThemeSwitcher />
    </div>
  );
}
