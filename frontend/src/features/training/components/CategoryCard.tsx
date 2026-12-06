import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { categoryProgress, modulesOfCategory } from '../progress';
import type { Catalog, Category } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { ProgressBar } from './ProgressBar';

type CategoryCardProps = { catalog: Catalog; category: Category };

export function CategoryCard({ catalog, category }: CategoryCardProps) {
  const { t } = useTranslation('training');
  return (
    <Card className="h-full">
      <CardHeader>
        <span className="mb-2 flex size-10 items-center justify-center rounded-full bg-highlight/10 text-highlight">
          <CategoryIcon icon={category.icon} className="size-5" />
        </span>
        <CardTitle className="text-lg">
          <Link
            to={`/formacao/categorias/${category.id}`}
            className="rounded-sm after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {category.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2 min-h-10">{category.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto space-y-3">
        <p className="text-sm text-muted-foreground">
          {t('category.modules', { count: modulesOfCategory(catalog, category).length })}
        </p>
        <ProgressBar progress={categoryProgress(catalog, category)} label={category.title} />
      </CardContent>
    </Card>
  );
}
