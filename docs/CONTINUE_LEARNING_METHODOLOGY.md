# Continue Learning — engineering walkthrough and delivery audit

## Start here when taking over this feature

Linear snapshot checked on 2026-12-24. The single-card release is open. Recheck Linear and both working trees at the start of a new session. Sections 1–9 below preserve the original investigation. Their failures and action list describe an earlier state. For SUL-48, the [completed review](specs/SUL-48-continue-learning-visibility.md) supersedes that snapshot. Reuse the manual scenarios for regression testing.

| Ticket | Linear | What to verify |
| --- | --- | --- |
| [SUL-48](https://linear.app/sulimanalhello/issue/SUL-48) | Done | Preserve enrollment visibility, latest eligible lesson, isolation, empty state and retry. Local acceptance is recorded. Merge and deployment remain unverified. |
| [SUL-49](https://linear.app/sulimanalhello/issue/SUL-49) | Done | Implemented & user-verified on 2026-12-24: `course.cover_image` (matching `CourseResource`), half-width cover card before stats, dark scrim overlay, gradient/`onError` fallback, `/dashboard/videos` link, and a 3-course deduplicated single-direction infinite slider without numbers. |
| [SUL-50](https://linear.app/sulimanalhello/issue/SUL-50) | Done | Implemented & user-verified on 2026-12-24: `last_position` and `duration_seconds` returned in integer seconds, rendered as `MM:SS / MM:SS` (LTR) separately from `watched_percent`, omitted when missing or duration <= 0. `VideoPlayer` resumes via `initialPosition`. |
| [SUL-51](https://linear.app/sulimanalhello/issue/SUL-51) | Done | Updated on 2026-12-24: “جميع الدروس” now links to `/dashboard/courses` (all enrolled courses), committed in `62c22cf`. `#curriculum` anchor with `scroll-mt-24` is also implemented on `/courses/{courseId}`. Preserve the independent SUL-13 list. |
| [SUL-52](https://linear.app/sulimanalhello/issue/SUL-52) | Backlog | Deferred multi-course exploration. Exclude it from single-card acceptance. |

### How to continue one ticket

1. **Recover the work.** Read [AGENTS.md](../AGENTS.md), [workflow](FEATURE_WORKFLOW.md) and [lessons](AI_LESSONS.md). Inspect branch, HEAD, status including untracked files, and diffs in both repositories. The backend edits were in `.worktrees/backendCourse-SUL-48` under the frontend root. If missing, locate the worktree with `git worktree list` in backendCourse. Confirm PHP reflection resolves the edited classes inside that tree. If another machine only has a clean clone, obtain the outstanding changes before relying on the SUL-48 results.
2. **Establish scope.** Run the workflow baseline and branch gates. Compare the live ticket, [shared specification](specs/student-dashboard-continue-learning.md), relevant ADRs and current behavior. Record discrepancies, risk, approved acceptance cases and file list before implementation. For UI work, present the required critique and obtain approval before editing.
3. **Agree on the contract.** Trace each field from storage through policy, response, OpenAPI, generated type, query and UI. Record units, null meaning and authorization. For new fields, prove the backend response first and regenerate types against that schema. For navigation using existing IDs, verify the route and destination directly.
4. **Prove one behavior at a time.** Follow the Red-Proof Gate. Show the test diff and expected failing output, make the smallest change, rerun and refactor. Include denied access and missing data where relevant. Recheck query growth if data loading changes. Follow the UI lifecycle in AGENTS.md for each component.
5. **Verify the integrated result.** Follow [testing protocol](TESTING_PROTOCOL.md). Record commands, exit codes and baseline failures. Exercise the real local API with synthetic accounts, desktop and mobile, RTL, keyboard and both themes. Use the evidence template below. Record regressions and lessons per workflow. The previous site-wide browser run was not clean.
6. **Close at the right level.** Map every ticket criterion to observed evidence in a report like SUL-48. Follow the workflow for manual verification, branch confirmation, commits and Linear updates. Keep the shared specification open until all seven criteria pass together. Record the compatible backend and frontend revisions, deploy in dependency order when authorized and verify the live journey before claiming production readiness.

## Historical walkthrough

Reviewed 2026-12-24. **In progress.** This is a worked example for the student dashboard. The [English specification](specs/student-dashboard-continue-learning.md) owns the requirements. The [Linear document](https://linear.app/sulimanalhello/document/student-dashboard-continue-learning-card-f7323da6e571) mirrors them. This walkthrough explains how we reached decisions, which evidence survived, and how to finish.

## 1. Define the outcome before choosing a layer

A returning student should recognize the most recently updated unfinished lesson they can still access, resume from the saved position, or browse that course's curriculum. A revoked enrollment is the critical counterexample. A row in a progress table records history. Access can change after that row was written.

We started with the experience because the layout and destination were undecided. We started implementation at the HTTP boundary because filtering inaccessible lessons in a browser would still deliver their metadata to the client. We then exercised the dashboard against the agreed behavior. Choose the first experiment according to the uncertainty it resolves.

## 2. Reconstruct the baseline and protect existing work

Follow [FEATURE_WORKFLOW](FEATURE_WORKFLOW.md) gates 0a, 0b and the branch gate. Record the workspace, fetch the remote, inspect local edits, confirm the target exists on origin/main and agree on files before writing code. Repeat the comparison after an interruption.

| Workspace | Observed during this audit | Consequence |
| --- | --- | --- |
| Frontend | `polish/student-ui-` at `a1d664b` with local edits | Existing work was retained by agreement. The commit alone does not contain the reviewed result. |
| Backend (SUL-48 worktree) | `fix/SUL-48-continue-learning-access` at `ea0c766` in `frontend-course/.worktrees/backendCourse-SUL-48` | Uncommitted SUL-48 edits. Earlier investigation used `/tmp/backendCourse-SUL-48`, which was lost once; the work was relocated to this durable worktree with an independent `vendor/` installed from `composer.lock`. |
| Original backend | `fix/instructor-portal-audit-gaps` at `97c65c8` in `backendCourse` | Separate checkout with unrelated dirty files. Earlier `/tmp` symlink caused autoloader leakage into this checkout; resolved once `.worktrees/backendCourse-SUL-48` got its own `vendor/`. |

We approved the card, its rendering tests, the dashboard layout, feature context, progress controller and HTTP tests. The later expansion covered access policy, lesson model, query budget tests, incident and lesson records, and formatting the landing page. Approval defines the allowed scope. It does not prove every proposed edit is needed.

## 3. Discover the experience and record decisions

We compared [edX resume navigation](https://support.edx.org/hc/en-us/articles/360000396027-Return-to-where-you-were-working-in-a-course) and [Moodle recent activities](https://docs.moodle.org/402/en/Recently_accessed_items_block). These informed the options. No student usability study was conducted.

The design moved from a compact card versus a wide cover, through a two-thirds mockup, to a single half-width card. The final decision supersedes the earlier image.

- After the greeting, place Continue Learning on the right and attendance on the left, before statistics. Stack them on mobile.
- Use the course cover as a readable background with fallback. Display the course title without description, the lesson title, watched percentage and time pair.
- “استئناف الكورس” opens the selected lesson. “جميع الدروس” lands at the same course's curriculum, including unstarted lessons. Locked lessons remain protected.
- Keep multiple courses in a separate backlog proposal. Preserve the independent cross-course list described in [SUL-13](specs/SUL-13-my-courses-continue-learning-filter.md).

The [design system](../DESIGN.md) and [implementation rules](DESIGN_SYSTEM_RULES.md) govern the final rendering. Review it with real Arabic and mixed-direction titles, light and missing covers, keyboard input and narrow screens.

## 4. Turn requirements into a data contract

| Decision | Evidence or proposed field | Failure to guard against |
| --- | --- | --- |
| Show the card | GET /api/dashboard/stats → stats.enrolled_courses counts approved enrollments | An empty progress list cannot distinguish no enrollment from no unfinished lessons. |
| Choose a lesson | GET /api/lessons/in-progress → id, title, course.id, course.title, section, watched_percent | A newer forbidden lesson must not displace an older accessible one. |
| Decide completion | Use completed under [ADR 0020](adr/0020-dual-requirement-lesson-progression-and-atomic-task-gating.md) | A watch threshold can unlock a task while the lesson remains incomplete. |
| Display the cover | Proposed nullable course.cover_url | Confirm the actual field and fallback before implementation. |
| Resume playback | Proposed list fields last_position and duration_seconds, in seconds | Verify units and use the saved player position. Never infer it from the percentage. |

Use the existing student-home statistics cache and student-courses query factory. Keep the zero-enrollment rule specific to the dashboard. A student can have free progress without a paid or approved enrollment. The server must evaluate each lesson's access independently.

For a contract change, verify the resource and actual HTTP response, update the backend OpenAPI export, freeze the producer version, generate frontend types against that version, and run npm run check:contracts. Check that the generator and checker read the same file. The default sibling backend path is different from this isolated worktree. Generated types alone cannot prove access control, ordering or time units.

## 5. Split work into independently verifiable tickets

The user approved the split. The table below is the **initial split snapshot** (historical); current statuses are in the top table above.

| Ticket | Initial status (historical) | Independent demonstration |
| --- | --- | --- |
| [SUL-48](https://linear.app/sulimanalhello/issue/SUL-48) | In Progress *(now Done locally)* | Enrollment visibility, latest accessible lesson, loading, empty and retry |
| [SUL-49](https://linear.app/sulimanalhello/issue/SUL-49) | Todo, blocked by 48 | Cover data, fallback, responsive layout and accessibility |
| [SUL-50](https://linear.app/sulimanalhello/issue/SUL-50) | Todo, blocked by 48 | Time display and real playback restoration after reload |
| [SUL-51](https://linear.app/sulimanalhello/issue/SUL-51) | Todo, independent | Direct curriculum navigation using the existing course ID |
| [SUL-52](https://linear.app/sulimanalhello/issue/SUL-52) | Backlog | Evaluate a separate multi-course section after the current release |

One ticket spans the layers needed for its outcome. The document is still Draft in both locations. Ticket approval did not close any acceptance checkbox.

## 6. Execute SUL-48 through Red, Green and Refactor

### Backend authorization

1. Arrange a student, a paid course, an approved enrollment and a non-preview lesson. Save 25% progress at 15 seconds and verify the lesson is initially returned.
2. Revoke enrollment. Repeat the request. Expect HTTP 200 and an empty list. The original failing test received one lesson. It demonstrated metadata exposure. It did not demonstrate successful playback.
3. Apply the existing watchLesson policy before returning a lesson. Order by latest update and use ID to resolve ties. The draft scans batches of 30 and takes up to 30 authorized results.
4. Verify free and preview behavior, an unfinished prerequisite, isolation between students, completed lessons, and two courses ordered by update time. Include a case where inaccessible items occupy the first batch.
5. Measure query growth before optimizing. The earlier experiment recorded 7 SQL statements for one paid lesson and 64 for 30. Each policy check can query enrollment and prerequisites. A return limit of 30 does not bound the number of rejected rows examined.

> **Historical note — superseded by [SUL-48 completed review](specs/SUL-48-continue-learning-visibility.md):** The loader mismatch and lost test described below happened in the earlier temporary `/tmp/backendCourse-SUL-48` worktree. In the current durable worktree (`frontend-course/.worktrees/backendCourse-SUL-48`), `vendor/` is installed independently, `ReflectionClass` resolves `ProgressController` inside the worktree, the regression and query-budget tests are restored, 16 focused backend tests (88 assertions) and 577 full backend tests passed, and query counts for 1 vs. 30 paid courses dropped from 7 and 64 to 4 and 4.

**How the earlier environment problem was diagnosed:**

From the backend worktree, compare these outputs before running a test:

```sh
git rev-parse --show-toplevel
php -r 'require "vendor/autoload.php"; echo (new ReflectionClass(\App\Http\Controllers\Api\ProgressController::class))->getFileName(), PHP_EOL;'
```

In the earlier `/tmp/backendCourse-SUL-48` setup, the second command pointed into `/home/suliman/Documents/courses/backendCourse/app` due to a shared `vendor/` symlink. Replacing it with an independent installation from `composer.lock` in `.worktrees/backendCourse-SUL-48` resolved the mismatch. Keep this check before running backend worktree tests (see [AI_LESSONS 006](AI_LESSONS.md#006--verify-the-executed-checkout-before-trusting-tests)).

```sh
php artisan test tests/Feature/MyCoursesAndInProgressEdgeTest.php
php artisan test tests/Feature/QueryBudgetTest.php
```

### Frontend behavior

Four rendering tests initially failed. The [card](../src/features/student-home/components/ContinueLearningCard.tsx) now selects the approved enrollment count, enables progress fetching after a positive count, and uses the active query for loading, failure and retry. The [parent grid](../src/features/student-home/components/StudentHome.tsx) allows the remaining attendance card to span both columns.

| Starting condition | Expected observation |
| --- | --- |
| Statistics pending | Placeholder without premature empty messaging |
| Statistics failed | Retry statistics first |
| Zero approved enrollments, even with cached free progress | No card or unused column |
| Positive count, lessons pending | Loading status |
| Positive count, failed lesson request | Retry lessons independently |
| Positive count, successful empty list | “لا توجد دروس قيد المتابعة حاليًا” |
| Positive count, accessible progress | First eligible lesson from the ordered server response |

The [rendering tests](../src/features/student-home/__tests__/ContinueLearningCard.test.tsx) replace cached data to simulate recovery. They do not click the button. A separate temporary Chromium exercise clicked it with simulated data. Stats failure produced two stats calls and one lesson call. Lesson failure produced one stats call and two lesson calls. That exercise did not use a signed-in production-like dashboard.

### UI governance

The [critique](../.impeccable/critique/2026-12-23T14-31-24Z__continue-learning-card.md) recorded a provisional 24/40, zero static detector findings and four behavioral failures, and is now marked `closed: true` after polish and hardening (skeleton, alert, retry button and grid change). Subsequent authenticated browser retry and axe checks are recorded in [SUL-48 review](specs/SUL-48-continue-learning-visibility.md). Commits, merge and deployment remain pending.

## 7. Audit the seven acceptance criteria

| Spec item | Current status | Owner |
| --- | --- | --- |
| 1. Hide at zero | Local proof passed (rendering test + Chromium desktop/mobile width check) | [SUL-48 review](specs/SUL-48-continue-learning-visibility.md) |
| 2. Enrolled but empty | Local proof passed (rendering test + seeded local student) | [SUL-48 review](specs/SUL-48-continue-learning-visibility.md) |
| 3. Loading and retry | Local proof passed (rendering tests + Chromium intercepted 500 retry) | [SUL-48 review](specs/SUL-48-continue-learning-visibility.md) |
| 4. Latest accessible course | Local proof passed (16 focused backend tests, query budget 4/4 for 1 and 30 paid courses) | [SUL-48 review](specs/SUL-48-continue-learning-visibility.md) |
| 5. Saved time | Done & user-verified (`SUL-50`): `last_position` + `duration_seconds` (seconds), LTR `MM:SS / MM:SS` pair separate from `watched_percent`, omitted when invalid. | Synced in spec & Linear |
| 6. All courses / curriculum | Done in `62c22cf`: “جميع الدروس” links to `/dashboard/courses`; `#curriculum` anchor added on `/courses/{courseId}`. | Synced in spec & Linear |
| 7. Responsive cover | Done & user-verified (`SUL-49`): `course.cover_image`, dark overlay, fallback, `/dashboard/videos`, and 3-course single-direction infinite slider without numbers. | Synced in spec & Linear |

Statistics still precede the card row. Moving them belongs to SUL-49. A prior mockup cannot serve as evidence of the final layout.

## 8. Verification record

### Current SUL-48 record (supersedes earlier snapshot)

See [SUL-48 review](specs/SUL-48-continue-learning-visibility.md) for full details:

- Backend worktree (`frontend-course/.worktrees/backendCourse-SUL-48`): independent `vendor/`, `ReflectionClass` resolves inside the worktree, 16 focused tests (88 assertions), 577 full tests, PHPStan and Pint passed, query count 4/4 for 1 and 30 paid courses.
- Frontend: 335 tests passed, production build passed, `npm run check` passed with 38 warnings. Design baseline: `rawColorClasses 137/137`, `hardcodedHex 204/205`, `physicalDirection 4/4`.
- Authenticated Chromium checks: retry and axe A/AA passed for the populated card; site-wide Playwright run passed 12/19 (5 unrelated failures remain open outside this card).

### Earlier pre-recovery snapshot (historical, superseded)

| Check from earlier snapshot | Historical result (superseded) |
| --- | --- |
| `npm run check` | Exit 1. Earlier formatting failure on `src/app/page.tsx` — superseded by later passing `npm run check` (38 warnings). |
| PHP class origin | Failed isolation in `/tmp/backendCourse-SUL-48` — resolved in `.worktrees/backendCourse-SUL-48`. |
| `git diff --check` | Passed for tracked student-home and backend diffs. Untracked files still require review before commit. |

The frontend spec, test, critique and agent lesson log were untracked at review time. Preserve them with the intended changes before handing off. Do not accidentally include unrelated changes from the working tree.

## 9. Original recovery plan (historical — items 1–5 completed)

> Items 1–4 were completed locally (see [SUL-48 review](specs/SUL-48-continue-learning-visibility.md) and [AI_LESSONS.md](AI_LESSONS.md), now rules `001–006`). Item 5 (slice-level completion rule) is now codified in [FEATURE_WORKFLOW.md](FEATURE_WORKFLOW.md). Items 6–7 (commits, merge, deployment) remain open.

1. *(Done)* Repair backend isolation and recover regression coverage. Demonstrate the permission failure and fix against the same source. Measure and resolve query growth. Check downstream lesson and task access if shared authorization changes.
2. *(Done)* Record the incident and recovery in the backend incident log (`INC-006`, `INC-007`). Append the authorization, query-growth and loader rules (`004–006`) to [AI_LESSONS](AI_LESSONS.md).
3. *(Done locally)* Resolve the formatting issue and run Pint, PHPStan, full backend suite, `npm run check`, `npm test`, production build and focused browser checks.
4. *(Done locally)* Verify SUL-48 manually and attach evidence in [SUL-48 review](specs/SUL-48-continue-learning-visibility.md). SUL-51 can proceed independently; SUL-49 and SUL-50 depend on SUL-48; SUL-52 stays in Backlog.
5. *(Done)* Clarify slice-level completion in [FEATURE_WORKFLOW.md](FEATURE_WORKFLOW.md): a ticket may close with its own `docs/specs/<TICKET>-*.md` set to `Status: Completed` while the shared spec stays open until all seven criteria pass.
6. *(Open)* Obtain manual confirmation and branch confirmation before commits. Review the scoped changes, merge the compatible backend contract first and verify the matching frontend revision. Record PRs and the deployed pair.
7. *(Open)* After deployment, use an authorized test account to verify resume, curriculum navigation and denied access. Monitor failures and latency against baseline. If revoked content appears, stop rollout and restore a version known to enforce authorization. Document the result before claiming production readiness.

### Manual verification card for SUL-48

Use an isolated local database and seeded student accounts. Print DB_HOST only and stop if it is not local. Record commit IDs and the application URL. Do not put credentials in evidence.

1. Sign in with zero approved enrollments and existing free progress. Confirm no card or blank column. Check the independent continue list still works.
2. Sign in with approved enrollment and no unfinished lessons. Confirm the empty message.
3. Start lessons in two courses. Confirm the latest accessible one appears. Revoke that enrollment while retaining the other. Refresh and inspect the response and UI. Only the eligible lesson should remain.
4. Change accounts and confirm no previous student's lesson is visible. Verify an unauthenticated request returns no protected progress.
5. Slow the network, fail statistics and lessons separately, then restore service. Click retry twice quickly. Confirm no premature empty message or duplicate concurrent retry and that the failed source recovers.
6. Repeat on mobile and desktop with keyboard navigation. Record the observed outcome and any failed case. Wrong lesson URL handling belongs to the navigation and playback checks in SUL-50 and SUL-51.

**Evidence template** — date, ticket, frontend revision, backend revision, fixture, action, expected result, observed result, test output or screenshot, reviewer and follow-up. Keep production verification distinct from local test results.
