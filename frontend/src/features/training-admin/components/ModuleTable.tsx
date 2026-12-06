import { PencilIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { ModuleResponse } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type ModuleTableProps = {
  modules: ModuleResponse[];
  onEdit: (module: ModuleResponse) => void;
  onDelete: (module: ModuleResponse) => void;
};

export function ModuleTable({ modules, onEdit, onDelete }: ModuleTableProps) {
  const { t } = useTranslation('trainingAdmin');

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('modules.table.title')}</TableHead>
            <TableHead className="text-right">{t('modules.table.lessons')}</TableHead>
            <TableHead className="text-right">{t('modules.table.categories')}</TableHead>
            <TableHead className="text-right">
              <span className="sr-only">{t('table.actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {modules.map((module) => (
            <TableRow key={module.id}>
              <TableCell className="font-medium whitespace-normal">
                <Link
                  to={`/admin/formacoes/modulos/${module.id}`}
                  className="rounded-sm underline-offset-4 hover:underline"
                >
                  {module.title}
                </Link>
              </TableCell>
              <TableCell className="text-right tabular-nums">{module.lessons.length}</TableCell>
              <TableCell className="text-right tabular-nums">{module.categoryIds.length}</TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('table.edit', { name: module.title })}
                  onClick={() => {
                    onEdit(module);
                  }}
                >
                  <PencilIcon aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('table.delete', { name: module.title })}
                  onClick={() => {
                    onDelete(module);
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
