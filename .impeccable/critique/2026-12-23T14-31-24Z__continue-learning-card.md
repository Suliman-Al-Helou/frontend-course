---
closed: true
target: src/features/student-home/components/ContinueLearningCard.tsx
issue: SUL-48
---

# Continue Learning — initial critique

Provisional Nielsen score 24/40 from source and rendered markup. Status 2, real-world match 3, control 2, consistency 3, prevention 2, recognition 3, efficiency 3, minimalism 3, recovery 1, help 2. Each dimension is out of four.

Independent static detector v0.1.18 returned zero findings. Four rendering tests failed against the existing card. Browser contrast, actual target sizes, RTL rendering and layout shift remain unverified.

- P0: No critical UI finding confirmed. Authorization is verified separately at the HTTP boundary.
- P1: Enrollment is ignored. Free progress appears with zero approved enrollments. Empty content appears before stats resolve. Neither failed query offers an inline retry.
- P1 (SUL-51): The secondary link opens cross-course progress.
- P2: Reserve action space during loading. Preserve reduced motion, status and progress semantics. Review mixed-direction title isolation and 24px radius against the 16px design token in SUL-49.

Proposed SUL-48 change: read approved count from shared stats, suppress the card at zero, collapse the unused grid column, distinguish pending and failed requests, and retry the failed source inline. Require a browser check for retry and recovery.

## SUL-48 polish and hardening

Applied enrollment gating and single-child grid expansion. Reserved action space during loading. Announce failures, use the shared button and disable it during refetch. Both design checks passed (289 files, 133 raw color classes, 202 hex, 4 physical directions).

Four markup tests passed. Isolated Chromium with simulated responses verified recovery by click. Stats failure produced two stats calls and one lessons call. Lessons failure produced one stats call and two lessons calls. Live authenticated layout and final audit remain pending.

## Final review for SUL-48 only · 2026-12-24

Authenticated Chromium, local Next.js and Laravel. Verified RTL at 390 and 1280 px, light and dark, 44 px link heights, no horizontal page overflow, and full attendance width when the card is absent. A simulated 500 followed by Enter on retry recovered real progress. The populated card passed the scoped axe scan. The page-level contrast failure involved calendar date buttons.

Reviewer assessment 17/20. State handling 4/4, accessibility 3/4 (no screen reader session), responsive behavior 4/4, performance 3/4 (query budget verified, load latency unmeasured), resilience 3/4 (live retry exercise is not in CI). The score is a review judgment. SUL-49 and SUL-51 retain the visual and navigation work.
