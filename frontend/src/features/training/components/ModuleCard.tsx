import { CheckCircle2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { type Progress, type ModuleStatus } from '../progress';
import type { TrainingModule } from '../types';
import { ProgressBar } from './ProgressBar';

type ModuleCardProps = { module: TrainingModule; progress: Progress; status: ModuleStatus };

export function ModuleCard({ module, progress, status }: ModuleCardProps) {
  const { t } = useTranslation('training');
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-start justify-between gap-2 [&_a]:line-clamp-1">
          <Link
            to={`/formacao/modulos/${module.id}`}
            className="rounded-sm after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {module.title}
          </Link>
          {status === 'completed' && (
            <Badge variant="success">
              <CheckCircle2Icon aria-hidden />
              {t('status.completed')}
            </Badge>
          )}
        </CardTitle>
        {/* Fixed room for two lines, so every module card has the same height. */}
        <CardDescription className="line-clamp-2 min-h-10">{module.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <ProgressBar progress={progress} label={module.title} />
      </CardContent>
    </Card>
  );
}
