---
paths:
  - "frontend/**"
---

# Styling & design system rules

The design system lives in **tokens** (CSS variables in `frontend/src/styles/globals.css`, exposed to Tailwind via `@theme`).
To rebrand a project, change the tokens — never hunt for hardcoded values in components.

## Golden rule

**No hardcoded design values in components.** No hex colors, no `px` values, no arbitrary Tailwind values (`w-[37px]`, `text-[#333]`), no inline styles. If a value is missing, add a token.

## Colors (semantic tokens)

Use the **semantic** name, never the raw palette (`bg-primary`, not `bg-indigo-600`). Values are OKLCH in `globals.css`, with the Tailwind color they come from in a comment.

| Token                                                                                              | Use for                                                                                                                             |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `background` / `foreground`                                                                        | Page background / default text                                                                                                      |
| `card` / `card-foreground`                                                                         | Surfaces (cards, panels)                                                                                                            |
| `muted` / `muted-foreground`                                                                       | Subtle backgrounds, secondary text                                                                                                  |
| `primary` / `primary-foreground`                                                                   | Main actions, brand (the logo blue, deepened)                                                                                       |
| `highlight`                                                                                        | The logo green, for small labels, icons and details on light backgrounds (text-safe)                                                |
| `secondary` / `secondary-foreground`                                                               | Secondary actions                                                                                                                   |
| `accent` / `accent-foreground`                                                                     | Hover/selected states                                                                                                               |
| `destructive` / `destructive-foreground`                                                           | Delete, errors                                                                                                                      |
| `success`, `warning`, `info` (+ `-foreground`)                                                     | Status messages and badges                                                                                                          |
| `border`, `input`, `ring`                                                                          | Borders, input borders, focus ring                                                                                                  |
| `inverse` / `inverse-foreground` / `inverse-muted-foreground` / `inverse-primary` / `inverse-ring` | Dark areas of the public site (hero, training panel, footer)                                                                        |
| `logo-green` / `logo-blue` / `logo-lime` / `logo-ink` / `logo-paper`                               | Exact logo colours: only for `BrandMark` and decorative brand details (the footer's gradient line, the login glows), never for text |

Base palette: soft **blue-grey** neutrals (a calm page, near-white cards) + the two logo colours (blue `primary`, green `highlight`). Every token has a light and a dark value (`.dark` class on `<html>`, see Theme).
Status badges: `<Badge variant="success" | "warning" | "secondary" | "destructive">`.

## Typography

- **UI font:** Inter (variable). **Code/numbers in tables:** JetBrains Mono. **Public site headings:** Source Serif 4. All self-hosted via `@fontsource-variable` (no external font requests).
- Use only this scale (Tailwind defaults):

| Use                | Class                                                            |
| ------------------ | ---------------------------------------------------------------- |
| Page title (h1)    | `text-2xl font-semibold tracking-tight` (mobile) → `md:text-3xl` |
| Section title (h2) | `text-xl font-semibold tracking-tight`                           |
| Card title (h3)    | `text-lg font-medium`                                            |
| Body               | `text-sm` (app UI default) / `text-base` (long reading)          |
| Secondary / helper | `text-sm text-muted-foreground`                                  |
| Caption / labels   | `text-xs font-medium`                                            |

- **Public site** (`features/site`) uses a larger marketing scale: hero h1 `text-4xl sm:text-5xl lg:text-6xl`, section h2 `text-3xl md:text-4xl`, leads `text-lg`. Headings use the serif (`font-serif font-normal`, Source Serif 4); body text stays Inter. Sections start with a `SiteEyebrow`. Between the hero and the footer, a coloured section (`muted` or `inverse`) is an inset panel (`mx-3 rounded-panel md:mx-4`), never a full-width band or a gradient between sections. The panels themselves carry a soft logo-colour gradient: `panel-gradient` (light: pale green corner to pale blue, over `muted`) and `panel-gradient-dark` (steel blue deepening towards the logo blue), and the hero ends in a thin green-to-blue line. Every public page starts with a dark `bg-inverse` hero (a photo under a steel-blue gradient) below the fixed header.
- **Photos** (public site only): `<SitePhoto photo="key" sizes="..." />`, registered in `features/site/photos.ts`, files in `public/brand/photos/`, credit in `public/brand/CREDITS.md`. Photos are decorative (`alt=""`). Today only the home hero uses photos (a montage of five, `HeroMontage`); the other home sections use our own SVG illustrations (see Motion).
- Weights: 400 (normal), 500 (medium), 600 (semibold). Avoid 700+ in UI.
- One `h1` per page. Heading levels never skip (h1 → h2 → h3).
- Numbers in tables: `tabular-nums`.

## Spacing & layout

- **4px grid** — Tailwind spacing scale only (`p-4` = 16px). Common steps: `1, 2, 3, 4, 6, 8, 12, 16`.
- Prefer `gap-*` on flex/grid over margins between siblings.
- Page container: `mx-auto max-w-7xl px-4 md:px-6 lg:px-8`. Vertical page rhythm: `space-y-6`.
- Mobile-first: base classes for mobile, then `sm: md: lg: xl:`.

## Shape & depth

- Radius tokens: `rounded-sm` (badges), `rounded-md` (inputs, buttons), `rounded-lg` (cards, dialogs), `rounded-panel` (public-site section panels). Base `--radius: 0.5rem`.
- Shadows: subtle only — `shadow-xs` (inputs), `shadow-sm` (cards), `shadow-lg` (popovers/dialogs).
- Borders: `border` with `border-border` token, 1px.

## Components

- Use **shadcn/ui** primitives from `components/ui/`. Add new ones with `pnpm dlx shadcn@latest add <name>`.
- Need a variant? Extend the component's `cva` variants — don't fork the component or override with one-off classes everywhere.
- Icons: **lucide-react**, sized `size-4` (inline) or `size-5` (standalone). Decorative icons get `aria-hidden`.
- Feedback: toasts (sonner) for async results; inline messages for form errors; dialogs only for confirmation of destructive actions.

## Motion

- Short and purposeful: `transition-colors` / `duration-150`–`200`. No animation longer than 300ms in UI.
- Respect `prefers-reduced-motion` (`motion-safe:` / `motion-reduce:`).
- **Public site exception** (marketing pages only): `animate-reveal` (scroll-driven fade-up of each home section below the hero, CSS only), slower `duration-500`–`1000` `ease-out` transitions, `animate-marquee` (client names) and the testimonials carousel (`useCarousel`). Each one stops with reduced motion. The looping decorations of the public site (hero icons, rings, scenes) have no pause button, by decision ([ADR 0019](../../docs/adr/0019-no-pause-button-for-decorative-motion.md)); the content that moves (client names, testimonials carousel) keeps its own.
  - Home page entrance and scroll motion (all CSS in `globals.css` except the counter): `animate-hero-in` + `hero-delay-*` (staggered fade-up, once), `animate-nudge` (scroll hint, 3 times), `animate-parallax-slow` (`DecorativeRings` drift with the scroll), `draw-path` + `animate-draw` (service line drawings redraw on hover) and `CountUp` (figures count up once in view). They run once or follow the scroll, so they need no pause button; each stops with reduced motion.
  - Illustrations are our own SVG (`ServiceIllustration`, `CommitmentIllustration`, `TrainingIllustration`): theme tokens for strokes and fills (`stroke-primary`, `fill-highlight`, `stroke-inverse-primary`...), `aria-hidden`. No stock illustrations.
  - Scroll-driven effects for cards and rules (CSS in `globals.css`, they play while the element crosses the screen, so they need no pause button): `scroll-pop`, `scroll-grow-x` / `scroll-grow-y`, and `scroll-delay-1..3` to stagger a row. Without scroll-timeline support everything just shows. Wrappers around them use `overflow-clip`, never `overflow-hidden` (it would freeze the timeline).
  - Looping illustrations run on their own, whether or not the visitor scrolls: `loop-draw` (+ `draw-path`, SVG paths with `pathLength="1"`), `loop-pop`, `loop-ripple`, `loop-delay-1..3` (10 s cycle: draw in, rest, wipe out). They stop with reduced motion and have no pause button (ADR 0019).
  - Hero: `animate-rise-slow|mid|fast` + `rise-delay-1..4` (`HeroFloatingIcons`: twelve outline safety icons rise from the bottom to the top of the hero, swaying; hidden with reduced motion). `DecorativeRings` turn with `animate-orbit` / `animate-orbit-reverse`.

## Theme and language

- **Light and dark** ([ADR 0021](../../docs/adr/0021-theme-and-language-switches-in-the-app.md)): the login pages and the signed-in app follow the theme chosen (light, dark or the system's), stored in the Zustand theme store and applied as the `.dark` class on `<html>`. Every screen must work in both.
- **The public site (`/pt`, `/en`) is always light**, whatever the theme chosen (`useForceLightTheme` in its layout); its dark bands (hero, Formação, footer) use the `inverse` tokens.
- Never use `dark:` with raw colours: semantic tokens already switch. `dark:` only for rare exceptions.
- **Language:** PT / EN, remembered by i18next. The public site's PT / EN links and the app's switch change the same preference.
- Both switches are **discreet**: small buttons (`ThemeSwitcher`, `LanguageSwitcher`, in `PreferencesBar`) at the foot of the sidebar and in the bottom corner of the login pages. Never in a header or a prominent place.

## App shell (signed-in pages)

- `AppShell` (`app/layouts/`): a sidebar from the top to the bottom of the screen (`bg-card`, `border-r`, a thin logo-colour line on top) with the logo, the area's navigation, the signed-in person with the sign-out button and, under it, the language and theme switches; the page sits beside it in the page container. On small screens the sidebar folds into a menu under a top bar.
- Each role has its own area and its own sidebar: trainees `/formacao` (`TrainingSidebar`), staff `/admin` (`AdminLayout`). Neither links to the other.
- Sidebar entries use `sidebarLinkClass` (the brand's blue wash on the current page). Plain list, never boxed in a card.

## Accessibility (WCAG 2.2 AA — mandatory)

- Text contrast ≥ 4.5:1 (≥ 3:1 for large text and UI borders). Tokens are chosen to pass; don't lower opacity on text.
- Everything works with keyboard only. Visible focus: `focus-visible:ring-2 ring-ring ring-offset-2` (built into ui components).
- Semantic HTML first: `<button>` for actions, `<a>` for navigation, `<label>` for inputs, landmarks (`header`, `nav`, `main`).
- Every input has a label; errors linked with `aria-describedby`; icon-only buttons have `aria-label`.
- Touch targets ≥ 24×24px (prefer 40px for primary actions).
- Images: meaningful `alt`, or `alt=""` if decorative.

## i18n

- All visible text via `t('namespace:key')` (i18next). Namespaces per feature (`organizations`, `auth`, `common`).
- Keys in dot.case describing meaning: `organizations:list.emptyTitle`.
- Add every key to **both** `pt-PT` and `en` files in the same change.
- Dates, numbers and currency via `Intl` formatters in `lib/format.ts` (locale-aware), never manual string building.
