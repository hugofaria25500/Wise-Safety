import { PencilIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { CategoryResponse, CategoryResponseIcon } from '@/api/generated/model';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CategoryIcon } from '@/features/training';

const ICON_KEYS = {
  FIRE: 'fire',
  EVENTS: 'events',
  FIRST_AID: 'firstAid',
  BUILDINGS: 'buildings',
} as const satisfies Record<CategoryResponseIcon, string>;

type CategoryTableProps = {
  categories: CategoryResponse[];
  onEdit: (category: CategoryResponse) => void;
  onDelete: (category: CategoryResponse) => void;
};

export function CategoryTable({ categories, onEdit, onDelete }: CategoryTableProps) {
  const { t } = useTranslation('trainingAdmin');

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('categories.table.title')}</TableHead>
            <TableHead>{t('categories.table.status')}</TableHead>
            <TableHead className="text-right">{t('categories.table.modules')}</TableHead>
            <TableHead className="text-right">
              <span className="sr-only">{t('table.actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <TableRow key={category.id}>
              <TableCell className="font-medium whitespace-normal">
                <span className="flex items-center gap-2">
                  <CategoryIcon icon={ICON_KEYS[category.icon]} className="size-4 shrink-0" />
                  {category.title}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant={category.status === 'PUBLISHED' ? 'success' : 'secondary'}>
                  {t(`status.${category.status}`)}
                </Badge>
              </TableCell>
              <TableCell className="text-right tabular-nums">{category.moduleIds.length}</TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('table.edit', { name: category.title })}
                  onClick={() => {
                    onEdit(category);
                  }}
                >
                  <PencilIcon aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('table.delete', { name: category.title })}
                  onClick={() => {
                    onDelete(category);
                  }}
                >
                  <Trash2Icon aria-hidden />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
