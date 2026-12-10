import { cn } from '@/lib/utils';
import type { SitePhotoKey } from '@/features/site/photos';
import { SitePhoto } from '../SitePhoto';

/** Panels left to right, with the entrance delay of each (the middle one comes in first). */
const PANELS: { photo: SitePhotoKey; delay: string; className?: string }[] = [
  { photo: 'montage-1', delay: 'hero-delay-2', className: 'hidden md:block' },
  { photo: 'montage-2', delay: 'hero-delay-1' },
  { photo: 'montage-3', delay: '' },
  { photo: 'montage-4', delay: 'hero-delay-1' },
  { photo: 'montage-5', delay: 'hero-delay-2', className: 'hidden md:block' },
];

/**
 * The hero background: five photos of events and buildings side by side, fading in from the middle.
 * Decorative, and meant to sit under a tinted overlay, which also keeps the text readable.
 */
export function HeroMontage() {
  return (
    <div
      className="absolute inset-0 -z-10 grid grid-cols-3 gap-1 bg-inverse md:grid-cols-5"
      aria-hidden
    >
      {PANELS.map(({ photo, delay, className }) => (
        <div key={photo} className={cn('animate-hero-in overflow-hidden', delay, className)}>
          <SitePhoto
            photo={photo}
            sizes="(min-width: 768px) 20vw, 34vw"
            isPriority={!className}
            className="size-full"
          />
        </div>
      ))}
    </div>
  );
}
