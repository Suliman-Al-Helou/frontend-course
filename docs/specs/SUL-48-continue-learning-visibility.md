# SUL-48 — Continue Learning visibility and recovery

**Status:** Completed

[Linear issue](https://linear.app/sulimanalhello/issue/SUL-48) · [Shared feature specification](student-dashboard-continue-learning.md) · Reviewed 2026-12-24

## Scope

Students with approved enrollments see the latest accessible unfinished lesson. Other students keep access to the separate SUL-13 list. This delivery covers visibility, selection and recovery only. Cover presentation, playback timing and curriculum navigation belong to SUL-49, SUL-50 and SUL-51.

## Acceptance and evidence

- [x] At zero approved enrollments, hide the card even with cached free progress. The markup test exercises cached progress. In Chromium the attendance card occupied 960 of 960 px without a sibling and 472 of 960 px with it. At 390 px both layouts used 358 px.
- [x] For an enrolled student, wait for statistics and show the empty message after a successful empty response. Verified with rendering tests and a seeded local student before saving progress.
- [x] Respect completion, ordering, isolation and access. The HTTP tests cover two students, locked lessons, section boundaries, previews and withdrawn enrollment. Compare results with watchLesson. Filter before limiting to 30.
- [x] Show loading state and retry only the failed source. In Chromium an intercepted 500 was followed by keyboard activation of the retry button and a successful local Laravel response.
- [x] Exercise visibility, empty, loading, failure and recovery. Four rendering tests passed. A separate browser exercise previously verified request counts of 2/1 and 1/2 when stats and lessons failed respectively.

## Review

- The authenticated local browser used Next.js on 3148 and Laravel on 8148. DB_HOST was 127.0.0.1, port 5433. The data was synthetic. No production traffic was used.
- The latest focused run passed 16 backend tests with 88 assertions. Query counts for 1 and 30 paid courses changed from 7 and 64 to 4 and 4. The budget test also checks the returned IDs. SQL statement counts do not measure response time under load.
- The most recent full runs passed 577 backend tests and 335 frontend tests. PHPStan, Pint and the production build passed. The frontend check passed with 38 warnings. Design baseline counts were 137/137 raw color classes, 204/205 hardcoded hex and 4/4 physical directions.
- A focused axe scan found no WCAG A/AA violations in the populated card in light or dark mode at 390 and 1280 px. Both links measured 44 px high. The retry check and axe scan were temporary browser exercises, separate from the repository suite.
- Keep the list policy and individual watch policy aligned if enrollment or unlocking rules change. The previous-lesson window must include lessons with no progress rows.
- This review covers local working trees. Commits, merge and production verification require separate evidence.

## Site-wide browser checks

Playwright passed 12 of 19 tests on the full run. Two failures passed on targeted reruns (the light-mode task filter and a console check on `/dashboard/continue`). Their initial failures remain unexplained.

Five checks still failed outside the card. The homepage search input measured 18 px against a 44 px target in both themes. Login contrast failed in both themes. Three November date buttons in the dashboard calendar failed light-mode contrast. Keep these findings open for site-wide QA. The full browser suite has no clean run in this review.
