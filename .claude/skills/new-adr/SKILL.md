---
name: new-adr
description: Write an Architecture Decision Record for a technical decision (new library, pattern, infrastructure, deviation from a rule). Use when the user or a plan introduces a decision not covered by existing ADRs.
argument-hint: <decision title>
---

# New ADR

Decision: **$ARGUMENTS**

1. List `docs/adr/` and take the next number (4 digits: `0002`, `0003`...).
2. Copy `docs/adr/_template.md` to `docs/adr/NNNN-<kebab-case-title>.md`.
3. Fill it in simple English:
   - **Context:** the problem and constraints.
   - **Options considered:** at least two, with pros/cons.
   - **Decision:** what was chosen and why.
   - **Consequences:** what gets easier, what gets harder, follow-up work.
4. Status `Proposed` until the user approves, then `Accepted`.
5. If it replaces an older ADR, set the old one's status to `Superseded by NNNN` (only the status line changes).
6. If the decision changes a rule, update the matching `.claude/rules/*.md` file in the same change.
7. Add it to the list in `docs/adr/README.md`.
