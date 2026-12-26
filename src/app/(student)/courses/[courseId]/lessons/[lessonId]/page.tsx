"use client";

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  Loader2,
  CheckCircle2,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/states/ErrorState";
import { notify } from "@/components/ui/sonner";
import { courseQueries } from "@/features/courses";
import { studentHomeQueries } from "@/features/student-home";
import {
  studentCourseQueries,
  saveLessonProgress,
  enrollInCourse,
  VideoPlayer,
  LessonSidebar,
  TaskSection,
} from "@/features/student-courses";

export default function LessonPage() {
  const params = useParams();
  const queryClient = useQueryClient();
  const courseId = params.courseId as string;
  const lessonId = params.lessonId as string;
  const numericLessonId = Number(lessonId);
  const isValidLessonId = Number.isInteger(numericLessonId) && numericLessonId > 0;

  // 1. استعلام تفاصيل الكورس والأقسام
  const {
    data: course,
    isLoading: courseLoading,
    isError: courseError,
    isFetching: courseFetching,
    refetch: refetchCourse,
  } = useQuery({
    ...courseQueries.detail(courseId),
    enabled: Boolean(courseId) && isValidLessonId,
  });

  // 1.1 استعلام بيانات الدرس المحمي ومصدر الفيديو المصرح به
  const {
    data: lessonDetail,
    isLoading: lessonLoading,
    isError: lessonError,
    error: lessonErrorObj,
    isFetching: lessonFetching,
    refetch: refetchLesson,
  } = useQuery({
    ...studentCourseQueries.lesson(numericLessonId),
    enabled: isValidLessonId,
  });

  // 2. استعلام تقدم الدرس الحالي
  const { data: progressData } = useQuery({
    ...studentCourseQueries.lessonProgress(numericLessonId),
    enabled: isValidLessonId,
  });

  // 3. استعلام مهمة الدرس الحالي إن وجدت
  const { data: task, isLoading: taskLoading } = useQuery({
    ...studentCourseQueries.lessonTask(numericLessonId),
    enabled: isValidLessonId,
    retry: false,
  });

  // 4. استخراج جميع الدروس وتحديد الدرس الحالي والسابق والتالي
  const allLessons = useMemo(() => course?.sections?.flatMap((s) => s.lessons) ?? [], [course]);

  const allLessonIds = useMemo(() => allLessons.map((l) => l.id), [allLessons]);

  const currentIdx = allLessons.findIndex((l) => l.id === numericLessonId);
  const currentLesson = allLessons[currentIdx];
  const currentSection = useMemo(
    () => course?.sections?.find((s) => s.lessons.some((l) => l.id === numericLessonId)) ?? null,
    [course, numericLessonId],
  );
  const nextLesson = allLessons[currentIdx + 1];
  const prevLesson = allLessons[currentIdx - 1];

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // 5. استعلام الدروس المكتملة عبر الكاش الموحد
  const { data: cachedCompletedIds = [] } = useQuery({
    ...studentCourseQueries.completedLessons(courseId, allLessonIds),
    enabled: isValidLessonId && allLessonIds.length > 0,
  });

  const [localCompletedIds, setLocalCompletedIds] = useState<number[]>([]);

  const completedIds = useMemo(
    () => Array.from(new Set([...cachedCompletedIds, ...localCompletedIds])),
    [cachedCompletedIds, localCompletedIds],
  );

  // حالة إتمام الفيديو واجتياز المهمة للدرس الحالي
  const isInitiallyCompleted = progressData?.completed || completedIds.includes(numericLessonId);

  const [videoCompleted, setVideoCompleted] = useState<boolean>(false);
  const [taskPassed, setTaskPassed] = useState<boolean>(false);

  const isVideoDone = isInitiallyCompleted || videoCompleted;
  const isTaskDone = isInitiallyCompleted || taskPassed || !task;

  // تسجيل تلقائي للكورسات المجانية عند دخول الدرس مع معالجة الأخطاء وتحديث كاش الاشتراك
  const hasAutoEnrolledRef = useRef(false);
  const invalidateEnrollmentCaches = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: studentCourseQueries.enrolled().queryKey,
    });
    void queryClient.invalidateQueries({
      queryKey: courseQueries.enrollmentStatus(courseId).queryKey,
    });
  }, [courseId, queryClient]);

  const { mutate: triggerAutoEnroll } = useMutation({
    mutationFn: (targetCourseId: number) => enrollInCourse(targetCourseId),
    onSuccess: () => {
      invalidateEnrollmentCaches();
    },
    onError: (err: unknown) => {
      const axiosErr = err as { response?: { status?: number; data?: { message?: string } } };
      const status = axiosErr?.response?.status;
      if (status === 401) return;
      if (status === 403 || status === 409) {
        // الطالب مسجل مسبقاً غالباً؛ نحدّث الكاش دون إظهار خطأ يعيق المشاهدة
        invalidateEnrollmentCaches();
        return;
      }
      const message =
        axiosErr?.response?.data?.message ||
        "تعذر تسجيلك تلقائياً في الكورس المجاني. يرجى المحاولة من صفحة الكورس.";
      notify.error(message);
    },
  });

  useEffect(() => {
    if (!isValidLessonId || !course || hasAutoEnrolledRef.current) return;
    const isFree = Number(course.price ?? 0) === 0 || Boolean(course.is_public);
    if (isFree && course.id) {
      hasAutoEnrolledRef.current = true;
      triggerAutoEnroll(course.id);
    }
  }, [isValidLessonId, course, triggerAutoEnroll]);

  const hasInvalidatedTaskRef = useRef(false);
  useEffect(() => {
    hasInvalidatedTaskRef.current = false;
  }, [numericLessonId]);

  const invalidateProgressDependentCaches = useCallback(
    (includeTask: boolean) => {
      void queryClient.invalidateQueries({
        queryKey: studentCourseQueries.inProgressLessons().queryKey,
      });
      if (includeTask) {
        void queryClient.invalidateQueries({
          queryKey: studentCourseQueries.lessonTask(numericLessonId).queryKey,
        });
      }
      void queryClient.invalidateQueries({
        queryKey: studentCourseQueries.courseSummary(courseId).queryKey,
      });
      void queryClient.invalidateQueries({
        queryKey: studentHomeQueries.stats().queryKey,
      });
    },
    [courseId, numericLessonId, queryClient],
  );

  // معالجة إتمام الفيديو وحفظ التقدم في السيرفر والكاش
  const handleVideoComplete = useCallback(async () => {
    try {
      await saveLessonProgress(numericLessonId, {
        watched_percent: 100,
        last_position: 0,
      });

      setVideoCompleted(true);
      setLocalCompletedIds((prev) =>
        prev.includes(numericLessonId) ? prev : [...prev, numericLessonId],
      );

      // إبطال كاش تقدم الدرس لتحديث الواجهة فوراً
      void queryClient.invalidateQueries({
        queryKey: studentCourseQueries.lessonProgress(numericLessonId).queryKey,
      });
      void queryClient.invalidateQueries({
        queryKey: studentCourseQueries.lesson(numericLessonId).queryKey,
      });
      void queryClient.invalidateQueries({
        queryKey: [...studentCourseQueries.all(), "completed-lessons", String(courseId)],
      });
      void queryClient.invalidateQueries({
        queryKey: studentCourseQueries.enrolled().queryKey,
      });
      invalidateProgressDependentCaches(true);
    } catch {
      // حفظ صامت في حالة عدم توفر الاتصال
    }
  }, [numericLessonId, courseId, queryClient, invalidateProgressDependentCaches]);

  const hasInvalidatedEnrolledOnProgressRef = useRef(false);
  const handleVideoProgress = useCallback(
    (percent: number, position: number) => {
      saveLessonProgress(numericLessonId, {
        watched_percent: percent,
        last_position: position,
      })
        .then((res) => {
          void queryClient.invalidateQueries({
            queryKey: studentCourseQueries.lessonProgress(numericLessonId).queryKey,
            refetchType: "none",
          });
          if (!hasInvalidatedEnrolledOnProgressRef.current) {
            hasInvalidatedEnrolledOnProgressRef.current = true;
            void queryClient.invalidateQueries({
              queryKey: studentCourseQueries.enrolled().queryKey,
            });
          }
          // Only re-fetch /task once when watch progress actually unlocks it (prevents 404 storm every 5s on task-less lessons).
          const shouldRefetchTask =
            Boolean(res?.task_unlocked || res?.completed) && !hasInvalidatedTaskRef.current;
          if (shouldRefetchTask) {
            hasInvalidatedTaskRef.current = true;
          }
          invalidateProgressDependentCaches(shouldRefetchTask);
        })
        .catch(() => {});
    },
    [numericLessonId, queryClient, invalidateProgressDependentCaches],
  );

  const handleTokenExpired = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: studentCourseQueries.lesson(numericLessonId).queryKey,
    });
  }, [numericLessonId, queryClient]);

  const handleRetry = useCallback(() => {
    if (courseError || !course) {
      void refetchCourse();
    }
    if (lessonError || !lessonDetail) {
      void refetchLesson();
    }
  }, [courseError, course, lessonError, lessonDetail, refetchCourse, refetchLesson]);

  // شاشة التحقق من صحة معرف الدرس في الرابط
  if (!isValidLessonId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4" dir="rtl">
        <ErrorState
          fullPage
          message="رابط الدرس غير صالح. يرجى التأكد من رقم الدرس أو العودة لصفحة الكورس."
        >
          <Button asChild className="w-full sm:w-auto">
            <Link href={`/courses/${courseId}`}>العودة للكورس</Link>
          </Button>
        </ErrorState>
      </div>
    );
  }

  // شاشة التحميل الأولية (هيكل مطابق للتخطيط لمنع اهتزاز الشاشة)
  if (courseLoading || lessonLoading) {
    return (
      <div
        role="status"
        aria-label="جارٍ تحميل بيانات الدرس"
        className="min-h-screen bg-background text-foreground"
        dir="rtl"
      >
        <div className="border-b border-border px-4 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="h-6 w-48 rounded-lg bg-muted animate-pulse motion-reduce:animate-none" />
            <div className="flex items-center gap-2">
              <div className="h-11 w-24 rounded-lg bg-muted animate-pulse motion-reduce:animate-none" />
              <div className="h-11 w-24 rounded-lg bg-muted animate-pulse motion-reduce:animate-none" />
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
          <div className="flex-1 min-w-0 space-y-6">
            <div className="space-y-2">
              <div className="h-7 w-2/3 rounded-lg bg-muted animate-pulse motion-reduce:animate-none" />
              <div className="h-4 w-32 rounded-md bg-muted animate-pulse motion-reduce:animate-none" />
            </div>
            <div className="w-full aspect-video rounded-2xl bg-muted animate-pulse motion-reduce:animate-none" />
          </div>
          <div className="w-full lg:w-80 h-96 rounded-2xl bg-muted animate-pulse motion-reduce:animate-none" />
        </div>
      </div>
    );
  }

  const effectiveLesson = lessonDetail || currentLesson;

  // شاشة الخطأ في حال عدم وجود الكورس أو الدرس أو عدم امتلاك الصلاحية
  if (courseError || lessonError || !course || !effectiveLesson) {
    const isForbidden =
      (lessonErrorObj as { response?: { status?: number } })?.response?.status === 403;
    const canRetry = !isForbidden;

    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4" dir="rtl">
        <ErrorState
          fullPage
          message={
            isForbidden
              ? "لا تملك صلاحية مشاهدة هذا الدرس. يرجى الاشتراك في الكورس أو التأكد من إكمال الدروس السابقة أولاً."
              : "تعذر العثور على بيانات هذا الدرس. تأكد من صحة الرابط أو عُد لصفحة الكورس."
          }
          onRetry={canRetry ? handleRetry : undefined}
          retrying={courseFetching || lessonFetching}
        >
          {canRetry && (
            <Button
              type="button"
              className="w-full sm:w-auto"
              loading={courseFetching || lessonFetching}
              onClick={handleRetry}
            >
              <RefreshCw aria-hidden="true" />
              إعادة المحاولة
            </Button>
          )}
          <Button asChild variant={canRetry ? "secondary" : "default"} className="w-full sm:w-auto">
            <Link href={`/courses/${courseId}`}>
              {isForbidden ? "العودة لصفحة الكورس للاشتراك" : "العودة للكورس"}
            </Link>
          </Button>
        </ErrorState>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground" dir="rtl">
      {/* الشريط العلوي الثابت */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-xl border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <Link
            href={`/courses/${courseId}`}
            className="min-h-[44px] min-w-0 flex-1 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-0" aria-hidden="true" />
            <span className="truncate">{course.title}</span>
          </Link>

          <nav aria-label="التنقل بين الدروس" className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={isSidebarOpen}
              aria-controls="lesson-syllabus-panel"
              onClick={() => setIsSidebarOpen((open) => !open)}
              className="hidden lg:inline-flex min-h-[44px] gap-1.5 text-muted-foreground hover:text-foreground motion-reduce:transition-none"
            >
              {isSidebarOpen ? (
                <>
                  <PanelLeftClose className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>إخفاء الفهرس</span>
                </>
              ) : (
                <>
                  <PanelLeftOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>إظهار الفهرس</span>
                </>
              )}
            </Button>

            {prevLesson && (
              <Button variant="outline" size="sm" asChild className="gap-1.5 min-h-[44px]">
                <Link href={`/courses/${courseId}/lessons/${prevLesson.id}`}>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>السابق</span>
                </Link>
              </Button>
            )}

            {nextLesson &&
              (isVideoDone && isTaskDone ? (
                <Button size="sm" asChild className="gap-1.5 min-h-[44px]">
                  <Link href={`/courses/${courseId}/lessons/${nextLesson.id}`}>
                    <span>التالي</span>
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled
                  title="أكمل مشاهدة الدرس واجتز مهمته لفتح الدرس التالي"
                  className="gap-1.5 min-h-[44px] text-xs sm:text-sm font-semibold cursor-not-allowed opacity-60"
                  aria-label="الدرس التالي مغلق حتى إكمال الدرس الحالي"
                >
                  <span>التالي</span>
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>
              ))}
          </nav>
        </div>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
        {/* منطقة الفيديو والمهام */}
        <div className="flex-1 min-w-0 space-y-6">
          <div>
            <nav
              aria-label="مسار التنقل"
              className="mb-2 flex flex-wrap items-center gap-1 text-xs sm:text-sm text-muted-foreground"
            >
              <Link
                href="/dashboard/courses"
                className="inline-flex items-center gap-1 py-1 hover:text-foreground transition-colors motion-reduce:transition-none"
              >
                كورساتي
              </Link>
              <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <Link
                href={`/courses/${courseId}`}
                className="inline-flex items-center gap-1 py-1 hover:text-foreground transition-colors motion-reduce:transition-none truncate max-w-[16rem]"
              >
                {course.title}
              </Link>
              {currentSection && (
                <>
                  <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-[16rem]">{currentSection.title}</span>
                </>
              )}
            </nav>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground leading-snug">
              {effectiveLesson.title}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
              الدرس {currentIdx >= 0 ? currentIdx + 1 : 1} من {allLessons.length || 1}
            </p>
          </div>

          {/* مشغل الفيديو المحصن */}
          <VideoPlayer
            key={numericLessonId}
            lessonId={numericLessonId}
            playback={lessonDetail?.playback ?? currentLesson?.playback ?? null}
            videoId={lessonDetail?.video_id || currentLesson?.video_id || ""}
            initialPosition={progressData?.last_position ?? 0}
            onProgress={handleVideoProgress}
            onComplete={handleVideoComplete}
            onTokenExpired={handleTokenExpired}
          />

          {/* شريط تأكيد إكمال الدرس */}
          {isVideoDone && !task && !taskLoading && (
            <div
              role="alert"
              className="flex items-center gap-3 p-4 bg-success/10 border border-success/30 rounded-2xl text-success"
            >
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <p className="text-sm font-semibold">
                أحسنت! لقد أكملت مشاهدة هذا الدرس، يمكنك الآن الانتقال للدرس التالي.
              </p>
            </div>
          )}

          {/* مؤشر تحميل المهمة */}
          {taskLoading && (
            <div className="flex items-center gap-3 p-4 bg-muted rounded-2xl">
              <Loader2
                className="w-5 h-5 text-primary animate-spin flex-shrink-0"
                aria-hidden="true"
              />
              <p className="text-sm text-muted-foreground">جارٍ تحميل المهمة التطبيقية للدرس...</p>
            </div>
          )}

          {/* نموذج المهمة إن وجد ولم يجتزه الطالب بعد */}
          {task && !isTaskDone && (
            <TaskSection
              task={task}
              lessonId={numericLessonId}
              onPassed={() => setTaskPassed(true)}
            />
          )}

          {/* شريط تأكيد اجتياز المهمة */}
          {task && isTaskDone && (
            <div
              role="alert"
              className="flex items-center gap-3 p-4 bg-success/10 border border-success/30 rounded-2xl text-success"
            >
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <p className="text-sm font-semibold">
                ممتاز! لقد اجتزت المهمة بنجاح، وأصبح الدرس التالي متاحاً للمتابعة.
              </p>
            </div>
          )}
        </div>

        {/* الشريط الجانبي لفهرس الدروس */}
        <div
          id="lesson-syllabus-panel"
          className={isSidebarOpen ? "w-full lg:w-80 shrink-0" : "w-full lg:hidden"}
        >
          <LessonSidebar
            courseId={courseId}
            courseTitle={course.title}
            sections={course.sections ?? []}
            currentLessonId={numericLessonId}
            completedIds={completedIds}
          />
        </div>
      </main>
    </div>
  );
}
