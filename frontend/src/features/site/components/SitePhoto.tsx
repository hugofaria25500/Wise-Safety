import { cn } from '@/lib/utils';
import { SITE_PHOTOS, type SitePhotoKey, photoSources } from '../photos';

type SitePhotoProps = {
  photo: SitePhotoKey;
  /** Width of the slot, so the browser downloads the right file (`(min-width: 1024px) 50vw, 100vw`). */
  sizes: string;
  className?: string;
  /** The photo at the top of the page: load it first instead of lazily. */
  isPriority?: boolean;
};

/** A responsive, decorative photo of the public site (a background under text: screen readers skip it). */
export function SitePhoto({ photo, sizes, className, isPriority = false }: SitePhotoProps) {
  const { width, height } = SITE_PHOTOS[photo];

  return (
    <img
      {...photoSources(photo)}
      sizes={sizes}
      width={width}
      height={height}
      alt=""
      loading={isPriority ? 'eager' : 'lazy'}
      fetchPriority={isPriority ? 'high' : 'auto'}
      decoding="async"
      className={cn('object-cover', className)}
    />
  );
}
