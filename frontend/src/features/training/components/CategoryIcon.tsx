import { BuildingIcon, CalendarDaysIcon, FlameIcon, HeartPulseIcon } from 'lucide-react';
import type { CategoryIcon as CategoryIconKey } from '../types';

const ICONS = {
  fire: FlameIcon,
  events: CalendarDaysIcon,
  firstAid: HeartPulseIcon,
  buildings: BuildingIcon,
} satisfies Record<CategoryIconKey, typeof FlameIcon>;

/** Decorative icon of a category. */
export function CategoryIcon({ icon, className }: { icon: CategoryIconKey; className?: string }) {
  const Icon = ICONS[icon];
  return <Icon className={className} aria-hidden />;
}
