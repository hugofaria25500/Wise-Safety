import { useTranslation } from 'react-i18next';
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

/** A responsive photo of the public site, described in the visitor's language. */
export function SitePhoto({ photo, sizes, className, isPriority = false }: SitePhotoProps) {
  const { t } = useTranslation('site');
  const { width, height } = SITE_PHOTOS[photo];

  return (
    <img
      {...photoSources(photo)}
      sizes={sizes}
      width={width}
      height={height}
      alt={t(`photos.${photo}`)}
      loading={isPriority ? 'eager' : 'lazy'}
      fetchPriority={isPriority ? 'high' : 'auto'}
      decoding="async"
      className={cn('object-cover', className)}
    />
  );
}
