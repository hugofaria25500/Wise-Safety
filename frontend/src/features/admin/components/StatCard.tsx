import type { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardDescription } from '@/components/ui/card';

type StatCardProps = { icon: LucideIcon; label: string; value: number | undefined };

/** One headline number of the overview. */
export function StatCard({ icon: Icon, label, value }: StatCardProps) {
  return (
    <Card className="h-full">
      <CardContent className="flex items-center gap-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-highlight/10 text-highlight">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{value ?? '–'}</p>
          <CardDescription>{label}</CardDescription>
        </div>
      </CardContent>
    </Card>
  );
}
