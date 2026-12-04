# Starting a new project from this boilerplate

A checklist from "empty idea" to "first feature merged". About 30 minutes.

## 1. Create the repository
Use the GitHub template (no history from the boilerplate):

```bash
gh repo create my-project --template hugofaria25500/AI-Project-Boilerplate --private --clone
cd my-project
```

## 2. Make it yours
```bash
claude
> /init-project my-project com.mycompany.myproject
```
The skill renames the Java package, Maven/npm names, Docker project, brand color and docs, and asks whether to keep the `project` reference feature. It verifies everything at the end.

**Tip:** keep `project` until your first real feature is done: it's the example Claude (and you) copy from.

## 3. Configure GitHub (settings are not copied from a template)
Replace `OWNER/REPO`:

```bash
# Alerts when a dependency gets a known vulnerability (CVE)
gh api -X PUT repos/OWNER/REPO/vulnerability-alerts

# main only accepts pull requests whose CI is green
gh api -X PUT repos/OWNER/REPO/branches/main/protection --input - <<'EOF'
{
  "required_status_checks": { "strict": true, "contexts": ["changes", "backend", "frontend", "e2e", "security"] },
  "enforce_admins": true,
  "required_pull_request_reviews": null,
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
EOF

# Squash-merge only, and delete branches after merge (matches .claude/rules/git.md)
gh repo edit OWNER/REPO --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge
```
Branch protection on **private** repositories needs a paid GitHub plan (Pro/Team). On the free plan, keep the rule by discipline: merge only with green CI.

## 4. Before the first feature
- [ ] `docker compose up --build` works and you can log in (demo@example.com / Password123!)
- [ ] Write down what the product is in `README.md` (two sentences are enough)
- [ ] Set the real brand color and app name if `/init-project` didn't
- [ ] Decide production hosting and write an ADR (`/new-adr`) — the images are ready ([Docker guide](docker.md#production))

## 5. Build features the boilerplate way
```
> /new-feature <what you want, in plain words>
```
Claude writes the spec (`docs/features/`) and a plan, then **stops for your approval**. Read the spec carefully: it's the cheapest moment to change your mind.

| Do | Why |
|---|---|
| One feature per branch and PR, small (< ~400 lines) | Easy to review, easy to revert |
| Read the spec and plan before saying "go" | Fixing a spec costs minutes; fixing code costs hours |
| Ask for `code-reviewer` (and `security-reviewer` for auth/user data) before merging | A second pair of eyes, even an AI one, catches a lot |
| Click through the feature yourself in the browser | Tests prove what they cover — you find what they don't (see the i18n lesson in [How it works](how-it-works.md#18-lessons-from-real-bugs)) |
| Bugs: `/fix-bug` — failing test first | The bug can never come back silently |
| New library or pattern: `/new-adr` first | Future you will want to know why |

## 6. Keep it healthy
- **Dependabot PRs** arrive weekly: merge the green ones; read the changelog for majors.
- **Pinned tools** (TypeScript 6, ESLint 9): revisit when their plugins support new majors ([ADR 0003](../adr/0003-frontend-api-contract-and-tooling.md)).
- **Rules drift:** when you find yourself correcting Claude for the same thing twice, add it to `.claude/rules/` or `CLAUDE.md`.
- **Improve the boilerplate too:** a fix that every project would want (a bug, a better rule) belongs back in this repo, so the next project starts better.
