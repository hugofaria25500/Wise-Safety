# Brand assets

The logo is real. The home page uses no photos: its hero and sections are our own SVG and CSS. If WiseSafety provides photos later, add them as responsive WebP files (`srcset`, explicit `width` and `height`) and credit their source in a `CREDITS.md` here.

| File           | Use                                            | Notes                                                       |
| -------------- | ---------------------------------------------- | ----------------------------------------------------------- |
| `og-image.png` | Link preview on LinkedIn, WhatsApp… (1200×630) | Rendered from the logo, brand colours and the home headline |

The logo symbol is redrawn as SVG in `src/components/BrandMark.tsx` (and `public/favicon.svg`), with its exact colours as `--logo-*` tokens in `src/styles/globals.css`. `Wordmark.tsx` puts it next to the name. If those colours change, update `favicon.svg` and regenerate `og-image.png` too: both copy them.
