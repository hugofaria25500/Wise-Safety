# Architecture Decision Records (ADRs)

An ADR records **one technical decision**: the context, the options, what we chose and why.
They answer the question *"why is it done this way?"* months later.

## When to write one
- Adding a new kind of library or tool.
- Introducing or changing a pattern or architecture.
- Deviating from a rule in `.claude/rules/`.

Use the `/new-adr` skill or copy [_template.md](_template.md).

## Rules
- Numbered in order, never renumbered or deleted.
- An accepted ADR isn't rewritten — a new ADR **supersedes** it.

## Index
| # | Title | Status |
|---|---|---|
| [0001](0001-baseline-stack-and-conventions.md) | Baseline stack and conventions | Accepted |
| [0002](0002-authentication-with-jwt-and-rotating-refresh-tokens.md) | Authentication with JWT and rotating refresh tokens | Accepted |
| [0003](0003-frontend-api-contract-and-tooling.md) | Frontend API contract, client generation and tooling versions | Accepted |
| [0004](0004-containers-ci-and-git-hooks.md) | Containers, CI, git hooks and E2E | Accepted (partly superseded by 0005) |
| [0005](0005-simplify-boilerplate-tooling.md) | Simplify the boilerplate tooling | Accepted |
| [0006](0006-video-storage-and-delivery.md) | Video storage and delivery (Cloudflare R2 + HLS) | Accepted (local emulator amended by 0012) |
| [0007](0007-transactional-email.md) | Transactional email (Brevo SMTP + outbox) | Accepted |
| [0008](0008-public-website-seo-rendering.md) | Rendering the public website for search engines | Accepted |
| [0009](0009-hosting-dns-and-free-tier-infrastructure.md) | Hosting, DNS and free-tier infrastructure | Accepted |
| [0010](0010-rich-text-editor-for-publications.md) | Rich text editor for publications (Tiptap) | Accepted |
| [0011](0011-project-initialized.md) | Project initialized from the boilerplate | Accepted |
| [0012](0012-rustfs-as-local-s3-store.md) | RustFS as the local S3 store | Accepted |
| [0013](0013-email-templates-with-thymeleaf.md) | Email templates with Thymeleaf | Accepted |
| [0014](0014-csp-nonce-for-framework-mode.md) | A per-request CSP nonce for the router's inline scripts | Accepted |
| [0015](0015-rename-academy-to-formacao.md) | Rename the Academy to "Formação" (Training) | Accepted |
| [0016](0016-training-structure-categories-modules-lessons.md) | Training structure: categories, modules and lessons | Accepted |
| [0017](0017-invitations-email-flag.md) | A flag to switch invitation emails on and off | Accepted |
| [0018](0018-mp4-videos-without-transcoding.md) | MP4 lesson videos without transcoding | Accepted |
| [0019](0019-no-pause-button-for-decorative-motion.md) | No pause button for decorative motion | Accepted |
| [0020](0020-light-theme-and-no-switches-in-the-app.md) | Light theme only, and no theme or language switch in the app | Superseded by 0021 |
| [0021](0021-theme-and-language-switches-in-the-app.md) | Theme and language switches in the app, kept discreet | Accepted |
