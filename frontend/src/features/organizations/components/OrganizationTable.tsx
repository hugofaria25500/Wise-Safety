import { PencilIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { OrganizationResponse } from '@/api/generated/model';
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
import { formatDate } from '@/lib/format';

type OrganizationTableProps = {
  organizations: OrganizationResponse[];
  onEdit: (organization: OrganizationResponse) => void;
  onDelete: (organization: OrganizationResponse) => void;
};

export function OrganizationTable({ organizations, onEdit, onDelete }: OrganizationTableProps) {
  const { t, i18n } = useTranslation('organizations');

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('table.name')}</TableHead>
            <TableHead>{t('table.type')}</TableHead>
            <TableHead>{t('table.createdAt')}</TableHead>
            <TableHead className="text-right">
              <span className="sr-only">{t('table.actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {organizations.map((organization) => (
            <TableRow key={organization.id}>
              <TableCell className="font-medium whitespace-normal">{organization.name}</TableCell>
              <TableCell>
                <Badge variant="secondary">{t(`type.${organization.type}`)}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(organization.createdAt, i18n.language)}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('table.edit', { name: organization.name })}
                  onClick={() => {
                    onEdit(organization);
                  }}
                >
                  <PencilIcon aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('table.delete', { name: organization.name })}
                  onClick={() => {
                    onDelete(organization);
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
