import { LogOutIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useLogout } from '@/features/auth';
import { useAuthStore } from '@/stores/auth-store';

/** "Ana Maria Silva" → "AS". */
function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.charAt(0) ?? '';
  const last = words.length > 1 ? (words.at(-1)?.charAt(0) ?? '') : '';
  return (first + last).toUpperCase();
}

/** The signed-in person at the foot of the sidebar, with the button to sign out. */
export function UserCard() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();

  return (
    <div className="flex items-center gap-3">
      {user && (
        <>
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary"
            aria-hidden
          >
            {initials(user.displayName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.displayName}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="ml-auto shrink-0"
        aria-label={t('userMenu.logout')}
        title={t('userMenu.logout')}
        onClick={() => {
          logout.mutate();
        }}
      >
        <LogOutIcon aria-hidden />
      </Button>
    </div>
  );
}
