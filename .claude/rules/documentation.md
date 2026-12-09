# Documentation rules

Docs are part of the change, not an afterthought. Keep them **short, simple and current**.

## What to write, when
| Situation | Document | Where |
|---|---|---|
| New feature | Feature spec (before coding) | `docs/features/<feature>.md` (from `_template.md`) |
| Technical decision (new library, pattern, infra change, deviation from a rule) | ADR | `docs/adr/NNNN-title.md` (from `_template.md`) |
| Setup or command changed | Update guide | `README.md` / `docs/guides/` |
| New rule or convention | Update the rule | `.claude/rules/*.md` |
| Public API changed | OpenAPI annotations | Controller code (spec is generated) |
| Non-obvious code | A "why" comment | In the code |
| End of a work session | Session log entry (done, decisions, open) | `docs/sessions.md` (`/log-session`) |

## ADRs
- Numbered sequentially (`0002-...`), never renumbered or deleted.
- An accepted ADR is not edited for new decisions: write a new ADR that **supersedes** it and set the old status to `Superseded by NNNN`.

## Feature specs
- Written before implementation and approved by a human.
- Updated if the implementation changes the agreed behavior.
- Mark status: `Draft` → `Approved` → `Implemented`.

## Style
- Plain English, short sentences, active voice. Write for someone new to the project.
- Lead with what the reader needs to do; explain the why briefly.
- Prefer tables, lists and short code examples over long paragraphs.
- Use relative links between docs. No duplicated content — link to the source of truth instead.
- Commands must be copy-pasteable and tested.
