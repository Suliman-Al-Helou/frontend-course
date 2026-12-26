# Student Dashboard — Continue Learning Card

**Status:** Completed
**Related work:** SUL-13 and ADR 0020
**Risk:** P1 for student progress. Review any changes to authorization or video access as P0.

## Problem and solution

Students need to resume their latest unfinished lesson or browse all courses they are enrolled in. The “جميع الدروس” link opens `/dashboard/videos?course={courseId}` for the displayed course. The `/courses/{courseId}#curriculum` anchor is also preserved on the course detail page for direct curriculum access.

## User stories

1. As a returning student, I want to recognize the course by its cover and title so I can identify my current lesson.
2. As a student, I want to see the watched percentage, saved position and duration so I can plan my study time.
3. As a student, I want to resume at the saved position so I can continue without seeking manually.
4. As a student, I want to browse all sections and lessons in this course so I can choose an accessible lesson.
5. As a student without approved enrollments, I want the dashboard to omit the card so it leaves no unused space.
6. As an enrolled student, I want to distinguish an empty list from a failed request so I know when to retry.

## Layout and interaction

Place one card after the greeting and before the statistics. On desktop, give it the right half of the row and attendance the left half. On mobile, stack both at full width. Use the course cover as a full background with a contrast overlay. Use a design system fallback when the cover is missing.

Under “تابع التعلّم”, show the course title without a description, the current lesson title, a lesson progress bar, the watched percentage and the saved position alongside the duration. Isolate the time display as LTR. Follow DESIGN.md, support keyboard navigation and provide touch targets of at least 44 × 44 px.

- **استئناف الدرس** opens /courses/{courseId}/lessons/{lessonId}. After access checks, the player restores the saved position.
- **جميع الدروس** opens `/dashboard/videos?course={courseId}` with the displayed course selected, per user approval on 2026-12-26. When no course is displayed, use `/dashboard/videos`. Keep locked lessons protected on course pages; the `#curriculum` target on `/courses/{courseId}` remains available for direct curriculum links.
- **Multi-course slider:** Up to 3 unfinished lessons deduplicated by both `course.id` and `lesson.id`, with a single forward arrow button, no slide numbers, and infinite swipe/click looping (`touch-pan-y`).

## Data contract

| Source | Meaning and decision |
| --- | --- |
| GET /api/dashboard/stats | Reuse stats.enrolled_courses. It counts approved enrollments only. |
| GET /api/lessons/in-progress | Select the most recently updated accessible unfinished lesson. Use id, title, course.id, course.title and watched_percent. Respect completed under ADR 0020. |
| Proposed list item extension | course.cover_url is a nullable image URL. last_position and duration_seconds represent seconds or null when unavailable. Verify the cover source, duration units and OpenAPI contract before implementation. |

Use the player’s saved progress on lesson entry. Never derive the resume position from watched percentage. Omit the time pair if either value is missing or duration is invalid. Preserve the percentage. Avoid fetching individual lesson details for every list item.

## Acceptance criteria

- [x] With zero approved enrollments, hide the card without a gap, even when free lesson progress exists. This dashboard rule preserves the SUL-13 list elsewhere. (`SUL-48`, `2da2baf` / `62c22cf`)
- [x] With an approved enrollment and a successful empty response, show “لا توجد دروس قيد المتابعة حاليًا”. (`SUL-48`)
- [x] While loading, show a stable placeholder without flashing the empty state. If a required request fails, show an error and “إعادة المحاولة” to retry that request. (`SUL-48`)
- [x] Given unfinished lessons from different courses, show up to 3 unique latest accessible courses in a single-direction infinite slider without numbers. Both actions use identifiers from the displayed item. (`SUL-48`, `SUL-49` `be2c690`)
- [x] Given 65% watched, a saved position of 120 seconds and a duration of 600 seconds, display 65% and 02:00 / 10:00 (LTR). Resume at 120 seconds within player precision. Omit time pair when missing or duration <= 0. (`SUL-50`, verified by user on 2026-12-24)
- [x] “جميع الدروس” opens `/dashboard/videos?course={courseId}` for the displayed course (covered by the card link test). Real-browser verification of this updated destination remains pending. The `/courses/{courseId}#curriculum` target is also implemented and tested (`CourseDetailView.test.tsx`).
- [x] Titles and actions remain legible with a bright or missing cover and mixed Arabic and English titles on desktop and mobile (`course.cover_image` + dark scrim overlay + gradient fallback + `onError` fallback, verified visually by user on 2026-12-24).

## Testing and completion evidence

Verify response semantics, ordering and student isolation following MyCoursesAndInProgressEdgeTest. Test the card’s visible states and actions. Retain LessonPage coverage for saved progress. In a real browser, verify both destinations and playback after reload. Record actual results and release identifiers without personal data.

Before closure, obtain acceptance criteria approval, verify contract and type alignment, pass TESTING_PROTOCOL gates, record manual verification and sync Linear. Record post-deployment checks for resume and curriculum navigation separately.

## Out of scope

Attendance redesign, multiple cards, changes to enrollment or completion rules, and player redesign.
