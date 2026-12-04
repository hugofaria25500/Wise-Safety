import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import {
  NARROW_MEDIA,
  SITE_PHOTOS,
  type SitePhotoKey,
  narrowPhotoSources,
  photoSources,
} from '../photos';

type SitePhotoProps = {
  photo: SitePhotoKey;
  /** Width of the slot, so the browser downloads the right file (`(min-width: 1024px) 50vw, 100vw`). */
  sizes: string;
  className?: string;
  /** The photo at the top of the page: load it first instead of lazily. */
  isPriority?: boolean;
  /** A background under text: screen readers skip it. */
  isDecorative?: boolean;
};

/** A responsive photo of the public site, described in the visitor's language. */
export function SitePhoto({
  photo,
  sizes,
  className,
  isPriority = false,
  isDecorative = false,
}: SitePhotoProps) {
  const { t } = useTranslation('site');
  const { width, height } = SITE_PHOTOS[photo];
  const narrow = narrowPhotoSources(photo);

  const image = (
    <img
      {...photoSources(photo)}
      sizes={sizes}
      width={width}
      height={height}
      alt={isDecorative ? '' : t(`photos.${photo}`)}
      loading={isPriority ? 'eager' : 'lazy'}
      fetchPriority={isPriority ? 'high' : 'auto'}
      decoding="async"
      className={cn('object-cover', className)}
    />
  );
  if (!narrow) return image;

  // Art direction: a differently cropped file on narrow screens. the <picture> wrapper is made `display: contents`,
  // so the <img> keeps its own layout classes.
  return (
    <picture className="contents">
      <source media={NARROW_MEDIA} sizes={sizes} {...narrow} />
      {image}
    </picture>
  );
}
