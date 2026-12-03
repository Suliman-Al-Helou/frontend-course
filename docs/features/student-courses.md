# Feature Spec: `student-courses` (Enrollment & Lesson Access)

> **Scope:** Enrollment (`/courses/{course}/enrollment`, `/courses/{course}/enroll`, `/my-courses`) and lesson/video access (`/lessons/{lesson}`) only.  
> **Source of truth:** `origin/main` in `frontend-course` and `backendCourse`.

---

## 1. Routes (Frontend & Backend)

### Frontend Routes
- `[مُثبت بالكود]` `[Certain]` Student layout guard wraps `/dashboard/courses` and `/courses/[courseId]/lessons/[lessonId]` via `frontend-course/src/app/(student)/layout.tsx:5-13`:
  - `if (!session.token || !session.user) { redirect("/login?redirect=/dashboard"); }`
  - `if (session.user.role === "admin") { redirect("/admin"); }`
- `[مُثبت بالكود]` `[Certain]` My Courses page (`frontend-course/src/app/(student)/dashboard/courses/page.tsx:8-18`) is purely CSR (no `HydrationBoundary` or server prefetch) and renders `<EnrolledCoursesGrid />`:
  - `export default function MyCoursesPage() {` ... `<EnrolledCoursesGrid />`
- `[مُثبت بالكود]` `[Certain]` Lesson player page (`frontend-course/src/app/(student)/courses/[courseId]/lessons/[lessonId]/page.tsx:1,21`) is a Client Component (`"use client";`) with no RSC prefetching:
  - `"use client";`
  - `export default function LessonPage() {`
- `[مُثبت بالكود]` `[Certain]` BFF proxy (`frontend-course/src/app/api/[...path]/route.ts:7,17,25-27,51`) forwards all `/api/*` requests to `${LARAVEL_API_URL}/${path.join("/")}` with Iron Session Bearer token and `cache: "no-store"` (since `enrollment`, `enroll`, `my-courses`, and `lessons` do not match `CACHEABLE`):
  - `const CACHEABLE = /^(courses|instructors)(\/\d+)?$|^faqs$/;`
  - `if (session.token) { headers.Authorization = \`Bearer ${session.token}\`; }`
  - `cache: "no-store", // الافتراضي: ما في تخزين`

### Backend Routes (`backendCourse/routes/api.php`)
- `[مُثبت بالكود]` `[Certain]` Protected under `Route::middleware('auth:sanctum')->group(...)` (`backendCourse/routes/api.php:54`):
  - `Route::post('/courses/{course}/enroll', [EnrollmentController::class, 'enroll']);` (`routes/api.php:65`)
  - `Route::delete('/courses/{course}/enroll', [EnrollmentController::class, 'unenroll']);` (`routes/api.php:66`)
  - `Route::get('/courses/{course}/enrollment', [EnrollmentController::class, 'checkEnrollment']);` (`routes/api.php:68`)
  - `Route::get('/my-courses', [EnrollmentController::class, 'myCourses']);` (`routes/api.php:69`)
  - `Route::get('/lessons/{lesson}', [LessonController::class, 'show']);` (`routes/api.php:80`)
- `[مُثبت بالكود]` `[Certain]` `DELETE /courses/{course}/enroll` has no frontend caller in `origin/main` (`frontend-course` `git grep` on `origin/main` returned zero callers).

---

## 2. Contracts (Request / Response)

### `GET /courses/{course}/enrollment`
- `[مُثبت بالكود]` `[Certain]` Frontend caller (`frontend-course/src/features/courses/api/getCourseEnrollment.ts:20-29`):
  - `>(\`/courses/${courseId}/enrollment\`);`
  - `isEnrolled: status === "approved" || Boolean(res.data?.enrolled),`
- `[مُثبت بالكود]` `[Certain]` Backend response (`backendCourse/app/Http/Controllers/Api/EnrollmentController.php:104-109`):
  - `return response()->json([`
  - `'enrolled' => $enrollment?->status === 'approved',`
  - `'status' => $enrollment?->status,`
  - `'can_watch' => Gate::allows('watch', $course),`
  - `'can_enroll' => Gate::allows('enroll', $course),`
  - `]);`
- `[مُثبت باختبار]` Verified by `EnrollmentTest::test_check_enrollment_status` (`backendCourse/tests/Feature/EnrollmentTest.php:193`).

### `POST /courses/{course}/enroll`
- `[مُثبت بالكود]` `[Certain]` Frontend callers:
  - `EnrollCard.tsx` (`frontend-course/src/features/courses/components/detail/EnrollCard.tsx:42,65`): `await api.post(\`/courses/${course.id}/enroll\`);`
  - `student-courses/api/index.ts` (`frontend-course/src/features/student-courses/api/index.ts:45`): `const { data } = await api.post<{ message: string }>(\`/courses/${courseId}/enroll\`);`
- `[مُثبت بالكود]` `[Certain]` Backend request has no body fields (`EnrollmentController::enroll(Request $request, Course $course)`, `backendCourse/app/Http/Controllers/Api/EnrollmentController.php:17`) and sets status by `$course->isFree()` (`lines 21-22`):
  - `$isFree = $course->isFree();`
  - `$status = $isFree ? 'approved' : 'pending';`
- `[مُثبت بالكود]` `[Certain]` Backend response returns HTTP `201` (`EnrollmentController.php:38-43`):
  - `'status' => $status,`
  - `], 201);`
- `[مُثبت باختبار]` Verified by `EnrollmentTest::test_student_can_enroll_in_paid_course` (`backendCourse/tests/Feature/EnrollmentTest.php:25`) and `test_student_enrolling_in_free_course_is_immediately_approved` (`EnrollmentTest.php:53`).

### `GET /my-courses`
- `[مُثبت بالكود]` `[Certain]` Frontend caller (`frontend-course/src/features/student-courses/api/index.ts:52-55`):
  - `const { data } = await api.get<StudentEnrollment[] | { data: StudentEnrollment[] }>("/my-courses",);`
- `[مُثبت بالكود]` `[Certain]` Backend accepts optional `?type=free|paid` query param (`EnrollmentController.php:64,67-70`):
  - `$type = $request->query('type');`
  - `$type === 'free' || $type === 'paid',`
- `[مُثبت بالكود]` `[Certain]` Backend backfills `Enrollment` (`status: 'approved'`) for public/free courses with existing `UserLessonProgress` (`EnrollmentController.php:52-62`), eager-loads `with('course')` (`line 71`), attaches `next_lesson_id` (`line 91`), and returns raw JSON array of `Enrollment` models (`line 94`):
  - `$enrollment->course?->setAttribute('next_lesson_id', $nextByCourse->get($enrollment->course_id));`
  - `return response()->json($enrollments);`
- `[مُثبت بالكود]` `[Certain]` Frontend grid filters to `status === "approved"` (`frontend-course/src/features/student-courses/components/EnrolledCoursesGrid.tsx:24`):
  - `select: (list) => list.filter((e) => e.status === "approved"),`
- `[مُثبت باختبار]` Verified by `EnrollmentTest::test_my_courses_excludes_soft_deleted_enrollments` (`backendCourse/tests/Feature/EnrollmentTest.php:254`) and `MyCoursesAndInProgressEdgeTest::test_edge_free_course_with_progress_appears_in_my_courses_and_supports_free_paid_filter` (`backendCourse/tests/Feature/MyCoursesAndInProgressEdgeTest.php:21`).

### `GET /lessons/{lesson}`
- `[مُثبت بالكود]` `[Certain]` Frontend caller (`frontend-course/src/features/student-courses/api/index.ts:18-20`):
  - `const { data } = await api.get<LessonDetail>(\`/lessons/${lessonId}\`);`
- `[مُثبت بالكود]` `[Certain]` Backend returns `(new LessonResource($lesson))->singleLesson()` (`backendCourse/app/Http/Controllers/Api/LessonController.php:32`) with fields (`backendCourse/app/Http/Resources/LessonResource.php:55-67`):
  - `'id' => $this->id,` `'section_id' => $this->section_id,` `'title' => $this->title,` `'description' => $this->description,` `'video_id' => $shouldRedactVideoId ? null : $this->video_id,` `'video_provider' => $this->video_provider ?? config('services.video.default', 'youtube'),` `'playback' => $playback,` `'duration' => $this->duration,` `'order' => $this->order,` `'is_preview' => (bool) $this->is_preview,` `'is_published' => (bool) ($this->is_published ?? true),`
- `[مُثبت باختبار]` Verified by `LessonPlaybackDeliveryTest::test_enrolled_student_receives_youtube_playback_payload` (`backendCourse/tests/Feature/LessonPlaybackDeliveryTest.php:148`) and `test_enrolled_student_receives_hls_playback_payload` (`LessonPlaybackDeliveryTest.php:178`).

---

## 3. Permissions & Throttling

### Authentication & Role Guards
- `[مُثبت بالكود]` `[Certain]` All 5 backend routes require `auth:sanctum` (`backendCourse/routes/api.php:54`):
  - `Route::middleware('auth:sanctum')->group(function () {`
- `[مُثبت بالكود]` `[Certain]` Frontend `(student)` layout blocks unauthenticated users and redirects `admin` role (`frontend-course/src/app/(student)/layout.tsx:8-13`), but does **not** redirect `instructor` role. `[افتراض]` `[Likely]` Instructors are intentionally allowed to view student routes, though no explicit comment documents this in `layout.tsx`.

### Enrollment Policy (`CoursePolicy::enroll`, `backendCourse/app/Policies/CoursePolicy.php:61-72`)
- `[مُثبت بالكود]` `[Certain]` Denies enrollment if course is not published (`line 63`):
  - `if ($course->status !== 'published') { return false; }`
- `[مُثبت بالكود]` `[Certain]` Allows enrollment only when no enrollment exists or existing status is `rejected` (`line 71`):
  - `return ! $existing || $existing->status === 'rejected';`
- `[مُثبت باختبار]` Verified by `EnrollmentTest::test_student_cannot_enroll_in_draft_or_coming_soon_course` (`EnrollmentTest.php:300`) and `test_student_cannot_duplicate_enroll_when_pending_or_approved` (`EnrollmentTest.php:337`).

### Lesson Access Policy (`LessonController::show` & `CoursePolicy::watchLesson`)
- `[مُثبت بالكود]` `[Certain]` Draft course returns `404` (`backendCourse/app/Http/Controllers/Api/LessonController.php:20`):
  - `abort_if($course->status === 'draft', 404);`
- `[مُثبت بالكود]` `[Certain]` Unpublished lesson returns `404` for non-managers (`LessonController.php:26-28`):
  - `if (! ($lesson->is_published ?? true) && ! $isManager) { abort(404, 'الدرس غير متاح'); }`
- `[مُثبت بالكود]` `[Certain]` `CoursePolicy::watchLesson` (`backendCourse/app/Policies/CoursePolicy.php:46-54`) grants access if user is course instructor/admin, OR lesson is preview, OR (`watch($user, $course)` AND `$lesson->isUnlockedFor($user)`):
  - `return $lesson->isPreview() || ($this->watch($user, $course) && $lesson->isUnlockedFor($user));`
- `[مُثبت بالكود]` `[Certain]` `CoursePolicy::watch` (`CoursePolicy.php:34-43`) grants immediate access for free courses without an enrollment record, and requires `status === 'approved'` for paid courses:
  - `if ($course->isFree()) { return true; // كورس مجاني — وصول فوري، بدون enrollment إطلاقًا }`
  - `->where('status', 'approved')->exists();`
- `[مُثبت بالكود]` `[Certain]` `Lesson::isUnlockedFor` (`backendCourse/app/Models/Lesson.php:100-105`) requires the previous lesson in course order to be completed (`completed = true`):
  - `return $previous === null || $previous->isCompletedBy($user);`
- `[مُثبت بالكود]` `[Certain]` Production non-HLS non-preview lessons fail closed in `VideoDeliveryManager::resolvePlayback` (`backendCourse/app/Services/Video/VideoDeliveryManager.php:35-42`):
  - `if (app()->isProduction() && ! $lesson->is_preview && $provider !== 'hls') {` ... `return null; }`
- `[مُثبت باختبار]` Verified by `LessonAccessGatingEdgeTest` (`backendCourse/tests/Feature/LessonAccessGatingEdgeTest.php:77-125`) and `LessonPlaybackDeliveryTest` (`backendCourse/tests/Feature/LessonPlaybackDeliveryTest.php:215,369`).

### Throttling
- `[مُثبت بالكود]` `[Certain]` `POST` / `DELETE /courses/{course}/enroll` is throttled by `throttle:course-enroll` (`backendCourse/routes/api.php:64`) = 15 req/min per user ID or IP (`backendCourse/app/Providers/AppServiceProvider.php:63`):
  - `RateLimiter::for('course-enroll', fn (Request $r) => Limit::perMinute(15)->by($r->user()?->id ?: $r->ip()));`
- `[مُثبت بالكود]` `[Certain]` `GET /courses/{course}/enrollment`, `GET /my-courses`, and `GET /lessons/{lesson}` have **no** dedicated `throttle:*` middleware in `backendCourse/routes/api.php:68-69,80`.

---

## 4. Error States (Handled & Unhandled)

### Handled
- `[مُثبت بالكود]` `[Certain]` Global Axios interceptor (`frontend-course/src/lib/api.ts:46-90`) handles `401` (clears session in BFF proxy `route.ts:76-79` + redirects to `/login?redirect=...`), `403` (error toast), `429` (cooldown toast + `api:rate-limit-cooldown` event), and network failure (`SYS_SERVER_DOWN`).
- `[مُثبت بالكود]` `[Certain]` `EnrolledCoursesGrid` handles loading skeleton (`EnrolledCoursesGrid.tsx:28-50`), `isError` with retry (`lines 52-61`), and empty state (`lines 63-77`).
- `[مُثبت بالكود]` `[Certain]` `EnrollCard::handleEnroll` guards double submit with `useRef` + `loading` (`EnrollCard.tsx:55`), checks `isAuthenticated` (`line 57`), and handles `409` (`line 70`).
- `[مُثبت بالكود]` `[Certain]` `LessonPage` handles `courseLoading || lessonLoading` (`page.tsx:161-172`) and `403` vs generic error (`page.tsx:177-198`).

### Unhandled / Gaps
- `[مُثبت بالكود]` `[Certain]` **Status mismatch (`403` vs `409`):** `EnrollCard.tsx:70` checks `axiosErr.response?.status === 409`, whereas `EnrollmentController::enroll` uses `Gate::authorize('enroll', $course)` (`EnrollmentController.php:19`) which returns `403` (not `409`).
- `[مُثبت بالكود]` `[Certain]` **Free-course `handleFreeStartLearning` (`EnrollCard.tsx:39-51`):** unawaited `.catch(() => {})` swallows errors and has no `isSubmittingRef` guard.
- `[مُثبت بالكود]` `[Certain]` **Silent auto-enroll on `LessonPage` (`page.tsx:91-98`):** `.catch(() => {})` swallows errors silently.
- `[مُثبت بالكود]` `[Certain]` **Pending/rejected enrollments hidden:** `EnrolledCoursesGrid.tsx:24` filters `e.status === "approved"`, hiding pending/rejected requests without UI feedback.
- `[مُثبت بالكود]` `[Certain]` **`CourseDetailView.tsx:31-39`:** `enrollmentQuery.isError` is ignored and defaults to `enrolled = false`.
- `[مُثبت بالكود]` `[Certain]` **`LessonPage` (`page.tsx:180-197`):** `ErrorState` has no `onRetry` callback, and non-numeric `lessonId` (`NaN`) disables the query without a specific invalid-URL state.

---

## 5. Observed Technical Debt

1. `[مُثبت بالكود]` `[Certain]` **Query key / cache invalidation gap on enroll:** `EnrollCard.tsx:45-47` invalidates `studentCourseQueries.enrolled()` only on `handleFreeStartLearning`, not in `handleEnroll` (`lines 65-67`), and `LessonPage` (`page.tsx:94-96`) invalidates `enrolled()` but not `courseQueries.enrollmentStatus(courseId)`.
2. `[مُثبت بالكود]` `[Certain]` **`GET /my-courses` has write side-effect:** `EnrollmentController::myCourses` (`EnrollmentController.php:57-62`) runs `Enrollment::firstOrCreate(...)` inside a `GET` handler to backfill free courses.
3. `[مُثبت بالكود]` `[Certain]` **Raw Eloquent serialization in `myCourses`:** `EnrollmentController::myCourses` (`EnrollmentController.php:94`) returns `response()->json($enrollments)` directly instead of an API Resource (`EnrollmentResource` exists on `origin/main` in `app/Http/Resources/EnrollmentResource.php`, `[افتراض]` `[Likely]` used only for admin endpoints).
4. `[مُثبت بالكود]` `[Certain]` **N+1 / per-call query overhead in `Lesson::isUnlockedFor`:** `Lesson::previousLesson()` (`app/Models/Lesson.php:72,80`) runs `orderedLessons()->pluck('lessons.id')` and `Lesson::find(...)` on every `show` request.
5. `[مُثبت بالكود]` `[Certain]` **No RSC prefetching for `/dashboard/courses`:** `src/app/(student)/dashboard/courses/page.tsx:8-20` fetches `/my-courses` purely client-side, unlike `/dashboard/page.tsx:1-13`.
6. `[مُثبت بالكود]` `[Certain]` **Zero tests for `EnrolledCoursesGrid`, `EnrolledCourseCard`, `EnrollCard`, `getCourseEnrollment`, and `LessonPage`:** No unit or component tests exist for these enrollment/lesson-access UI components on `origin/main`.

---

## 6. Open Items (Parked for Follow-up)

1. **`403` vs `409` duplicate-enroll mismatch (`[P1]`):** `EnrollCard.tsx:70` checks `status === 409`, whereas `EnrollmentController::enroll` (`Gate::authorize('enroll', $course)`) returns `403`. `[مُثبت بالكود]` `[Certain]`
2. **Swallowed errors & missing double-click guard on free CTA (`[P1]`):** `EnrollCard.tsx:39-51` (`handleFreeStartLearning`) has no `isSubmittingRef` guard and swallows errors via `.catch(() => {})`; `LessonPage` (`page.tsx:91-98`) auto-enroll also swallows errors via `.catch(() => {})`. `[مُثبت بالكود]` `[Certain]`
3. **`GET /my-courses` writes to DB & conditional N+1 write loop (`[P1]` / `D3`):** `EnrollmentController::myCourses` (`EnrollmentController.php:57-62`) runs `Enrollment::firstOrCreate` inside a `GET` handler. Must move backfill to a write path (e.g. `ProgressController::update`) and migrate `MyCoursesAndInProgressEdgeTest.php:21`. `[مُثبت بالكود]` `[Certain]`
4. **`GET /my-courses` exposes raw Eloquent columns (`[P1]`):** `EnrollmentController::myCourses` (`EnrollmentController.php:94`) returns `response()->json($enrollments)` instead of an API Resource exposing only UI-needed fields. `[مُثبت بالكود]` `[Certain]`
5. **Pending / rejected enrollments hidden in `/dashboard/courses` (`[P1]` / `D1`):** `EnrolledCoursesGrid.tsx:24` filters `e.status === "approved"`, hiding `pending` and `rejected` paid-course enrollments instead of showing them with a status badge. `[مُثبت بالكود]` `[Certain]`
6. **`CourseDetailView` silently defaults to `enrolled = false` on error (`[P1]` / `D4`):** `CourseDetailView.tsx:31-39` ignores `enrollmentQuery.isError` instead of showing an error state with retry. `[مُثبت بالكود]` `[Certain]`
7. **Missing frontend tests for enrollment & lesson-access UI (`[P2]`):** No unit/component tests for `EnrolledCoursesGrid`, `EnrolledCourseCard`, `EnrollCard`, `getCourseEnrollment`, or `LessonPage` error/unauthorized states. `[مُثبت بالكود]` `[Certain]`
8. **`Lesson::previousLesson()` redundant queries (`[P2]`):** `Lesson.php:72,80` executes `orderedLessons()->pluck('lessons.id')` and `Lesson::find(...)` on every `GET /lessons/{id}` request. `[مُثبت بالكود]` `[Certain]`
9. **Parallel `php artisan test` fails on shared `courses_testing` DB (`[P2]`):** Unfiltered `php artisan test` fails with 13 errors (`relation "roles" does not exist`, `personal_access_tokens` missing, and Postgres deadlocks) because parallel workers share the single `courses_testing` database. `[مُثبت باختبار]` `[Certain]`
