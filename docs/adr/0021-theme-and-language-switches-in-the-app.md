# ADR 0021 — Theme and language switches in the app, kept discreet

- **Status:** Accepted
- **Date:** 2026-12-10
- **Supersedes:** [ADR 0020](0020-light-theme-and-no-switches-in-the-app.md)

## Context
ADR 0020 made the whole product light only and removed the theme and language switches from the app. After seeing the result, the owner asked for both back, as long as they stay discreet: at the foot of the sidebar in the signed-in app, and on the login pages. The public site stays light for now; the owner will decide about it later.

## Options considered
### Option A — Keep ADR 0020 (light only, no switches)
- ✅ One look to design and check.
- ❌ Not what the owner wants now. People who prefer dark, or English, can't choose in the app.

### Option B — Bring back the old header menus (dropdowns at the top right)
- ✅ The code existed before.
- ❌ Prominent, which the owner didn't want, and the app no longer has a header.

### Option C — Small buttons at the foot of the sidebar and in a corner of the login pages
- ✅ Discreet, one click, no menu to open. Same place in both areas.
- ❌ Two looks to design and check again (light and dark).

## Decision
We choose **Option C**:
- The login pages and the signed-in app (trainee and admin areas) offer the **theme** (light, dark or the system's) and the **language** (PT / EN) as small buttons: in the sidebar under the signed-in person, and in the bottom corner of the login pages.
- The choices are remembered in the browser (the theme in the theme store, the language by i18next). The public site's PT / EN links change the same language preference.
- The **public site stays light**, whatever the theme chosen, until the owner decides otherwise.
- The dark tokens come back, in a deep blue-grey that matches the light tones.

## Consequences
- Every screen of the app must work in light and dark again (tokens only; `dark:` only for rare exceptions).
- The public site keeps forcing light (`useForceLightTheme` in its layout).
- Rules updated: [frontend-styling.md](../../.claude/rules/frontend-styling.md) (Theme and language, App shell).
