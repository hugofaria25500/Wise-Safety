# ADR 0013 — Email templates with Thymeleaf

- **Status:** Accepted
- **Date:** 2026-12-04

## Context
The outbox ([ADR 0007](0007-transactional-email.md)) sends invitations, password resets and contact notifications in `pt-PT` and `en`. They should look like WiseSafety (logo, colors, button) and also have a plain-text part, which mail clients and spam filters expect. User data inside emails (names, links) must be escaped.

## Options considered
### Option A — Thymeleaf (`thymeleaf-spring6`), our own engine for emails only
- ✅ The standard template engine of the Spring ecosystem; version managed by Spring Boot.
- ✅ HTML and TEXT modes, escaping by default, shared layout fragment, translations through Spring's `MessageSource`.
- ❌ A new kind of dependency (template engine).

### Option B — Plain text built in Java with translated messages
- ✅ No dependency.
- ❌ No branding; long emails become string concatenation.

### Option C — `spring-boot-starter-thymeleaf`
- ✅ Zero configuration.
- ❌ Also sets up server-side HTML views for Spring MVC, which this REST API doesn't use.

## Decision
We choose **Option A**: one `SpringTemplateEngine` built in `email/EmailConfig`, used only for email.

- Templates: `resources/templates/email/<name>.html` (HTML) and `<name>.txt` (text), with a shared layout `layout.html`.
- Texts and subjects: `resources/i18n/messages*.properties` (`email.<name>.*` keys), resolved by the recipient's language.

## Consequences
- Adding an email = two template files + message keys in both languages.
- The engine is not exposed to controllers; nothing renders server-side HTML pages.
