"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { ArrowLeft, BookOpen, Play } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { courseQueries } from "@/features/courses";
import { studentCourseQueries } from "@/features/student-courses";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/states/EmptyState";
import { ErrorState } from "@/components/shared/states/ErrorState";

function ContinueHeader({ subtitle }: { subtitle: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-foreground">تابع التعلم</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <Link
        href="/courses"
        className="inline-flex min-h-[44px] w-fit shrink-0 items-center gap-2 rounded-[10px] border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        تصفّح الكورسات
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function ContinuePage() {
  const {
    data: lessons = [],
    isLoading,
    isError,
    refetch,
  } = useQuery(studentCourseQueries.inProgressLessons());
  const { data: courses = [] } = useQuery(courseQueries.list());

  const coverByCourseId = useMemo(() => {
    const map = new Map<number, string | null | undefined>();
    for (const c of courses) {
      map.set(c.id, c.cover_image);
    }
    return map;
  }, [courses]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <ContinueHeader subtitle="الدروس التي بدأت بمشاهدتها ولم تكملها بعد" />
        <div role="status" aria-label="جارٍ تحميل الدروس الجاري تعلمها" className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex h-24 animate-pulse items-center gap-4 rounded-[22px] border border-border bg-card p-4 motion-reduce:animate-none"
            >
              <div className="h-14 w-20 shrink-0 rounded-xl bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 rounded bg-muted" />
                <div className="h-3 w-1/4 rounded bg-muted" />
                <div className="h-1.5 w-full max-w-md rounded bg-muted" />
              </div>
              <div className="h-9 w-28 shrink-0 rounded-[10px] bg-muted" />
            </div>
          ))}
          <span className="sr-only">جارٍ تحميل الدروس...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <ContinueHeader subtitle="الدروس التي بدأت بمشاهدتها ولم تكملها بعد" />
        <Card className="mx-auto max-w-lg rounded-[24px] border-destructive/20 shadow-none">
          <ErrorState
            message="حدث خطأ أثناء جلب قائمة الدروس، يرجى المحاولة ثانية."
            onRetry={() => refetch()}
          />
        </Card>
      </div>
    );
  }

  if (lessons.length === 0) {
    return (
      <div className="space-y-6">
        <ContinueHeader subtitle="الدروس التي بدأت بمشاهدتها ولم تكملها بعد" />
        <Card className="mx-auto max-w-xl rounded-[24px] border-border shadow-none">
          <EmptyState
            icon={Play}
            title="لا توجد دروس قيد المتابعة حالياً"
            description="لقد أكملت جميع الدروس التي بدأتها! يمكنك استكشاف كورساتك والبدء في درس جديد."
          >
            <Button asChild className="min-h-[44px] rounded-[10px] px-6">
              <Link href="/dashboard/courses">
                <BookOpen className="me-2 h-4 w-4" aria-hidden="true" />
                <span>الذهاب إلى كورساتي</span>
              </Link>
            </Button>
          </EmptyState>
        </Card>
      </div>
    );
  }

  const subtitle =
    lessons.length === 1
      ? "لديك درس واحد قيد المتابعة"
      : lessons.length === 2
        ? "لديك درسان قيد المتابعة"
        : `لديك ${lessons.length} ${lessons.length <= 10 ? "دروس" : "درساً"} قيد المتابعة`;

  return (
    <div className="space-y-6">
      <ContinueHeader subtitle={subtitle} />

      <div className="overflow-hidden rounded-[24px] border border-border bg-card shadow-none">
        <ul className="divide-y divide-border">
          {lessons.map((lesson, idx) => {
            const cover = coverByCourseId.get(lesson.course.id);
            return (
              <li
                key={lesson.id}
                className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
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

                  {/* Lesson badge + title + section + progress bar */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="shrink-0 rounded-md bg-primary/15 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-primary-text">
                        درس {idx + 1}
                      </span>
                      <p className="truncate text-sm font-semibold leading-snug text-foreground sm:text-[15px]">
                        {lesson.title}
                      </p>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {lesson.section.title}
                    </p>
                    <div className="mt-2.5 flex items-center gap-3">
                      <div
                        role="progressbar"
                        aria-valuenow={lesson.watched_percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`نسبة تقدم درس ${lesson.title}`}
                        className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-muted"
                      >
                        <div
                          className="h-1.5 rounded-full bg-primary transition-all duration-300 motion-reduce:transition-none"
                          style={{ width: `${lesson.watched_percent}%` }}
                        />
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-primary-text">
                        {lesson.watched_percent}%
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/courses/${lesson.course.id}/lessons/${lesson.id}`}
                  className="inline-flex min-h-[44px] w-fit shrink-0 items-center justify-center gap-1.5 rounded-[10px] bg-primary px-4 text-xs font-semibold text-primary-foreground transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  استئناف الدرس
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
