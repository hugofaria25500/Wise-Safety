# ADR 0019 — No pause button for decorative motion

- **Status:** Accepted
- **Date:** 2026-12-10

## Context
The public site has decorative animations that loop for as long as the page is open: the safety icons rising in the hero, the rotating rings and the two illustrated scenes. WCAG 2.2.2 (Pause, Stop, Hide) asks for a way to pause anything that moves for more than 5 seconds, so we had added pause buttons that stopped them all. The product owner finds the buttons visually noisy and wants the animation to just run.

## Options considered
### Option A — Keep the pause buttons
- ✅ Meets WCAG 2.2.2 in full.
- ❌ Extra buttons over the hero and the scenes that the owner does not want.

### Option B — Remove the buttons, keep `prefers-reduced-motion`
- ✅ Cleaner design; less code (no shared store).
- ✅ Visitors who are sensitive to motion are still covered by their system setting: every decoration stops.
- ❌ Visitors who cannot change that setting have no way to stop the motion. This is a deviation from WCAG 2.2.2 for purely decorative content.

## Decision
We choose **B** for decorative motion: no pause button, but everything stops with `prefers-reduced-motion`. The decorations are `aria-hidden`, carry no information and sit away from the reading text.
Content that moves (the client-names wall and the testimonials carousel) keeps its pause button.

## Consequences
- `useMotionStore` and `AnimatedScene` are removed; the rules in [frontend-styling.md](../../.claude/rules/frontend-styling.md) are updated.
- New decorative motion must be slow, away from text and stop with reduced motion. If an accessibility audit requires WCAG 2.2.2 in full, restore the buttons (the git history has them).
