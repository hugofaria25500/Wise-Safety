import { PauseIcon, PlayIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * A soft glaze over the hero photo: blurred patches of the logo's blue and green drift slowly, and a
 * faint band of light sweeps across now and then. It loops for as long as the page is open, so it
 * comes with a pause button (WCAG 2.2.2) and stands still with reduced motion. Goes inside a
 * `relative` hero; the glaze sits over the photo and behind the text.
 */
export function HeroGlaze() {
  const { t } = useTranslation('site');
  const [isPaused, setIsPaused] = useState(false);

  return (
    <>
      <div
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 overflow-hidden mix-blend-screen',
          isPaused && '**:motion-paused',
        )}
        aria-hidden
      >
        <div className="absolute -top-24 -left-24 size-96 animate-glaze-a rounded-full bg-logo-blue/45 blur-3xl md:size-160" />
        <div className="absolute top-1/4 -right-32 size-96 animate-glaze-b rounded-full bg-logo-green/30 blur-3xl md:size-160" />
        <div className="absolute -bottom-32 left-1/3 size-80 animate-glaze-c rounded-full bg-logo-blue/40 blur-3xl md:size-128" />
        <div className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 animate-glaze-sheen bg-linear-to-r from-transparent via-inverse-foreground/15 to-transparent" />
      </div>
      <Button
        variant="inverse-outline"
        size="icon"
        className="absolute right-6 bottom-6 rounded-full motion-reduce:hidden md:right-22 lg:right-24"
        aria-label={isPaused ? t('home.scene.play') : t('home.scene.pause')}
        onClick={() => {
          setIsPaused((paused) => !paused);
        }}
      >
        {isPaused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
      </Button>
    </>
  );
}
