# Agent rules from project lessons

Apply the relevant rules before writing a specification, designing a data-driven UI, changing a contract or planning tests. When a new lesson emerges, append a numbered command, a concrete failure case and a verification step. Update an existing rule if it already covers the cause.

## 001 — Verify data semantics before designing the UI

Trace each displayed value to the server response and client type. Check its meaning, units and missing-value behavior. Record any gap before proposing fields. Never invent values or infer unrelated state.

- Use watched_percent for lesson viewing progress. Never derive course completion or playback position from it.
- Check approved enrollment independently through stats.enrolled_courses. An empty in-progress list alone cannot establish enrollment.
- Verify the cover source against the actual contract. Keep proposed fields distinct from available fields.

**Check:** With a successful empty lesson list, hide the dashboard card for zero approved enrollments and show the empty message for one approved enrollment. Test loading and failure independently.

## 002 — Make requirements testable before declaring them complete

For each requirement, specify the starting data, user action and observable result. Choose inputs that expose a wrong implementation. Keep acceptance criteria unchecked until supported by evidence.

**Failure case:** A player that seeks to 65% of a 600-second video would open at 390 seconds even if the student stopped at 120 seconds.

**Check:** Set watched_percent to 65, last_position to 120 seconds and duration to 600 seconds. Expect 65% and 02:00 / 10:00. Activate “استئناف الكورس” and verify playback resumes at 120 seconds within player precision.

## 003 — Split work by observable behavior and declare only necessary blockers

Give each ticket a demonstrable user outcome, the contract changes it needs and acceptance tests. Add a blocker only if that outcome requires another ticket first.

**Failure case:** Separate API and UI tickets can both pass while playback resumes at the wrong time. Making curriculum navigation wait for cover images also delays independent work.

**Check:** Demonstrate playback from saved progress in one slice. Verify curriculum navigation works with the existing course ID before the cover contract changes.

## 004 — Recheck current permission before exposing saved activity

**Failure case:** A student retains a progress row after a paid enrollment is revoked. Returning the row exposes inaccessible lesson metadata.

**Check:** Verify visibility before revocation, then verify exclusion afterwards. Compare list results with individual authorization for previews, prerequisites and approved access. Apply visibility before limiting results.

## 005 — Measure query growth with realistic lists

**Failure case:** Checking every lesson individually raised the statement count from 7 to 64 for 1 versus 30 paid lessons.

**Check:** Exclude fixture setup, compare returned IDs and enforce both a fixed budget and a growth limit. Recheck latency separately at realistic curriculum sizes.

## 006 — Verify the executed checkout before trusting tests

**Failure case:** A shared vendor symlink resolved a controller from another branch. An uncommitted test disappeared with a temporary worktree.

**Check:** Use a durable worktree, install its locked dependencies independently and compare reflected application and test class paths to the worktree root. Confirm local database isolation and the expected test list.
