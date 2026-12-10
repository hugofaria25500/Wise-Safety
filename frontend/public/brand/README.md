# Brand assets

The logo is real; photos are placeholders until WiseSafety provides its own ([public-website spec §10](../../../docs/features/public-website.md)). Swap the files here; components don't need to change.

| File                        | Use                                            | Notes                                                       |
| --------------------------- | ---------------------------------------------- | ----------------------------------------------------------- |
| `og-image.png`              | Link preview on LinkedIn, WhatsApp… (1200×630) | Rendered from the logo, brand colours and the home headline |
| `photos/<key>-<width>.webp` | Photos of the public site                      | Stock photos, see [CREDITS.md](CREDITS.md)                  |

The logo symbol is redrawn as SVG in `src/components/BrandMark.tsx` (and `public/favicon.svg`), with its exact colours as `--logo-*` tokens in `src/styles/globals.css`. `Wordmark.tsx` puts it next to the name. If those colours change, update `favicon.svg` and regenerate `og-image.png` too: both copy them.

## Replacing a photo

1. Export the new photo as WebP (quality ~70) at the widths listed for its key in `src/features/site/photos.ts`, named `<key>-<width>.webp`.
2. If its proportions change, update `width` and `height` there (they stop the page from jumping while it loads).
3. Update the description in `photos.<key>` of `src/i18n/locales/*/site.json` and the row in `CREDITS.md`.
