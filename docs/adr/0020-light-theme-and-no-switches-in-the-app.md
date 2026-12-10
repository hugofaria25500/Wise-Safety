# ADR 0020 — Light theme only, and no theme or language switch in the app

- **Status:** Superseded by [ADR 0021](0021-theme-and-language-switches-in-the-app.md)
- **Date:** 2026-12-10

## Context
The app had a light and a dark theme, with a switch in the header, and a language switch (pt-PT / en). The public site was already always light. The owner found the switches and the dark look confusing next to the light public site, and asked to remove them. Trainees and staff use the app in Portuguese; the public site keeps its PT / EN links for international visitors.

This replaces the "dark mode" extra of [ADR 0001](0001-baseline-stack-and-conventions.md).

## Options considered
### Option A — Keep both themes and the switches
- ✅ Users choose.
- ❌ Two looks to design and check for every screen. The dark app clashes with the light public site.

### Option B — Light only, no switches; language follows the public site
- ✅ One look everywhere, closer to the public site. Less code (no theme store, no dark tokens).
- ❌ People who prefer dark lose it. Changing the app's language means using the public site's links.

## Decision
We choose **Option B**:
- One light palette (the soft blue-grey tones the public site already used) for the site, the login pages and the signed-in app. The dark tokens, the theme store and the theme switch are removed.
- The signed-in app has no language switch. It follows the language chosen on the public site (its PT / EN links), or else the browser's language. i18n stays: every text still goes through the `pt-PT` and `en` files.

## Consequences
- Easier: one palette to design and check; the app looks like the public site.
- The `dark` Tailwind variant stays on the class strategy, so the `dark:` classes in shadcn/ui components never apply.
- Rules updated: [frontend-styling.md](../../.claude/rules/frontend-styling.md) (Theme and language).
