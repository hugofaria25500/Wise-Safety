/**
 * Photos of the public site (files in public/brand/photos, credits in public/brand/CREDITS.md).
 * Each photo is saved at several widths as `<key>-<width>.webp`; the browser picks the smallest
 * one that fills its slot. Stock photos are placeholders until WiseSafety provides its own.
 */
const PANEL = { widths: [640, 960], width: 960, height: 1280 } as const;

export const SITE_PHOTOS = {
  // The five panels of the hero montage (portrait crops, in display order).
  'montage-1': PANEL,
  'montage-2': PANEL,
  'montage-3': PANEL,
  'montage-4': PANEL,
  'montage-5': PANEL,
} as const;

export type SitePhotoKey = keyof typeof SITE_PHOTOS;

const photoUrl = (name: string, width: number) => `/brand/photos/${name}-${width}.webp`;

/** `src` (largest file) and `srcSet` for an <img>. */
export function photoSources(key: SitePhotoKey) {
  const { widths, width } = SITE_PHOTOS[key];
  return {
    src: photoUrl(key, width),
    srcSet: widths.map((w) => `${photoUrl(key, w)} ${w}w`).join(', '),
  };
}
