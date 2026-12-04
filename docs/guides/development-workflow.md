# Development workflow

How a change goes from idea to `main`. The same process applies whether you code by hand or with Claude.

## Building a feature

```
 1. Spec        docs/features/<feature>.md   (what & why)
 2. Plan        list of files per layer       (how)
 3. ⛔ Approval  you say "go"
 4. Code        DB → backend → API client → frontend, with tests
 5. Verify      tests + lint + run the app
 6. Review      code-reviewer (+ security-reviewer if sensitive)
 7. PR          CI green → squash-merge
```

With Claude: `/new-feature <description>` runs this whole flow and stops at step 3 for your approval.

### Order of implementation
1. **Migration** — the table/columns (`backend/src/main/resources/db/migration/`).
2. **Backend** — entity → repository → DTOs → mapper → service → controller, plus tests.
3. **API client** — `cd frontend && pnpm api:generate` (types and hooks are generated from the backend).
4. **Frontend** — Zod schema → hooks → components → pages → routes → translations, plus tests.
5. **E2E** — only if it is a critical user journey.

Copy the shape of the closest existing feature (today `user` + `auth`; `organization` becomes the reference once it exists). The target structure per layer is in `.claude/rules/`.

## Fixing a bug

```
1. Reproduce          exact steps, expected vs actual
2. Failing test       proves the bug exists
3. Root cause         why it happens (not just where)
4. Minimal fix        only what's needed
5. Verify             new test passes, suite passes
```

With Claude: `/fix-bug <description>`.

## Making a technical decision
New library, new pattern, changing a rule → write an ADR first (`/new-adr`). Small, reversible choices inside the existing rules don't need one.

## Git in practice

```bash
git switch main && git pull
git switch -c feat/project-archiving

# ... work, commit in small steps
git commit -m "feat(project): add archive endpoint"
git commit -m "feat(project): add archive button to project page"

git push -u origin feat/project-archiving   # then open the PR
```

- Commit format: `type(scope): summary` → see [.claude/rules/git.md](../../.claude/rules/git.md).
- Before pushing, run the checks of the area you changed (see the commands in [CLAUDE.md](../../CLAUDE.md)); CI runs them all on the PR.
- The PR template has the checklist. CI must be green to merge. Squash-merge into `main`.

## Definition of done
- [ ] Behaves as the spec says
- [ ] Tests at each layer, passing
- [ ] Lint / format / typecheck passing
- [ ] Translations in `pt-PT` and `en`
- [ ] Docs updated if something changed for other developers
- [ ] Reviewed
