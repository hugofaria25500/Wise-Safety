---
name: log-session
description: Add an entry to the session log (docs/sessions.md) summarizing what this session did, decided and left open. Use at the end of a working session, or when the user asks to log, summarize or record the session.
---

# Log the session

The log is the shared memory between sessions. Anyone starting later reads it to know where things stand.

## Steps
1. Read the top of `docs/sessions.md` (format) and its latest entry.
2. Collect the facts of this session: `git log --format='%ad %s' --date=short` since the last entry, the PRs merged, the test results you actually saw, and what the user decided or asked for later.
3. Write the entry **at the top** (newest first), headed `## YYYY-MM-DD — short title`. Same day and topic as the latest entry: extend it instead of adding one.
   - **Done**: what shipped, with PR numbers.
   - **Decisions**: choices made and why, including user preferences.
   - **Open**: what is left, known gaps, what to test by hand.
4. Keep it about 10 lines. Link PRs, specs and ADRs; don't copy them. No secrets or personal data.
5. If a feature spec or ADR is out of date because of the session, update it or list it under **Open**.
6. Commit as `docs(sessions): log <date>` (on a branch, like any change).
