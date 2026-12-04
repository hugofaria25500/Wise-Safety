import { ArchiveIcon, MoreHorizontalIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ProjectResponse } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDate } from '@/lib/format';
import { ProjectStatusBadge } from './ProjectStatusBadge';

type ProjectCardProps = {
  project: ProjectResponse;
  onEdit: (project: ProjectResponse) => void;
  onArchive: (project: ProjectResponse) => void;
  onDelete: (project: ProjectResponse) => void;
};

export function ProjectCard({ project, onEdit, onArchive, onDelete }: ProjectCardProps) {
  const { t, i18n } = useTranslation('projects');
  const isArchived = project.status === 'ARCHIVED';

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <CardTitle>
          <h3 className="text-lg font-medium break-words">{project.name}</h3>
        </CardTitle>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t('actions.menu', { name: project.name })}
            >
              <MoreHorizontalIcon aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {!isArchived && (
              <>
                <DropdownMenuItem
                  onSelect={() => {
                    onEdit(project);
                  }}
                >
                  <PencilIcon aria-hidden />
                  {t('actions.edit')}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    onArchive(project);
                  }}
                >
                  <ArchiveIcon aria-hidden />
                  {t('actions.archive')}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => {
                onDelete(project);
              }}
            >
              <Trash2Icon aria-hidden />
              {t('actions.delete')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="line-clamp-3 text-sm text-muted-foreground">
          {project.description ?? t('list.noDescription')}
        </p>
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-2">
        <ProjectStatusBadge status={project.status} />
        <span className="text-xs text-muted-foreground">
          {t('list.updated', { date: formatDate(project.updatedAt, i18n.language) })}
        </span>
      </CardFooter>
    </Card>
  );
}
