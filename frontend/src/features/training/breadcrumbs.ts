import type { TFunction } from 'i18next';
import type { BreadcrumbItem } from '@/components/Breadcrumb';
import { categoriesOfModule } from './progress';
import type { Catalog, TrainingModule } from './types';

/**
 * Overview › category › module. A module can sit in several categories, so the category step is
 * only shown when there is one (otherwise we could not know which one the trainee came from).
 * `linkModule` makes the module a link, for pages below it (a lesson).
 */
export function moduleTrail(
  catalog: Catalog,
  module: TrainingModule,
  t: TFunction<'training'>,
  linkModule = false,
): BreadcrumbItem[] {
  const categories = categoriesOfModule(catalog, module.id);
  const [onlyCategory] = categories.length === 1 ? categories : [];
  return [
    { label: t('nav.home'), to: '/formacao' },
    ...(onlyCategory
      ? [{ label: onlyCategory.title, to: `/formacao/categorias/${onlyCategory.id}` }]
      : []),
    { label: module.title, to: linkModule ? `/formacao/modulos/${module.id}` : undefined },
  ];
}
