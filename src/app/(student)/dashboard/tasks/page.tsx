"use client";

import { useState, useMemo, useRef, Suspense } from "react";
import {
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
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { notify } from "@/components/ui/sonner";
import { EmptyState } from "@/components/shared/states/EmptyState";
import { courseQueries } from "@/features/courses";
import { studentHomeQueries } from "@/features/student-home";
import {
  studentCourseQueries,
  submitLessonTask,
  CourseFilterDropdown,
  useEnrolledCourses,
} from "@/features/student-courses";
import type { Task, TaskResult } from "@/features/student-courses";

function TasksContent() {
  const { courses, selectedId, isLoading: loadingCourses, selectCourse } = useEnrolledCourses();
  const [openLessonId, setOpenLessonId] = useState<number | null>(null);

  const { data: course, isLoading: loadingCourse } = useQuery({
    ...courseQueries.detail(String(selectedId)),
    enabled: Boolean(selectedId),
  });

  const loading = Boolean(selectedId) && loadingCourse;

  const courseLessons = useMemo(() => {
    if (!course?.sections) return [];
    return course.sections.flatMap((section) =>
      (section.lessons ?? []).map((lesson) => ({
        ...lesson,
        course: { id: course.id, title: course.title },
        section: { id: section.id, title: section.title },
      })),
    );
  }, [course]);

  if (loadingCourses) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-card rounded-2xl h-16 border border-border animate-pulse motion-reduce:animate-none"
          />
        ))}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">المهام التطبيقية</h1>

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
              className="bg-card rounded-2xl h-16 border border-border animate-pulse motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : courseLessons.length === 0 ? (
        <Card className="rounded-2xl border-border">
          <EmptyState
            icon={ClipboardList}
            title="لا توجد مهام متاحة بعد"
            description="تظهر هنا المهام والواجبات المرتبطة بدروس الكورسات المسجل بها."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {courseLessons.map((lesson) => (
            <TaskAccordionItem
              key={lesson.id}
              lesson={lesson}
              isOpen={openLessonId === lesson.id}
              onToggle={() => setOpenLessonId(openLessonId === lesson.id ? null : lesson.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Accordion Item with On-Demand Task Loading ── */
function TaskAccordionItem({
  lesson,
  isOpen,
  onToggle,
}: {
  lesson: {
    id: number;
    title: string;
    course: { id: number; title: string };
    section: { id: number; title: string };
  };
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

  return (
    <Card className="rounded-2xl overflow-hidden">
      <Button
        variant="ghost"
        onClick={onToggle}
        className="w-full h-auto p-4 flex items-center justify-between gap-4 text-start rounded-none hover:bg-muted/30 font-normal"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{lesson.title}</p>
            <p className="text-xs text-muted-foreground">
              {lesson.course.title} • {lesson.section.title}
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" aria-hidden="true" />
        )}
      </Button>

      {isOpen && (
        <div className="border-t border-border p-4">
          {loadingTask ? (
            <div className="flex items-center gap-3 py-6 justify-center text-muted-foreground">
              <Loader2
                className="w-5 h-5 animate-spin motion-reduce:animate-none text-primary"
                aria-hidden="true"
              />
              <span className="text-sm">جارٍ تحميل المهمة...</span>
            </div>
          ) : isTaskError ? (
            <div role="alert" className="py-6 text-center text-destructive text-sm">
              تعذر تحميل المهمة أو أن الدرس مقفل حالياً.
            </div>
          ) : !task ? (
            <div className="py-6 text-center text-muted-foreground text-sm">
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

        {!result.passed && hasAttemptsRemaining && (
          <Button type="button" variant="outline" onClick={handleRetry} className="w-full gap-2">
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>حاول مرة أخرى ({result.attempts_remaining} محاولة متبقية)</span>
          </Button>
        )}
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
              <textarea
                rows={3}
                value={answers[String(q.id)] ?? ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [String(q.id)]: e.target.value }))
                }
                aria-label={questionText}
                placeholder="اكتب إجابتك هنا..."
                className="w-full min-h-[44px] p-3 rounded-xl border border-border bg-background text-foreground text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors motion-reduce:transition-none"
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
