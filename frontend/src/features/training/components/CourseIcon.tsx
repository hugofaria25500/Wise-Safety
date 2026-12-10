import { BuildingIcon, CalendarDaysIcon, FlameIcon, HeartPulseIcon } from 'lucide-react';
import type { CourseIcon as CourseIconKey } from '../types';

const ICONS = {
  FIRE: FlameIcon,
  EVENTS: CalendarDaysIcon,
  FIRST_AID: HeartPulseIcon,
  BUILDINGS: BuildingIcon,
} satisfies Record<CourseIconKey, typeof FlameIcon>;

/** Decorative icon of a course. */
export function CourseIcon({ icon, className }: { icon: CourseIconKey; className?: string }) {
  const Icon = ICONS[icon];
  return <Icon className={className} aria-hidden />;
}
