import { MenuIcon, XIcon } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { Outlet } from 'react-router';
import { Button } from '@/components/ui/button';

type SidebarLayoutProps = {
  /** Label of the button that opens the sidebar on small screens. */
  menuLabel: string;
  /** The sidebar content. Call `closeMenu` when a link is chosen, so the small-screen menu closes. */
  navigation: (closeMenu: () => void) => ReactNode;
};

/**
 * A sidebar on the left (a collapsible menu on small screens) and the page on the right. Used
 * inside the app layout, which owns the header.
 */
export function SidebarLayout({ menuLabel, navigation }: SidebarLayoutProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();

  return (
    <div className="flex flex-col gap-6 md:flex-row md:gap-10">
      <div className="md:hidden">
        <Button
          variant="outline"
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => {
            setIsOpen((open) => !open);
          }}
        >
          {isOpen ? <XIcon aria-hidden /> : <MenuIcon aria-hidden />}
          {menuLabel}
        </Button>
      </div>
      <aside id={menuId} className={`${isOpen ? 'block' : 'hidden'} md:block md:w-64 md:shrink-0`}>
        {navigation(() => {
          setIsOpen(false);
        })}
      </aside>
      <div className="min-w-0 flex-1 space-y-6">
        <Outlet />
      </div>
    </div>
  );
}
