import {
  BadgeCheckIcon,
  CctvIcon,
  ClipboardCheckIcon,
  FireExtinguisherIcon,
  FootprintsIcon,
  HardHatIcon,
  type LucideIcon,
  LockIcon,
  LogOutIcon,
  MegaphoneIcon,
  ShieldCheckIcon,
  SirenIcon,
  UsersIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMotionStore } from '@/stores/motion-store';

/** Where each icon rises from (a fraction of the width), how big it is and how fast it climbs. */
const ICONS: { Icon: LucideIcon; position: string; size: string; pace: string; delay: string }[] = [
  {
    Icon: ShieldCheckIcon,
    position: 'left-0',
    size: 'size-14',
    pace: 'animate-rise-slow',
    delay: 'rise-delay-1',
  },
  {
    Icon: FireExtinguisherIcon,
    position: 'left-1/12',
    size: 'size-10',
    pace: 'animate-rise-mid',
    delay: 'rise-delay-3',
  },
  {
    Icon: CctvIcon,
    position: 'left-2/12',
    size: 'size-12',
    pace: 'animate-rise-fast',
    delay: 'rise-delay-2',
  },
  {
    Icon: SirenIcon,
    position: 'left-3/12',
    size: 'size-8',
    pace: 'animate-rise-slow',
    delay: 'rise-delay-4',
  },
  {
    Icon: HardHatIcon,
    position: 'left-4/12',
    size: 'size-14',
    pace: 'animate-rise-mid',
    delay: 'rise-delay-1',
  },
  {
    Icon: LockIcon,
    position: 'left-5/12',
    size: 'size-10',
    pace: 'animate-rise-fast',
    delay: 'rise-delay-4',
  },
  {
    Icon: UsersIcon,
    position: 'left-6/12',
    size: 'size-12',
    pace: 'animate-rise-slow',
    delay: 'rise-delay-2',
  },
  {
    Icon: LogOutIcon,
    position: 'left-7/12',
    size: 'size-10',
    pace: 'animate-rise-mid',
    delay: 'rise-delay-4',
  },
  {
    Icon: ClipboardCheckIcon,
    position: 'left-8/12',
    size: 'size-14',
    pace: 'animate-rise-fast',
    delay: 'rise-delay-1',
  },
  {
    Icon: MegaphoneIcon,
    position: 'left-9/12',
    size: 'size-8',
    pace: 'animate-rise-slow',
    delay: 'rise-delay-3',
  },
  {
    Icon: BadgeCheckIcon,
    position: 'left-10/12',
    size: 'size-12',
    pace: 'animate-rise-mid',
    delay: 'rise-delay-2',
  },
  {
    Icon: FootprintsIcon,
    position: 'left-11/12',
    size: 'size-10',
    pace: 'animate-rise-fast',
    delay: 'rise-delay-3',
  },
];

/**
 * Outline icons about safety (shield, extinguisher, camera, helmet, siren, lock, exit...) that rise
 * slowly from the bottom of the hero to the top. They loop for as long as the page is open, so the
 * hero's pause button stops them, and they are hidden with reduced motion. Decorative.
 */
export function HeroFloatingIcons() {
  const isPaused = useMotionStore((state) => state.isPaused);

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden motion-reduce:hidden',
        isPaused && '**:motion-paused',
      )}
      aria-hidden
    >
      {ICONS.map(({ Icon, position, size, pace, delay }, index) => (
        <Icon
          key={index}
          strokeWidth={1.5}
          className={cn(
            'absolute bottom-0 text-inverse-foreground',
            position,
            size,
            pace,
            delay,
            // Fewer icons on a small screen, so the text stays easy to read.
            index % 2 === 1 && 'hidden sm:block',
          )}
        />
      ))}
    </div>
  );
}
