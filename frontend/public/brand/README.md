# Brand assets (placeholders)

Placeholders until WiseSafety provides its real material ([public-website spec §10](../../../docs/features/public-website.md)). Swap the files here; components don't need to change.

| File                        | Use                                            | Notes                                               |
| --------------------------- | ---------------------------------------------- | --------------------------------------------------- |
| `og-image.png`              | Link preview on LinkedIn, WhatsApp… (1200×630) | Generated from the placeholder wordmark and colours |
| `photos/<key>-<width>.webp` | Photos of the public site                      | Stock photos, see [CREDITS.md](CREDITS.md)          |

The logo is the text wordmark in `src/components/Wordmark.tsx`; the colours are the tokens in `src/styles/globals.css`.

## Replacing a photo

1. Export the new photo as WebP (quality ~70) at the widths listed for its key in `src/features/site/photos.ts`, named `<key>-<width>.webp`.
2. If its proportions change, update `width` and `height` there (they stop the page from jumping while it loads).
3. Update the description in `photos.<key>` of `src/i18n/locales/*/site.json` and the row in `CREDITS.md`.
