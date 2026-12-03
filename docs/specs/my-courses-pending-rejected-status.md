# My Courses Pending & Rejected Enrollment Status Visibility

**Status:** Completed
**Repo:** `frontend-course` (`student-courses.md #5`)

---

## Problem Statement

On `/dashboard/courses`, the enrolled courses grid currently filters `GET /api/my-courses` results to `status === "approved"` only. Students with `pending` or `rejected` paid-course enrollments see either nothing for those courses or the empty state ("لم تسجل في أي كورس بعد"), receiving no visibility into their request status and no path to re-apply after rejection.

## Solution

Surface `pending` and `rejected` enrollments alongside `approved` enrollments in `/dashboard/courses` using status-aware badges and footer states/actions, while keeping `suspended` enrollments excluded and keeping the video/task course selector (`useEnrolledCourses`) restricted to `approved` enrollments only.

## User Stories

- As a Student with a `pending` paid-course enrollment, I see the course in `/dashboard/courses` with a `قيد المراجعة` warning badge and a clear non-navigable status indicator (`بانتظار موافقة الإدارة`) so I know my request is awaiting admin approval and am not sent to a `403` lesson URL.
- As a Student with a `rejected` paid-course enrollment, I see the course in `/dashboard/courses` with a `مرفوض` destructive badge and an `إعادة إرسال الطلب` action linking to `/courses/{courseId}` so I can re-submit via the existing enrollment card.
- As a Student with `approved` enrollments, my courses appear first with a `مسجل` success badge and the `متابعة التعلم` CTA, and `/dashboard/videos` + `/dashboard/tasks` dropdowns continue listing only `approved` courses.

## Implementation Decisions

- **Single Grid with Status Ordering (No Tabs):** Display `approved`, `pending`, and `rejected` enrollments in the same grid, ordered `approved` -> `pending` -> `rejected` while preserving relative API order within each status group. Exclude `suspended` enrollments.
- **Status-Aware Card States:**
  - `approved`: `success` badge (`مسجل`), primary `متابعة التعلم` link to `/courses/{courseId}/lessons/{nextLessonId}` (or `/dashboard/videos?course={courseId}` fallback).
  - `pending`: `warning` badge (`قيد المراجعة`), disabled `h-11` secondary button (`بانتظار موافقة الإدارة`).
  - `rejected`: `destructive` badge (`مرفوض`), `outline` `h-11` link button (`إعادة إرسال الطلب`) to `/courses/{courseId}`. No rejection reason text (not exposed by `StudentEnrollmentResource`).
- **Downstream Selector Isolation:** `useEnrolledCourses` (used by `/dashboard/videos` and `/dashboard/tasks`) remains strictly `status === "approved"`.
- **Design System Alignment:** Follow `DESIGN.md` semantic tokens (`success`, `warning`, `destructive`, `border-border`, `bg-card`), `h-11` (`44px`) touch targets, `motion-reduce:*` utilities, and RTL logical spacing (`start`/`end`).

## Testing Decisions (Edge-Cases-First TDD)

- **Grid Filtering & Ordering:** Verify `EnrolledCoursesGrid` `select` retains `approved`, `pending`, and `rejected`, excludes `suspended`, and orders `approved` -> `pending` -> `rejected`. Verify empty state only renders when none of those three statuses exist.
- **Card Status Rendering:** Verify `EnrolledCourseCard` renders distinct badge text/variants and footer actions/URLs for `approved`, `pending`, and `rejected` (including no lesson/video link on `pending`/`rejected`, and `/courses/{id}` re-enroll link on `rejected`).
- **Selector Isolation:** Verify `useEnrolledCourses` continues filtering strictly to `status === "approved"`.

## Out of Scope

- Adding tabs or client-side status filter controls to `/dashboard/courses`.
- Exposing or rendering `rejection_reason` (requires backend `StudentEnrollmentResource` / schema change).
- Inline `POST /courses/{course}/enroll` mutation from the dashboard card (re-uses `/courses/{courseId}` `EnrollCard`).
- Surfacing `suspended` enrollments.
