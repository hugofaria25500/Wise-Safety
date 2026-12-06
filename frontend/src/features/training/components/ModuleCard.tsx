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
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader>
        <CardTitle className="flex items-start justify-between gap-2">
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
        <CardDescription>{module.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ProgressBar progress={progress} label={module.title} />
      </CardContent>
    </Card>
  );
}
