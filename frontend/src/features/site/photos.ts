/**
 * Photos of the public site (files in public/brand/photos, credits in public/brand/CREDITS.md).
 * Each photo is saved at several widths as `<key>-<width>.webp`; the browser picks the smallest
 * one that fills its slot. Stock photos are placeholders until WiseSafety provides its own.
 */
export const SITE_PHOTOS = {
  hero: { widths: [1024, 1600, 2400], width: 2400, height: 3200 },
  events: { widths: [640, 1024, 1600], width: 1600, height: 1067 },
  buildings: { widths: [640, 1024, 1600], width: 1600, height: 1067 },
  principles: { widths: [640, 1024, 1600], width: 1600, height: 900 },
  academy: { widths: [640, 1024, 1600], width: 1600, height: 900 },
  sintra: { widths: [640, 1024, 1600], width: 1600, height: 2000 },
} as const;

export type SitePhotoKey = keyof typeof SITE_PHOTOS;

const photoUrl = (key: SitePhotoKey, width: number) => `/brand/photos/${key}-${width}.webp`;

/** `src` (largest file) and `srcSet` for an <img>. */
export function photoSources(key: SitePhotoKey) {
  const { widths, width } = SITE_PHOTOS[key];
  return {
    src: photoUrl(key, width),
    srcSet: widths.map((w) => `${photoUrl(key, w)} ${w}w`).join(', '),
  };
}
