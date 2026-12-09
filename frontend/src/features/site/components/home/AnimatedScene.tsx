import { PauseIcon, PlayIcon } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type AnimatedSceneProps = {
  /** Classes of the frame (aspect ratio, border, background). */
  className?: string;
  /** `inverse` for a scene on a dark band. */
  tone?: 'default' | 'inverse';
  children: ReactNode;
};

/** The frame of a looping illustration, with the button that pauses everything inside it (WCAG 2.2.2). */
export function AnimatedScene({ className, tone = 'default', children }: AnimatedSceneProps) {
  const { t } = useTranslation('site');
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className={cn('relative w-full overflow-clip rounded-lg border', className)}>
      <div className={cn('size-full', isPaused && '**:motion-paused')}>{children}</div>
      <Button
        variant={tone === 'inverse' ? 'inverse-outline' : 'outline'}
        size="icon"
        className="absolute top-3 right-3 rounded-full motion-reduce:hidden"
        aria-label={isPaused ? t('home.scene.play') : t('home.scene.pause')}
        onClick={() => {
          setIsPaused((paused) => !paused);
        }}
      >
        {isPaused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
      </Button>
    </div>
  );
}
