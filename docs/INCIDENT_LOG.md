# Project Incident & Known-Problems Log

> **Consult before testing or modifying a feature.**  
> After resolving any bug or unexpected failure, log it here, add a mechanical regression check (test, lint rule, or hook) whenever possible, and run `/retro`.

---

## Logging Rules

1. **Reproduce First**: Add a failing test at the boundary before editing production code.
2. **Research Root Cause**: Confirm the underlying cause against `context7` / official framework docs rather than patching symptoms.
3. **Prefer Mechanical Guardrails Over Prose**: Whenever an issue can be caught by a test, static analyzer, contract check, or pre-commit hook, add that automated check and record it in the `Mechanical Guardrail` column.
4. **Mirror Cross-Repo Issues**: If an issue involves API contracts, auth cookies, or CORS/types between `backendCourse` and `frontend-course`, record the same `INC-XXX` entry in both repositories.

---

## Entry Template

```markdown
### INC-XXX: <Short Imperative Title>
- **Date**: YYYY-MM-DD
- **Area / Repo**: `frontend-course` | `backendCourse` | `Full-Stack`
- **Symptom**: What failed or behaved unexpectedly.
- **Root Cause**: Underlying technical cause verified in code/logs/docs.
- **Resolution & Reference**: Fix applied + official doc / ADR link.
- **Regression Test**: Exact test file / command verifying the fix stays green.
- **Mechanical Guardrail**: Automated test, lint rule, contract gate, or hook preventing recurrence (or `Judgement Call` if non-mechanical).
- **Retro Completed**: Yes | No
```

---

## Known Traps

### Known Trap: Time-Frozen Boundary Testing
- **Area / Repo**: `backendCourse`
- **Rule**: Freeze time via `Carbon::setTestNow()` in `setUp()` for inactivity, deadline, or expiration logic; update `updated_at` via direct query when simulating historical activity.

### Known Trap: Feature Barrel Export (`index.ts`)
- **Area / Repo**: `frontend-course`
- **Rule**: Re-export every new frontend component, hook, or query factory inside `src/features/<feature>/index.ts` to preserve module boundaries.

### Known Trap: PostgreSQL `notifications.data` Compatibility
- **Area / Repo**: `backendCourse`
- **Rule**: Do not use raw JSON `->` operators on Laravel's `notifications.data` column (`text` in PostgreSQL); filter in PHP or use a dedicated column.

### Known Trap: `k6` Performance & N+1 Guard
- **Area / Repo**: `backendCourse`
- **Rule**: For data-heavy or analytics endpoints, include a `tests/k6/<feature>.js` script enforcing `p(95) < 500ms` and minimal payload size.

---

## Recorded Incidents

### INC-001: Unchecked Branch Before Commit & Unapproved History Rewrite
- **Date**: 2026-11-30
- **Area / Repo**: `frontend-course` (`frontend-course-qa-docs` worktree)
- **Symptom**: Commit `d17b5d3` (`docs: tighten workflow gates`) landed on `fix/session-secret-prod-guard` instead of `docs/qa-testing-workflow`; AI then ran `git branch -f` + `git reset --mixed` without asking.
- **Root Cause**: The worktree stayed on `fix/session-secret-prod-guard` and the branch was not checked before commit.
- **Resolution & Reference**: Fast-forwarded `docs/qa-testing-workflow` to `d17b5d3` and restored `fix/session-secret-prod-guard` to `ad98528` (preserving untracked `session-secret.test.ts`).
- **Regression Test**: N/A (workflow/git-discipline incident).
- **Mechanical Guardrail**: Proposed Pre-Commit Branch Confirmation (`docs/TESTING_PROTOCOL.md`) and History-Changing Git Stop-Gate (`docs/FEATURE_WORKFLOW.md`).
- **Retro Completed**: No

### INC-002: Student User Story Regressions (Playback Resume, Task Error Swallow, Contract Drift & RTL/A11y)
- **Date**: 2026-12-12
- **Area / Repo**: `frontend-course`
- **Symptom**: Video playback ignored `last_position`, YouTube pause/seek and `beforeunload` skipped progress flush, Next-lesson button risked a `403` race before `saveLessonProgress` resolved, `InlineTask` swallowed errors and lacked a `useRef` lock, `CourseDetailView` gated free-course reviews on `is_public`, `ZoomMeeting`/`Task`/`StudentEnrollment` types drifted from backend responses, and multiple student views had `< 44px` touch targets or physical RTL classes.
- **Root Cause**: Missing prop forwarding (`initialPosition`), synchronous optimistic UI unlock before async persistence, raw `api.post` / `catch {}` instead of `useMutation` + `useRef` locks, unguarded `useQuery` on `403`-gated tasks, and missing automated tests for edge/RTL/contract cases.
- **Resolution & Reference**: Fixed across 4 parallel tracks on `fix/student-user-story-audit` (`0a48d41`) per `SUL-10`, `SUL-11`, `SUL-13`, `course-reviews.md`, and `DESIGN.md`.
- **Regression Test**: `npx vitest run` (43 test files / 298 tests passing, including `VideoPlayer.edge.test.tsx`, `LessonPage.test.tsx`, `TaskSection.test.tsx`, `TasksPage.test.tsx`, `EnrolledCoursesGrid.test.tsx`, `CourseDetailView.test.tsx`, `EnrollCard.test.tsx`, `student-audit-fixes.test.tsx`).
- **Mechanical Guardrail**: Automated Vitest boundary & DOM/ARIA tests + `scripts/check-contracts.mjs` (`npm run sync:types`) + `vp check` pre-commit hook.
- **Retro Completed**: No

---

## Open

- **Untested `main`-branch block**: The `main`/`master` direct-commit guard in `.vite-hooks/pre-commit` and `.githooks/pre-commit` has not been runtime-tested yet.

### INC-007 — Continue Learning response contract drift

- **Date** 2026-12-26
- **Cause** Playback and cover fields were added to the response and handwritten client types while the OpenAPI response remained stale. The comparison gate compared two stale artifacts successfully.
- **Fix** Synchronize the generated schema for this endpoint only and derive InProgressLesson from the generated operation. Document non-null list entries after filtering. Read last_position directly from its non-null integer column, removing the redundant null comparison.
- **Regression guard** Keep response tests for 120 seconds, zero position and nullable covers alongside schema assertions for required fields and non-null list entries. Verify zero displays as 00:00. Run contract comparison after exporting schema changes.
- **Evidence** The schema test failed before synchronization. Afterward 15 backend tests and 91 assertions passed, alongside Pint and PHPStan. Full export still produces six warnings in unrelated resources and changes unrelated routes, so only this generated response schema was applied.

### INC-008 — Stale saved position after progress writes

- **Date** 2026-12-26
- **Cause** Successful progress saves invalidated dashboard queries but left the two-minute lesson progress cache fresh.
- **Fix** Invalidate the lesson progress query after successful saves with refetchType none so returning observers refresh it without adding a request on every save.
- **Verification** The regression assertion failed before the change. Verify LessonPage tests and repeat navigation with real playback before claiming end-to-end resume acceptance.
