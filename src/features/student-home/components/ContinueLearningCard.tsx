"use client";

import Link from "next/link";
import { ArrowUpLeft, Play } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { studentCourseQueries } from "@/features/student-courses";

export default function ContinueLearningCard() {
  const { data: lessons, isLoading, isError } = useQuery(studentCourseQueries.inProgressLessons());
  const lesson = lessons?.[0];

  return (
    <section
      aria-labelledby="continue-learning-heading"
      className="overflow-hidden rounded-[24px] border border-border bg-card shadow-none"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
        <h2
          id="continue-learning-heading"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          تابع التعلم
        </h2>
        <Link
          href="/dashboard/continue"
          className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          جميع الدروس <ArrowUpLeft className="size-4" aria-hidden />
        </Link>
      </div>
      {isLoading ? (
        <div
          className="animate-pulse p-6 motion-reduce:animate-none"
          role="status"
          aria-label="جارٍ تحميل الدروس"
        >
          <div className="mb-3 h-5 w-1/2 rounded bg-muted" />
          <div className="h-2 w-full rounded bg-muted" />
        </div>
      ) : isError ? (
        <p className="p-6 text-sm text-muted-foreground">
          تعذر تحميل الدروس قيد المتابعة. افتح صفحة تابع التعلم للمحاولة مجدداً.
        </p>
      ) : lesson ? (
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0 flex-1">
            <p className="mb-2 text-xs text-muted-foreground">
              {lesson.course.title} · {lesson.section.title}
            </p>
            <h3 className="truncate text-base font-semibold text-foreground">{lesson.title}</h3>
            <div className="mt-4 flex items-center gap-3">
              <progress
                value={lesson.watched_percent}
                max={100}
                aria-label={`تقدم درس ${lesson.title}`}
                className="h-2 w-full max-w-sm overflow-hidden rounded-full accent-primary"
              />
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {lesson.watched_percent}%
              </span>
            </div>
          </div>
          <Link
            href={`/courses/${lesson.course.id}/lessons/${lesson.id}`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Play className="size-4" aria-hidden /> استئناف الدرس
          </Link>
        </div>
      ) : (
        <p className="p-6 text-sm text-muted-foreground">لا توجد دروس قيد المتابعة حالياً.</p>
      )}
    </section>
  );
}
