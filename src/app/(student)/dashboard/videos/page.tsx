"use client";

import { useMemo, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, Play, Video } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/states/EmptyState";
import { courseQueries } from "@/features/courses";
import {
  studentCourseQueries,
  CourseFilterDropdown,
  useEnrolledCourses,
} from "@/features/student-courses";

function VideosContent() {
  const { courses, selectedId, isLoading: loadingCourses, selectCourse } = useEnrolledCourses();

  const { data: course, isLoading: loadingCourse } = useQuery({
    ...courseQueries.detail(String(selectedId)),
    enabled: Boolean(selectedId),
  });

  const { data: summary, isLoading: loadingSummary } = useQuery({
    ...studentCourseQueries.courseSummary(String(selectedId)),
    enabled: Boolean(selectedId),
  });

  const loadingLessons = Boolean(selectedId) && (loadingCourse || loadingSummary);

  const lessons = useMemo(() => {
    if (!course?.sections) return [];
    const completedSet = new Set(summary?.completed_lesson_ids ?? []);

    return course.sections.flatMap((section) =>
      (section.lessons ?? []).map((lesson) => ({
        ...lesson,
        course,
        section,
        isCompleted: completedSet.has(lesson.id),
      })),
    );
  }, [course, summary]);

  if (loadingCourses)
    return (
      <div className="space-y-3 animate-pulse motion-reduce:animate-none">
        <div className="h-12 rounded-[22px] border border-border bg-card" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-20 rounded-[22px] border border-border bg-card" />
        ))}
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">الفيديوهات</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            استعرض جميع دروس الكورس وتابع مشاهدتك من حيث توقفت
          </p>
        </div>
        <Link
          href="/courses"
          className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-[10px] border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          تصفّح الكورسات
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Course Dropdown */}
      <CourseFilterDropdown courses={courses} selectedId={selectedId} onSelect={selectCourse} />

      {loadingLessons ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-[22px] border border-border bg-card motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : lessons.length === 0 ? (
        <Card className="rounded-[24px] border-border shadow-none">
          <EmptyState
            icon={Video}
            title="لا توجد دروس متاحة حالياً"
            description="لم يتم العثور على أي دروس منشورة لهذا الكورس حتى الآن."
          />
        </Card>
      ) : (
        <div className="overflow-hidden rounded-[24px] border border-border bg-card shadow-none">
          <ul className="divide-y divide-border">
            {lessons.map((lesson, idx) => {
              const isCompleted = lesson.isCompleted;
              const cover = lesson.course?.cover_image;

              return (
                <li
                  key={lesson.id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    {/* Course cover thumbnail with completed badge */}
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-gradient-to-br from-slate-800 via-primary/40 to-sky-900/60">
                      {cover ? (
                        <Image
                          src={cover}
                          alt={lesson.course?.title || lesson.title}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-white/80">
                          <BookOpen className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                      {isCompleted && (
                        <span
                          className="absolute bottom-1 left-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm"
                          aria-label="درس مكتمل"
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="shrink-0 rounded-md bg-primary/10 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-primary">
                          درس {idx + 1}
                        </span>
                        <p className="truncate text-sm font-semibold text-foreground sm:text-[15px]">
                          {lesson.title}
                        </p>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {lesson.section?.title}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <Button
                      asChild
                      size="sm"
                      variant={isCompleted ? "outline" : "default"}
                      className="h-9 rounded-[10px] px-4 text-xs font-semibold shadow-none"
                    >
                      <Link href={`/courses/${lesson.course?.id}/lessons/${lesson.id}`}>
                        {!isCompleted && (
                          <Play className="me-1 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        )}
                        {isCompleted ? "مراجعة" : "مشاهدة"}
                      </Link>
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function VideosPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3 animate-pulse motion-reduce:animate-none">
          <div className="h-12 rounded-[22px] border border-border bg-card" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-[22px] border border-border bg-card" />
          ))}
        </div>
      }
    >
      <VideosContent />
    </Suspense>
  );
}
