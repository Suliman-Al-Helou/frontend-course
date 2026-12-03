---
target:
  - src/features/student-courses/components/EnrolledCoursesGrid.tsx
  - src/features/student-courses/components/EnrolledCourseCard.tsx
date: 2026-12-03T15:30:00Z
closed: true
---

# Impeccable Critique: `EnrolledCoursesGrid.tsx` & `EnrolledCourseCard.tsx`

## Mechanical Detector Output
- `.agents/skills/impeccable/scripts/impeccable`: not present in workspace; manual audit performed against `DESIGN.md` & Nielsen Heuristics.

## Priority Issues Diagnosed (vs `DESIGN.md` & Nielsen Heuristics)

1. **[P0] Visibility of System Status — Pending & Rejected Enrollments Hidden (`EnrolledCoursesGrid.tsx:26`):**
   - `select: (list) => list.filter((e) => e.status === "approved")` silently hides `pending` and `rejected` paid-course enrollments. Students see either missing courses or the empty state ("لم تسجل في أي كورس بعد").
   - **Fix:** Retain `approved`, `pending`, and `rejected` enrollments and order them `approved` -> `pending` -> `rejected` (preserving relative API order), while keeping `suspended` excluded.

2. **[P0] Error Prevention & Misleading CTA (`EnrolledCourseCard.tsx:68-72, 99-106`):**
   - `EnrolledCourseCard` hardcodes `<Badge variant="outline">مسجل</Badge>` and a primary `<Button asChild>` linking to `/courses/{id}/lessons/{next_lesson_id}` (or `/dashboard/videos?course={id}`) regardless of `enrollment.status`. For `pending` or `rejected` paid courses, clicking `"متابعة التعلم"` leads to `403`.
   - **Fix:** Render status-specific `Badge` (`success` `"مسجل"` / `warning` `"قيد المراجعة"` / `destructive` `"مرفوض"`) and status-specific footer:
     - `approved`: primary `متابعة التعلم` link.
     - `pending`: disabled `h-11` secondary button (`بانتظار موافقة الإدارة`), no lesson/video link.
     - `rejected`: `outline` `h-11` link button (`إعادة إرسال الطلب`) to `/courses/${course.id}`, no lesson/video link.

3. **[P1] Motion & Skeleton Accessibility (`EnrolledCoursesGrid.tsx:40`):**
   - Loading skeleton uses `animate-pulse` instead of `motion-safe:animate-pulse`, ignoring `prefers-reduced-motion`.
   - **Fix:** Use `motion-safe:animate-pulse`.

4. **[P1] RTL Icon Spacing (`EnrolledCourseCard.tsx:102`):**
   - Uses `ml-2` on `<Play />` instead of RTL logical `ms-2` (`DESIGN.md` RTL-First rule). Also `EnrolledCoursesGrid.tsx:76` uses `ml-2` on `<BookOpen />`.
   - **Fix:** Use logical `ms-2` / `me-2` where appropriate (note: in RTL `ml-2` is `me-2` on leading icons; verify icon is before text -> `me-2`).

## Nielsen Heuristics Score (Pre-Polish)
- Visibility of System Status: 1/4
- Match Between System & Real World: 3/4
- Consistency & Standards (`DESIGN.md`): 3/4
- Error Prevention & Recovery: 1/4
- Aesthetic & Minimalist Design: 4/4
- **Total:** 24/40

## Post-Polish & Harden Audit Score
- `DESIGN.md` Semantic Tokens & Dark Mode (`success` / `warning` / `destructive` badges, `border-border`): 4/4
- RTL & BiDi Compliance (`start-3`, `me-2` logical icon spacing): 4/4
- Accessibility (`h-11` / `44px` touch targets, `disabled` pending button, `aria-hidden="true"` icons): 4/4
- Motion (`motion-safe:animate-pulse`, `motion-reduce:transform-none`): 4/4
- Hygiene & Minimalist Surface (single `ENROLLMENT_STATUS_META` / `STATUS_ORDER` map, zero dead code): 4/4
- **Final Audit Score:** 20/20
