---
name: github-workflow-standard
description: Enforce a consistent GitHub workflow across all repositories for pulling, pushing, branching, Conventional Commits, pull requests, semantic version tagging/pinning, cross-repo API ordering, and pre-PR quality gates. Use whenever pulling or pushing code, creating branches, writing commits, opening pull requests, tagging or pinning releases, or coordinating backend-to-frontend changes.
---

# GitHub Workflow Standard

A universal GitHub engineering workflow for multi-repo and single-repo projects, covering safe pulling, branching, Conventional Commits, pushing, pull requests, semantic version tagging/pinning, and pre-PR quality gates.

## When to Use

- Pulling latest changes or syncing a branch with `main`
- Creating a new feature, fix, refactor, or documentation branch
- Writing commit messages and pushing changes safely
- Opening, reviewing, or preparing a Pull Request (PR)
- Tagging, releasing, or pinning specific production versions
- Coordinating changes that span a backend API repo and a frontend repo

## Steps

### 1. Verify Scope Before Branching

- For new features (`feat`), confirm a spec exists in `docs/specs/` or a linked Linear issue defines acceptance criteria before writing code.
- For small bugfixes (`fix`), docs (`docs`), or chores (`chore`), skip heavy spec docs and proceed directly from the issue description.

### 2. Pulling & Branch Naming (GitHub Flow)

- **Team vs. Solo:** If working in a team or collaborating across multiple machines, sync `main` first (`git checkout main && git pull --ff-only origin main`) before creating a new branch. If working solo on a single machine where you already have the latest local `main`, skip unnecessary pulls and branch directly from local `main`.
- Never commit or push directly to `main`.
- Use the format `<type>/<issue-id>-<short-kebab-summary>` when using Linear/GitHub Issues (e.g., `feat/FUT-12-moyasar-checkout`), or `<type>/<short-kebab-summary>` if no issue ID exists.
- Allowed `<type>` values: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `ci`.

### 3. Commit Discipline & `.gitignore` Hygiene (Conventional Commits)

- Write commit messages in English using `<type>(<scope>): <imperative summary>` (e.g., `feat(billing): verify moyasar webhook signature`).
- Keep each commit focused on one logical change so reverts and code reviews stay clean.
- Never commit secrets, `.env` files, build artifacts, or temporary logs.
- **`.gitignore` Verification:** Whenever adding a new library, tool, skill, or generated directory, search the web and check official framework/GitHub `.gitignore` recommendations to verify whether its artifacts (caches, local configs, build outputs, lock/state files) should be excluded, and add them to `.gitignore` before staging.

### 4. Cross-Repo Ordering (Backend + Frontend)

- When a change touches both backend and frontend repos, always open and merge (or freeze the contract in) the backend PR first.
- Update the OpenAPI schema in the backend, regenerate frontend types (e.g., `openapi-typescript`), and pass contract checks (e.g., `check-contracts.mjs`) before opening the frontend PR.

### 5. Pre-PR Quality Gates & Safe Pushing

- Run the repository's formatter, static analyzer, linter, and test suite locally before pushing.
- Sync with `main` using `git fetch origin && git rebase origin/main` to resolve conflicts cleanly before pushing.
- Push feature branches with `git push -u origin <branch>`. Never force-push to `main`; use `git push --force-with-lease` only on your own rebased feature branch.
- Verify no unintended files or debug statements remain in `git diff`.

### 6. Pull Request Rules & Human Review

- Keep each PR scoped to a single feature or fix.
- Include in the PR description: summary of changes, linked Linear/GitHub Issue (e.g., `Closes FUT-12`), test results, and any migration or env var notes.
- Prefer **Squash and Merge** on `main` to keep `main` history linear and readable.
- Stop after opening the PR and request human review. Never auto-merge a PR without explicit approval.

### 7. Version Pinning & Releases (Semantic Versioning)

- Pin stable production milestones on `main` using Semantic Versioning annotated tags (`vMAJOR.MINOR.PATCH`, e.g., `v1.2.0`):
  - **MAJOR**: breaking API or schema changes
  - **MINOR**: backward-compatible new features
  - **PATCH**: backward-compatible bugfixes or security patches
- Create and push tags from a clean, tested `main` commit (`git tag -a v1.2.0 -m "Release v1.2.0"` then `git push origin v1.2.0`), and publish a GitHub Release summarizing changes.
- Never move or overwrite an existing released tag (`vX.Y.Z`); publish a new patch tag instead so deployments and rollbacks remain deterministic.

### 8. Automated Enforcement Standards (CI, Branch Protection & Hooks)

- **CI/CD Gates:** Ensure `.github/workflows/` runs automated lint, type-check, and test suites on every PR, and treat failing CI checks as hard blockers.
- **Branch Protection:** Keep `main` protected on GitHub (disallow direct pushes, disallow force-pushes, and require passing status checks before merging).
- **Line Endings (`.gitattributes`):** Maintain `.gitattributes` in every repository to enforce `LF` line endings across text/code files and mark binary assets explicitly.
- **Local Pre-commit Hygiene:** When pre-commit hooks are configured, never bypass them with `--no-verify` unless explicitly instructed for an emergency hotfix.

## Gotchas

- Avoid `git pull` without `--ff-only` or `--rebase` on feature branches to prevent noisy merge commits.
- Avoid bundling unrelated refactors into a feature PR; split them into a separate `refactor/` branch.
- Do not bypass failing CI or contract checks by silencing types or skipping tests.
- Ensure Linear issue IDs appear in either the branch name or PR title so Linear updates issue status automatically.
