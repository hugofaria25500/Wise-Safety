---
name: new-component
description: Create a new React UI component (shared or feature-level) using shadcn/ui, design tokens, i18n, accessibility and a test. Use when the user asks for a new component or reusable UI piece.
argument-hint: <ComponentName> [feature]
---

# New React component

Component: **$ARGUMENTS**

1. Decide the location:
   - Used by one feature → `frontend/src/features/<feature>/components/`
   - Shared across features → `frontend/src/components/`
   - Primitive (button, input, dialog...) → install from shadcn: `pnpm dlx shadcn@latest add <name>` into `components/ui/`.
2. Check whether something similar already exists (`components/`, `components/ui/`). Extend instead of duplicating.
3. Write `<ComponentName>.tsx`:
   - Typed props (`type <ComponentName>Props`), named export, function component.
   - Tailwind with **semantic tokens only** (`bg-card`, `text-muted-foreground`), `cn()` for conditional classes, variants via `cva` if it has variants.
   - Text via `useTranslation()`; add keys to `pt-PT` and `en`.
   - Accessible: semantic elements, labels, `aria-*` for icon-only buttons, keyboard support, visible focus.
   - Mobile-first (the app is light only, ADR 0020).
4. Write `<ComponentName>.test.tsx` (Testing Library, query by role/label): renders, main interaction, edge state.
5. Run `pnpm lint && pnpm typecheck && pnpm test`.
