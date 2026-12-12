"use client";

import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle, RefreshCw, Send, HelpCircle, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { notify } from "@/components/ui/sonner";
import { studentHomeQueries } from "@/features/student-home";
import { submitLessonTask } from "../../api";
import { studentCourseQueries } from "../../queries/studentCourses.queries";
import type { Task, TaskResult } from "../../types";

export interface TaskSectionProps {
  task: Task;
  lessonId: number | string;
  courseId?: number | string;
  onPassed?: () => void;
}

export function TaskSection({ task, lessonId, courseId, onPassed }: TaskSectionProps) {
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TaskResult | null>(null);
  const [attempts, setAttempts] = useState<number>(task.attempts_used ?? 0);

  // قفل التزامن لمنع الإرسال المزدوج
  const isSubmittingRef = useRef<boolean>(false);

  const cooldownMinutes = task.cooldown_remaining_minutes ?? 0;
  const isCooldown = cooldownMinutes > 0;
  const allAnswered =
    task.questions.length > 0 &&
    task.questions.every((q) => Boolean(answers[String(q.id)]?.trim()));

  const submitMutation = useMutation({
    mutationFn: (payload: Record<string, string>) => submitLessonTask(lessonId, payload),
    onSuccess: async (res) => {
      setResult(res);
      setAttempts((prev) => res.attempts_used ?? prev + 1);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: studentCourseQueries.lessonTask(lessonId).queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: studentCourseQueries.lessonProgress(lessonId).queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: studentCourseQueries.enrolled().queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: studentHomeQueries.stats().queryKey,
        }),
        courseId !== undefined
          ? queryClient.invalidateQueries({
              queryKey: studentCourseQueries.completedLessons(courseId).queryKey,
            })
          : queryClient.invalidateQueries({
              queryKey: [...studentCourseQueries.all(), "completed-lessons"],
            }),
        courseId !== undefined
          ? queryClient.invalidateQueries({
              queryKey: studentCourseQueries.courseSummary(courseId).queryKey,
            })
          : queryClient.invalidateQueries({
              queryKey: [...studentCourseQueries.all(), "summary"],
            }),
      ]);

      if (res.passed) {
        onPassed?.();
      }
    },
    onError: (err: unknown) => {
      const apiErr = err as { response?: { data?: { message?: string } } };
      const message =
        apiErr?.response?.data?.message || "تعذر إرسال إجابات المهمة، يرجى المحاولة مرة أخرى.";
      notify.error(message);
    },
    onSettled: () => {
      isSubmittingRef.current = false;
    },
  });

  const handleSubmit = () => {
    if (isSubmittingRef.current || submitMutation.isPending || !allAnswered || isCooldown) return;
    isSubmittingRef.current = true;
    submitMutation.mutate(answers);
  };

  const handleRetry = () => {
    setResult(null);
    setAnswers({});
  };

  // ── عرض حالة الاجتياز المسبق ──────────────────────────────────
  if (task.already_passed && !result) {
    return (
      <Card className="p-6 sm:p-8 space-y-4">
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl p-5 sm:p-6 flex items-center gap-4 border bg-success/10 border-success/30 text-success"
        >
          <CheckCircle2 className="w-10 h-10 flex-shrink-0" aria-hidden="true" />
          <div>
            <h3 className="text-xl font-bold leading-tight">
              أحسنت! لقد اجتزت هذه المهمة بنجاح 🎉
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5">
              درجة النجاح المطلوبة: {task.pass_percentage}% — المحاولات المستخدمة: {attempts} من{" "}
              {task.max_attempts}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  // ── عرض نتيجة الاختبار ──────────────────────────────────────────
  if (result) {
    const isPassed = result.passed;
    const canRetry =
      result.attempts_remaining !== undefined
        ? result.attempts_remaining > 0
        : attempts < task.max_attempts;

    return (
      <Card className="p-6 sm:p-8 space-y-6">
        {/* النتيجة الإجمالية */}
        <div
          role="alert"
          aria-live="polite"
          className={`rounded-2xl p-5 sm:p-6 flex items-center gap-4 border ${
            isPassed
              ? "bg-success/10 border-success/30 text-success"
              : "bg-destructive/10 border-destructive/30 text-destructive"
          }`}
        >
          {isPassed ? (
            <CheckCircle2 className="w-10 h-10 flex-shrink-0" aria-hidden="true" />
          ) : (
            <XCircle className="w-10 h-10 flex-shrink-0" aria-hidden="true" />
          )}
          <div>
            <h3 className="text-xl font-bold leading-tight">
              {isPassed ? "أحسنت! لقد اجتزت المهمة بنجاح 🎉" : "للأسف، لم تجتز المهمة هذه المرة"}
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5">
              نتيجتك: <span className="font-bold text-foreground">{result.score}%</span> — درجة
              النجاح المطلوبة: {task.pass_percentage}%
            </p>
          </div>
        </div>

        {/* مراجعة الإجابات والتغذية الراجعة */}
        <div className="space-y-4">
          <h4 className="font-semibold text-foreground text-sm">مراجعة الإجابات:</h4>
          {task.questions.map((q, i) => {
            const qKey = String(q.id);
            const fb = result.results?.[qKey];
            const isCorrect = fb?.correct;

            return (
              <div
                key={qKey}
                className={`rounded-xl p-4 sm:p-5 border transition-colors motion-reduce:transition-none ${
                  isCorrect
                    ? "border-success/30 bg-success/5"
                    : "border-destructive/30 bg-destructive/5"
                }`}
              >
                <p className="text-sm font-semibold text-foreground leading-relaxed">
                  {i + 1}. {q.text}
                </p>
                <div className="mt-2.5 text-xs space-y-1">
                  <p className="text-muted-foreground">
                    إجابتك:{" "}
                    <span
                      className={`font-semibold ${isCorrect ? "text-success" : "text-destructive"}`}
                    >
                      {answers[qKey] || "لم تجب"}
                    </span>
                  </p>
                  {!isCorrect && fb?.correct_answer && (
                    <p className="text-success font-semibold">
                      الإجابة الصحيحة: {fb.correct_answer}
                    </p>
                  )}
                  {fb?.explanation && (
                    <p className="text-muted-foreground pt-2 mt-2 border-t border-border/50">
                      💡 {fb.explanation}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* أزرار الإجراءات بعد النتيجة */}
        <div className="pt-2 flex items-center justify-between border-t border-border">
          <span className="text-xs text-muted-foreground">
            المحاولات: {attempts} من {task.max_attempts}
          </span>

          {!isPassed && canRetry && (
            <Button type="button" variant="outline" onClick={handleRetry} className="gap-2">
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>إعادة المحاولة</span>
            </Button>
          )}
        </div>
      </Card>
    );
  }

  // ── نموذج الإجابة عن الأسئلة ──────────────────────────────────
  return (
    <Card className="p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h3 className="text-lg font-bold text-foreground">مهمة الدرس التطبيقية</h3>
          <p className="text-xs text-muted-foreground mt-1">
            أجب عن الأسئلة التالية لتثبيت معلوماتك واجتياز الدرس
          </p>
        </div>
        <div className="text-xs text-muted-foreground text-end">
          <span className="font-semibold text-foreground">نسبة النجاح:</span> {task.pass_percentage}
          %
        </div>
      </div>

      {isCooldown && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl p-4 border border-warning/30 bg-warning/10 text-warning flex items-center gap-3 text-sm"
        >
          <Clock className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          <span>يرجى الانتظار {cooldownMinutes} دقيقة قبل إعادة المحاولة.</span>
        </div>
      )}

      <div className="space-y-6">
        {task.questions.map((q, idx) => {
          const qKey = String(q.id);
          const isOpenQuestion = q.type === "open" || !q.options?.length;

          return (
            <fieldset key={qKey} className="space-y-3">
              <legend className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
                <HelpCircle className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                <span>
                  {idx + 1}. {q.text}
                </span>
              </legend>

              {isOpenQuestion ? (
                <textarea
                  rows={3}
                  value={answers[qKey] ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [qKey]: e.target.value }))}
                  aria-label={q.text}
                  placeholder="اكتب إجابتك هنا..."
                  className="w-full min-h-[44px] p-3 rounded-xl border border-border bg-background text-foreground text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors motion-reduce:transition-none"
                />
              ) : (
                <div className="space-y-2">
                  {q.options!.map((option, optIdx) => {
                    const isSelected = answers[qKey] === option;
                    return (
                      <label
                        key={optIdx}
                        className={`min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-xl border text-sm cursor-pointer transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-primary/40 ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary font-semibold"
                            : "border-border bg-background hover:bg-muted/40 text-foreground"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${qKey}`}
                          value={option}
                          checked={isSelected}
                          onChange={() => setAnswers((prev) => ({ ...prev, [qKey]: option }))}
                          className="w-4 h-4 accent-primary focus:ring-primary/30"
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="pt-4 border-t border-border flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {Object.values(answers).filter((v) => v.trim()).length} من {task.questions.length} أسئلة
          مجاب عنها
        </span>

        <Button
          type="button"
          onClick={handleSubmit}
          disabled={!allAnswered || submitMutation.isPending || isCooldown}
          loading={submitMutation.isPending}
          className="gap-2 px-6"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>إرسال الإجابات</span>
        </Button>
      </div>
    </Card>
  );
}
