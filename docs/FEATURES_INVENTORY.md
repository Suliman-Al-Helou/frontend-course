# جرد الميزات الموجودة في المشروع (Features Inventory)

هذا المستند يوثّق الجرد الفعلي للميزات الموجودة في المشروع بناءً على فحص الكود المصدري في:
- **الواجهة الأمامية (Frontend):** `/home/suliman/Documents/courses/frontend-course` (`src/features/`, `src/app/`, `src/components/`)
- **الواجهة الخلفية (Backend):** `/home/suliman/Documents/courses/backendCourse` (`routes/api.php`, `app/Services/`)

---

## 1. ملخص سريع للميزات (12 مجلد Feature في `src/features/`)

| # | اسم الميزة (`src/features/`) | النطاق / الدور | المسارات المرتبطة (`src/app/`) | نقاط الـ API الرئيسية (`backendCourse`) |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `auth` | المصادقة والهوية والجلسات | `(auth)/login`, `(auth)/register`, `(auth)/forgot-password`, `(auth)/reset-password`, `api/auth/*` | `/auth/register`, `/auth/login`, `/auth/google`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/me`, `/auth/logout` |
| 2 | `courses` | كتالوج الكورسات العام | `/`, `(public)/courses`, `(public)/courses/[courseId]` | `GET /courses`, `GET /courses/{course}` |
| 3 | `instructors` | المدربون (عرض عام + إدارة) | `(public)/instructors`, `(public)/instructors/[id]`, `/admin?tab=instructors` | `GET /instructors`, `GET /instructors/{id}`, `/admin/instructors/*` |
| 4 | `faqs` | الأسئلة الشائعة (عام + إدارة) | `/`, `/dashboard/contact`, `/admin?tab=faqs` | `GET /faqs`, `/admin/faqs/*` |
| 5 | `contact` | التواصل والدعم | `(public)/contact`, `/instructor/support` | إرسال خارجي (Formspree) + قنوات تواصل مباشرة |
| 6 | `student-home` | الرئيسية للطالب وتقويم Zoom | `(student)/dashboard` | `GET /dashboard/stats`, `GET /zoom-meetings`, `POST /zoom-meetings/{id}/attend` |
| 7 | `student-courses` | تعلم الطالب، الفيديو، المهام | `(student)/dashboard/courses`, `continue`, `videos`, `tasks` | `/my-courses`, `/courses/{id}/enrollment`, `/courses/{id}/enroll`, `/lessons/{id}/progress`, `/lessons/{id}/task`, `/lessons/in-progress` |
| 8 | `instructor-portal` | بوابة المدرب وإدارة مقرراته | `(instructor)/instructor`, `courses`, `courses/[id]`, `profile`, `support` | `/instructor/profile`, `/instructor/courses/*`, `/instructor/sections/*`, `/instructor/lessons/*`, `/instructor/lessons/{lesson}/task` |
| 9 | `admin-courses` | إدارة الكورسات والمناهج والتسجيلات | `(admin)/admin?tab=overview\|courses\|enrollments` | `/admin/courses/*`, `/admin/sections/*`, `/admin/lessons/*`, `/admin/enrollments/*` |
| 10 | `admin-users` | إدارة الطلاب والمستخدمين | `(admin)/admin?tab=students` | `/admin/users`, `/admin/students`, `DELETE/PATCH /admin/users/{user}` |
| 11 | `media-pipeline` | لقاءات Zoom وبنك الفيديو و YouTube | `(admin)/admin?tab=zoom` | `/admin/zoom-meetings/*`, `/admin/video-assets/*`, `/admin/youtube/*` |
| 12 | `notifications` | الإشعارات داخل التطبيق | مكوّن مشترك (`NotificationBell`) | `GET /notifications`, `POST /notifications/{id}/read`, `POST /notifications/read-all` |

---

## 2. التفاصيل حسب النطاق (Domain Breakdown)

### أ. النطاق العام والتسويقي (`(public)` و `/`)
- **الصفحة الرئيسية (`src/app/page.tsx` + `src/components/landing/`):**
  - شريط التنقل (`Navbar`, `NavbarClient`) والتذييل (`Footer`).
  - أقسام الهبوط: `HeroSection`, `CoursesSection`, `FeaturesSection`, `TestimonialsSection`, `CTASection`, `FAQSection`.
- **الكتالوج العام للكورسات (`src/features/courses/`):**
  - صفحة تصفح الكورسات `/courses` مع البحث والفلترة حسب المستوى.
  - صفحة تفاصيل الكورس `/courses/[courseId]` مع استعراض المنهج وطلب التسجيل (`getCourseEnrollment`).
- **دليل المدربين العام (`src/features/instructors/`):**
  - قائمة المدربين `/instructors` وملف المدرب التفصيلي `/instructors/[id]`.
- **التواصل والصفحات القانونية:**
  - صفحة التواصل `/contact` عبر `src/features/contact/` (`ContactForm`, `ContactInfo`).
  - صفحات `/privacy` و `/terms`.

### ب. المصادقة والهوية (`src/features/auth/`)
- **تسجيل الدخول وإنشاء الحساب واستعادة كلمة المرور:**
  - `/login`, `/register`, `/forgot-password`, `/reset-password`.
  - دعم تسجيل الدخول عبر Google (`/api/auth/google`).
- **إدارة الجلسة الآمنة:**
  - تخزين وتشفير الجلسة على السيرفر عبر `src/features/auth/server/session.ts` (Iron Session) وRoute Handlers في `src/app/api/auth/*` (`login`, `register`, `logout`, `me`, `google`).
  - حالة المستخدم الحالية عبر `authQueries.user()` و `useCurrentUser`.

### ج. بوابة الطالب (`(student)/dashboard/*`)
- **لوحة الطالب الرئيسية (`src/features/student-home/` — `/dashboard`):**
  - بطاقات الإحصائيات (`StatsCards`)، نتائج الاختبارات (`ExamResults`)، وتقويم لقاءات Zoom الشهري مع تسجيل الانضمام/الحضور (`useZoomMeetings`, `useJoinZoomMeeting`).
- **الكورسات المسجلة ومواصلة التعلم (`src/features/student-courses/`):**
  - `/dashboard/courses`: شبكة الكورسات المسجل بها الطالب (`EnrolledCoursesGrid`, `EnrolledCourseCard`).
  - `/dashboard/continue`: الدروس التي بدأ الطالب مشاهدتها ولم يكملها (`inProgressLessons`).
  - `/dashboard/videos`: عرض فيديوهات الكورس المختار مع حالة إكمال كل درس.
  - `/dashboard/tasks`: استعراض وحل المهام/الاختبارات الخاصة بالدروس.
  - مشغل الفيديو وتتبع التقدم وحل الاختبارات (`VideoPlayer`, `LessonSidebar`, `TaskSection`, `useVideoProgressTracker`).
- **صفحات إضافية للطالب:**
  - `/dashboard/profile`: عرض الملف الشخصي للطالب.
  - `/dashboard/contact`: الأسئلة الشائعة والتواصل من داخل لوحة الطالب.

### د. بوابة المدرب (`(instructor)/instructor/*` — `src/features/instructor-portal/`)
- **لوحة المدرب (`/instructor`):** نظرة عامة وإحصائيات سريعة (`InstructorDashboardOverview`, `InstructorQuickStats`).
- **إدارة الكورسات الموكلة (`/instructor/courses` و `/instructor/courses/[id]`):**
  - قائمة الكورسات (`InstructorCourseList`, `InstructorCourseCard`).
  - مساحة عمل الكورس (`InstructorCourseWorkspace`) وتعديل البيانات التعليمية (`InstructorCourseContentEditor`).
  - بناء المنهج: الفصول والدروس (`InstructorCurriculumView`, `InstructorCurriculumSectionItem`, `InstructorCurriculumLessonItem`, `InstructorCurriculumModals`, `InstructorCurriculumVideoPickerModal`).
  - إدارة مهام/اختبارات الدروس (`InstructorLessonTaskEditor`).
- **الملف الشخصي والدعم:**
  - `/instructor/profile`: عرض وتحديث ملف المدرب (`InstructorProfileView`).
  - `/instructor/support`: الأسئلة الشائعة للمدربين ونموذج التواصل (`ContactForm`, `ContactInfo`).

### هـ. لوحة الإدارة (`(admin)/admin/page.tsx`)
تتكون لوحة الإدارة من 7 تبويبات رئيسية:
1. **`overview` (نظرة عامة):** `AdminStatsCards` و `CoursesPriceOverview` (`src/features/admin-courses/`).
2. **`enrollments` (طلبات التسجيل):** `EnrollmentRequests` والموافقة/الرفض وإسناد الطلاب يدوياً (`src/features/admin-courses/`).
3. **`students` (الطلاب):** `StudentsManagementTab`، عرض تفاصيل الطالب واشتراكاته (`StudentDetailsModal`)، وحذف الحساب (`DeleteStudentDialog`) (`src/features/admin-users/`).
4. **`courses` (الكورسات):** إدارة الكورسات CRUD، الأقسام، الدروس، ومهام الدروس (`src/features/admin-courses/`).
5. **`instructors` (المدربون):** `ManageInstructorsTab` و `InstructorFormModal` (`src/features/instructors/`).
6. **`faqs` (الأسئلة الشائعة):** `ManageFaqTab` (`src/features/faqs/`).
7. **`zoom` (لقاءات Zoom وبنك الفيديو):** `MediaPipelineTab` (`src/features/media-pipeline/`) ويشمل:
   - إدارة لقاءات Zoom وسجل الحضور (`LiveMeetingsView`, `ZoomMeetingModal`).
   - بنك الفيديو ورفع الملفات المجزأ Chunked Upload (`VideoAssetsView`, `VideoAssetModal`).
   - ربط قناة YouTube عبر OAuth2 (`youtube/status`, `auth-url`, `callback`, `disconnect`).

### و. ميزات وبنية مشتركة (Cross-Cutting)
- **الإشعارات (`src/features/notifications/`):** `NotificationBell` مع Polling كل 60 ثانية وتحديد المقروء.
- **وكيل API وإعادة التحقق (`src/app/api/[...path]/route.ts`, `src/app/api/revalidate/route.ts`).**
- **تثبيت التطبيق والسمة (`src/components/InstallButton.tsx`, `src/components/shared/Themetoggle.tsx`).**
- **المصادقة والصحة في الباك إند:** `GET /api/health` + حماية المسارات عبر `auth:sanctum` و `role:instructor|admin` و `can:manageAdmin` و Rate Limiting (`throttle:*`).
