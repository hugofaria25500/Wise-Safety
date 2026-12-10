import type { TFunction } from 'i18next';
import type { BreadcrumbItem } from '@/components/Breadcrumb';
import { courseOfModule } from './progress';
import type { Catalog, TrainingModule } from './types';

/**
 * Overview › course › module. `linkModule` makes the module a link, for pages below it (a lesson).
 */
export function moduleTrail(
  catalog: Catalog,
  module: TrainingModule,
  t: TFunction<'training'>,
  linkModule = false,
): BreadcrumbItem[] {
  const course = courseOfModule(catalog, module);
  return [
    { label: t('nav.home'), to: '/formacao' },
    ...(course ? [{ label: course.title, to: `/formacao/cursos/${course.id}` }] : []),
    { label: module.title, to: linkModule ? `/formacao/modulos/${module.id}` : undefined },
  ];
}
