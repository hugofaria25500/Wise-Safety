/**
 * Photos of the public site (files in public/brand/photos, credits in public/brand/CREDITS.md).
 * Each photo is saved at several widths as `<key>-<width>.webp`; the browser picks the smallest
 * one that fills its slot. Stock photos are placeholders until WiseSafety provides its own.
 */
export const SITE_PHOTOS = {
  // Landscape crop for wide screens, the full portrait photo below the `md` breakpoint.
  hero: {
    widths: [1024, 1600, 2400],
    width: 2400,
    height: 1500,
    narrow: { widths: [640, 1024], width: 1024, height: 1365 },
  },
  events: { widths: [640, 1024, 1600], width: 1600, height: 1067 },
  buildings: { widths: [640, 1024, 1600], width: 1600, height: 1067 },
  principles: { widths: [640, 1024, 1600], width: 1600, height: 900 },
  academy: { widths: [640, 1024, 1600], width: 1600, height: 900 },
  sintra: { widths: [640, 1024, 1600], width: 1600, height: 2000 },
} as const;

export type SitePhotoKey = keyof typeof SITE_PHOTOS;

/** Screens narrower than this get a photo's `narrow` version, if it has one (Tailwind `md`). */
export const NARROW_MEDIA = '(max-width: 767px)';

const photoUrl = (name: string, width: number) => `/brand/photos/${name}-${width}.webp`;

const srcSet = (name: string, widths: readonly number[]) =>
  widths.map((w) => `${photoUrl(name, w)} ${w}w`).join(', ');

/** `src` (largest file) and `srcSet` for an <img>. */
export function photoSources(key: SitePhotoKey) {
  const { widths, width } = SITE_PHOTOS[key];
  return { src: photoUrl(key, width), srcSet: srcSet(key, widths) };
}

/** `srcSet` and size of a photo's version for narrow screens, or undefined if it has none. */
export function narrowPhotoSources(key: SitePhotoKey) {
  const photo = SITE_PHOTOS[key];
  if (!('narrow' in photo)) return undefined;
  const { widths, width, height } = photo.narrow;
  return { srcSet: srcSet(`${key}-narrow`, widths), width, height };
}
