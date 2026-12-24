"use client";

import { useState, useMemo, useRef, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ChevronLeft,
  Loader2,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { notify } from "@/components/ui/sonner";
import { EmptyState } from "@/components/shared/states/EmptyState";
import { courseQueries } from "@/features/courses";
import { studentHomeQueries, useExamResults } from "@/features/student-home";
import type { ExamResult } from "@/features/student-home/types";
import {
  studentCourseQueries,
  submitLessonTask,
  CourseFilterDropdown,
  useEnrolledCourses,
} from "@/features/student-courses";
import type { Task, TaskResult } from "@/features/student-courses";

type TaskStatusFilter = "all" | "pending" | "failed" | "passed";

const STATUS_FILTER_OPTIONS: { value: TaskStatusFilter; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "pending", label: "لم تُنجز" },
  { value: "failed", label: "تحتاج إعادة" },
  { value: "passed", label: "مكتملة" },
];

function TasksContent() {
  const { courses, selectedId, isLoading: loadingCourses, selectCourse } = useEnrolledCourses();
  const [openLessonId, setOpenLessonId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>("all");

  const {
    data: course,
    isLoading: loadingCourse,
    isError: isCourseError,
    refetch: refetchCourse,
  } = useQuery({
    ...courseQueries.detail(String(selectedId)),
    enabled: Boolean(selectedId),
  });

  const { data: examData } = useExamResults();

  const latestAttemptByLessonId = useMemo(() => {
    const map = new Map<number, ExamResult>();
    for (const row of examData?.results ?? []) {
      if (row.lesson_id && !map.has(row.lesson_id)) {
        map.set(row.lesson_id, row);
      }
    }
    return map;
  }, [examData]);

  const loading = Boolean(selectedId) && loadingCourse;

  const courseLessons = useMemo(() => {
    if (!course?.sections) return [];
    let number = 0;
    return course.sections.flatMap((section) =>
      (section.lessons ?? []).map((lesson) => ({
        ...lesson,
        lessonNumber: ++number,
        course: { id: course.id, title: course.title, cover_image: course.cover_image },
        section: { id: section.id, title: section.title },
      })),
    );
  }, [course]);

  const filterCounts = useMemo(() => {
    let pending = 0;
    let failed = 0;
    let passed = 0;

    for (const lesson of courseLessons) {
      const attempt = latestAttemptByLessonId.get(lesson.id);
      if (!attempt) {
        pending += 1;
      } else if (attempt.passed) {
        passed += 1;
      } else {
        failed += 1;
      }
    }

    return {
      all: courseLessons.length,
      pending,
      failed,
      passed,
    };
  }, [courseLessons, latestAttemptByLessonId]);

  const filteredLessons = useMemo(() => {
    if (statusFilter === "all") return courseLessons;
    return courseLessons.filter((lesson) => {
      const attempt = latestAttemptByLessonId.get(lesson.id);
      if (statusFilter === "pending") return !attempt;
      if (statusFilter === "failed") return Boolean(attempt && !attempt.passed);
      return Boolean(attempt && attempt.passed);
    });
  }, [courseLessons, latestAttemptByLessonId, statusFilter]);

  if (loadingCourses) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-[22px] border border-border bg-card motion-reduce:animate-none"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">المهام التطبيقية</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            أنجز المهام المرتبطة بدروسك وراجع نتائجك وما تبقّى من الأسئلة
          </p>
        </div>
        <Link
          href="/courses"
          className="inline-flex min-h-[44px] w-fit shrink-0 items-center gap-2 rounded-[10px] border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          تصفّح الكورسات
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Course Dropdown */}
      <CourseFilterDropdown
        courses={courses}
        selectedId={selectedId}
        onSelect={selectCourse}
        hideIfSingle
      />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-[22px] border border-border bg-card motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : isCourseError ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 rounded-[24px] border border-destructive/30 bg-destructive/5 p-6 text-center text-destructive"
        >
          <p className="text-sm font-medium">تعذر تحميل مهام الكورس. يرجى المحاولة مرة أخرى.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetchCourse()}
            className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : courseLessons.length === 0 ? (
        <Card className="rounded-[24px] border-border shadow-none">
          <EmptyState
            icon={ClipboardList}
            title="لا توجد مهام متاحة بعد"
            description="تظهر هنا المهام والواجبات المرتبطة بدروس الكورسات المسجل بها."
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <div
            role="group"
            aria-label="تصفية المهام حسب الحالة"
            className="flex flex-wrap items-center gap-2"
          >
            {STATUS_FILTER_OPTIONS.map((option) => {
              const active = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(option.value)}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  <span>{option.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                      active
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {filterCounts[option.value]}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredLessons.length === 0 ? (
            <Card className="rounded-[24px] border-border shadow-none">
              <EmptyState
                icon={ClipboardList}
                title="لا توجد مهام مطابقة للتصفية الحالية"
                description="جرّب اختيار حالة أخرى أو عرض جميع المهام المتاحة في هذا الكورس."
              >
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStatusFilter("all")}
                  className="min-h-[44px] rounded-[10px]"
                >
                  عرض كل المهام
                </Button>
              </EmptyState>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredLessons.map((lesson) => (
                <TaskAccordionItem
                  key={lesson.id}
                  lesson={lesson}
                  lessonNumber={lesson.lessonNumber}
                  latestAttempt={latestAttemptByLessonId.get(lesson.id)}
                  isOpen={openLessonId === lesson.id}
                  onToggle={() => setOpenLessonId(openLessonId === lesson.id ? null : lesson.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Card Item with On-Demand Task Loading & Direct Review Link ── */
function TaskAccordionItem({
  lesson,
  lessonNumber,
  latestAttempt,
  isOpen,
  onToggle,
}: {
  lesson: {
    id: number;
    title: string;
    course: { id: number; title: string; cover_image?: string | null };
    section: { id: number; title: string };
  };
  lessonNumber: number;
  latestAttempt?: ExamResult;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const {
    data: task,
    isLoading: loadingTask,
    isError: isTaskError,
  } = useQuery({
    ...studentCourseQueries.lessonTask(lesson.id),
    enabled: isOpen,
  });

  const cover = lesson.course.cover_image;
  const panelId = `task-panel-${lesson.id}`;

  return (
    <Card
      className={`overflow-hidden rounded-[22px] border border-border/80 bg-card shadow-none transition-colors hover:border-primary/35 ${
        isOpen ? "md:col-span-2" : ""
      }`}
    >
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start gap-3.5">
          {/* Course cover thumbnail */}
          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-gradient-to-br from-slate-800 via-primary/40 to-sky-900/60">
            {cover ? (
              <Image
                src={cover}
                alt={lesson.course.title}
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-white/80">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="shrink-0 rounded-md bg-primary/15 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-primary-text">
                درس {latestAttempt?.lesson_number || lessonNumber}
              </span>
              {latestAttempt ? (
                <Badge
                  variant={latestAttempt.passed ? "success" : "destructive"}
                  className="rounded-full px-2 py-0.5 font-mono text-[10.5px] tabular-nums"
                >
                  {latestAttempt.passed ? "تم الإنجاز" : "لم يُجتز"} · {latestAttempt.score}%
                </Badge>
              ) : (
                <span className="rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                  لم تُنجز بعد
                </span>
              )}
            </div>
            <h2
              dir="auto"
              className="mt-1.5 truncate text-sm font-semibold text-foreground sm:text-[15px]"
            >
              {lesson.title}
            </h2>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{lesson.section.title}</p>
          </div>
        </div>

        {/* Action row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
          <Link
            href={`/courses/${lesson.course.id}/lessons/${lesson.id}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-all hover:brightness-110 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            الانتقال للدرس
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-controls={isOpen ? panelId : undefined}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[10px] border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>{isOpen ? "إخفاء المهمة" : latestAttempt ? "إعادة المحاولة" : "عرض المهمة"}</span>
            {isOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        <div id={panelId} className="border-t border-border p-4 sm:p-5">
          {loadingTask ? (
            <div className="flex items-center justify-center gap-3 py-6 text-muted-foreground">
              <Loader2
                className="h-5 w-5 animate-spin text-primary motion-reduce:animate-none"
                aria-hidden="true"
              />
              <span className="text-sm">جارٍ تحميل المهمة...</span>
            </div>
          ) : isTaskError ? (
            <div
              role="alert"
              className="rounded-xl border border-destructive/35 bg-destructive/5 px-4 py-3 text-center text-sm text-destructive"
            >
              تعذر تحميل المهمة أو أن الدرس مقفل حالياً.
            </div>
          ) : !task ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              لا توجد مهمة تطبيقية مرفقة بهذا الدرس.
            </div>
          ) : (
            <InlineTask task={task} lessonId={lesson.id} courseId={lesson.course.id} />
          )}
        </div>
      )}
    </Card>
  );
}

/* ── Inline Task Component ── */
function InlineTask({
  task,
  lessonId,
  courseId,
}: {
  task: Task;
  lessonId: number;
  courseId: number;
}) {
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TaskResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isSubmittingRef = useRef<boolean>(false);

  const questions = task.questions ?? [];
  const allAnswered =
    questions.length > 0 && questions.every((q) => Boolean(answers[String(q.id)]?.trim()));

  const submitMutation = useMutation({
    mutationFn: (payload: Record<string, string>) => submitLessonTask(lessonId, payload),
    onSuccess: async (res) => {
      setSubmitError(null);
      setResult(res);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: studentCourseQueries.lessonTask(lessonId).queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: studentCourseQueries.completedLessons(courseId).queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: studentCourseQueries.courseSummary(courseId).queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: studentHomeQueries.stats().queryKey,
        }),
      ]);
    },
    onError: (err: unknown) => {
      const apiErr = err as { response?: { data?: { message?: string } } };
      const message =
        apiErr?.response?.data?.message || "تعذر إرسال إجابات المهمة، يرجى المحاولة مرة أخرى.";
      setSubmitError(message);
      notify.error(message);
    },
    onSettled: () => {
      isSubmittingRef.current = false;
    },
  });

  const handleSubmit = () => {
    if (isSubmittingRef.current || submitMutation.isPending || !allAnswered) return;
    isSubmittingRef.current = true;
    setSubmitError(null);
    submitMutation.mutate(answers);
  };

  const handleRetry = () => {
    setResult(null);
    setSubmitError(null);
    setAnswers({});
  };

  if (result) {
    const hasAttemptsRemaining = (result.attempts_remaining ?? 0) > 0;

    return (
      <div className="space-y-4">
        <div
          role="alert"
          aria-live="polite"
          className={`rounded-xl p-4 flex items-center gap-3 ${
            result.passed
              ? "bg-success/10 border border-success/30 text-success"
              : "bg-destructive/10 border border-destructive/30 text-destructive"
          }`}
        >
          {result.passed ? (
            <CheckCircle2 className="w-8 h-8 text-success flex-shrink-0" aria-hidden="true" />
          ) : (
            <XCircle className="w-8 h-8 text-destructive flex-shrink-0" aria-hidden="true" />
          )}
          <div>
            <p className={`font-bold ${result.passed ? "text-success" : "text-destructive"}`}>
              {result.passed ? "أحسنت! اجتزت المهمة 🎉" : "لم تجتز المهمة"}
            </p>
            <p className="text-sm text-muted-foreground mt-0.5">
              نتيجتك: <span className="font-bold text-foreground">{result.score}%</span> — المطلوب:{" "}
              {task.pass_percentage ?? 70}%
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {questions.map((q, i) => {
            const fb =
              result.results?.[String(q.id)] || (result.results as Record<string, any>)?.[q.id];
            return (
              <div
                key={q.id}
                className={`rounded-xl p-3 border text-sm ${
                  fb?.correct
                    ? "border-success/30 bg-success/5"
                    : "border-destructive/30 bg-destructive/5"
                }`}
              >
                <p className="font-medium text-foreground">
                  {i + 1}. {q.text || (q as Record<string, any>).question}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  إجابتك:{" "}
                  <span
                    className={
                      fb?.correct ? "text-success font-medium" : "text-destructive font-medium"
                    }
                  >
                    {answers[String(q.id)] || "—"}
                  </span>
                </p>
                {!fb?.correct && fb?.correct_answer && (
                  <p className="text-xs text-success mt-0.5 font-medium">
                    الإجابة الصحيحة: {fb.correct_answer}
                  </p>
                )}
                {fb?.explanation && (
                  <p className="text-xs text-muted-foreground mt-1 pt-1 border-t border-border">
                    {fb.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2.5">
          {!result.passed && hasAttemptsRemaining && (
            <Button
              type="button"
              variant="outline"
              onClick={handleRetry}
              className="flex-1 gap-2 rounded-[10px]"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>حاول مرة أخرى ({result.attempts_remaining} محاولة متبقية)</span>
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        أجب على جميع الأسئلة — المطلوب {task.pass_percentage ?? 70}% للنجاح
      </p>
      {submitError && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl p-3 border border-destructive/30 bg-destructive/10 text-destructive text-sm"
        >
          {submitError}
        </div>
      )}
      {questions.map((q, i) => {
        const questionText = q.text || (q as Record<string, any>).question || `السؤال ${i + 1}`;
        return (
          <div key={q.id} className="space-y-2">
            <p className="text-sm font-medium text-foreground">
              {i + 1}. {questionText}
            </p>
            {q.type === "mcq" && q.options && (
              <div className="space-y-2">
                {q.options.map((opt: string) => (
                  <label
                    key={opt}
                    className={`min-h-[44px] flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-primary/40 ${
                      answers[String(q.id)] === opt
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name={String(q.id)}
                      value={opt}
                      checked={answers[String(q.id)] === opt}
                      onChange={() => setAnswers((prev) => ({ ...prev, [String(q.id)]: opt }))}
                      className="accent-primary"
                    />
                    <span className="text-sm">{opt}</span>
                  </label>
                ))}
              </div>
            )}
            {q.type === "true_false" && (
              <div className="flex gap-2">
                {["صح", "خطأ"].map((opt) => (
                  <label
                    key={opt}
                    className={`min-h-[44px] flex-1 flex items-center justify-center p-3 rounded-xl border cursor-pointer transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-primary/40 ${
                      answers[String(q.id)] === opt
                        ? "border-primary bg-primary/5 text-primary font-medium"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name={String(q.id)}
                      value={opt}
                      checked={answers[String(q.id)] === opt}
                      onChange={() => setAnswers((prev) => ({ ...prev, [String(q.id)]: opt }))}
                      className="sr-only"
                    />
                    <span className="text-sm">{opt}</span>
                  </label>
                ))}
              </div>
            )}
            {q.type === "open" && (
              <Textarea
                rows={3}
                value={answers[String(q.id)] ?? ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [String(q.id)]: e.target.value }))
                }
                aria-label={questionText}
                placeholder="اكتب إجابتك هنا..."
                className="resize-none"
              />
            )}
          </div>
        );
      })}
      <Button
        type="button"
        onClick={handleSubmit}
        disabled={!allAnswered || submitMutation.isPending}
        loading={submitMutation.isPending}
        className="w-full gap-2 font-medium"
      >
        <span>{submitMutation.isPending ? "جاري التصحيح..." : "تسليم المهمة"}</span>
        {!submitMutation.isPending && <ChevronLeft className="w-4 h-4" aria-hidden="true" />}
      </Button>
    </div>
  );
}

export default function TasksPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-card rounded-2xl h-16 border border-border animate-pulse motion-reduce:animate-none"
            />
          ))}
        </div>
      }
    >
      <TasksContent />
    </Suspense>
  );
}
