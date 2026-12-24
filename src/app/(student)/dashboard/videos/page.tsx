"use client";

import { useMemo, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  Video,
} from "lucide-react";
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
  const [sectionToggles, setSectionToggles] = useState<Record<string, Record<number, boolean>>>({});

  const {
    data: course,
    isLoading: loadingCourse,
    isError: isCourseError,
    refetch: refetchCourse,
  } = useQuery({
    ...courseQueries.detail(String(selectedId)),
    enabled: Boolean(selectedId),
  });

  const {
    data: summary,
    isLoading: loadingSummary,
    isError: isSummaryError,
    refetch: refetchSummary,
  } = useQuery({
    ...studentCourseQueries.courseSummary(String(selectedId)),
    enabled: Boolean(selectedId),
  });

  const loadingLessons = Boolean(selectedId) && (loadingCourse || loadingSummary);
  const hasError = Boolean(selectedId) && (isCourseError || isSummaryError);

  const handleRetry = () => {
    if (isCourseError) void refetchCourse();
    if (isSummaryError) void refetchSummary();
  };

  const sections = useMemo(() => {
    if (!course?.sections) return [];
    const completedSet = new Set(summary?.completed_lesson_ids ?? []);
    let runningIndex = 0;

    return course.sections
      .map((section) => {
        const rawLessons = section.lessons ?? [];
        const sectionLessons = rawLessons.map((lesson) => {
          runningIndex += 1;
          return {
            ...lesson,
            displayIndex: runningIndex,
            isCompleted: completedSet.has(lesson.id),
          };
        });
        const totalCount = sectionLessons.length;
        const completedCount = sectionLessons.filter((l) => l.isCompleted).length;
        const progressPercent =
          totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

        return {
          id: section.id,
          title: section.title,
          lessons: sectionLessons,
          completedCount,
          totalCount,
          progressPercent,
        };
      })
      .filter((section) => section.totalCount > 0);
  }, [course, summary]);

  const totalLessons = useMemo(
    () => sections.reduce((sum, section) => sum + section.totalCount, 0),
    [sections],
  );

  const defaultOpenSectionId = useMemo(() => {
    if (sections.length === 0) return null;
    const firstIncomplete = sections.find((section) => section.completedCount < section.totalCount);
    return (firstIncomplete ?? sections[0]).id;
  }, [sections]);

  const courseKey = String(selectedId ?? "");
  const courseToggles = sectionToggles[courseKey] ?? {};

  const isSectionOpen = (sectionId: number) =>
    courseToggles[sectionId] ?? sectionId === defaultOpenSectionId;

  const toggleSection = (sectionId: number) => {
    setSectionToggles((prev) => {
      const current = prev[courseKey] ?? {};
      const nextOpen = !(current[sectionId] ?? sectionId === defaultOpenSectionId);
      return {
        ...prev,
        [courseKey]: {
          ...current,
          [sectionId]: nextOpen,
        },
      };
    });
  };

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
          className="inline-flex min-h-[44px] w-fit shrink-0 items-center gap-2 rounded-[10px] border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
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
      ) : hasError ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 rounded-[24px] border border-destructive/30 bg-destructive/5 p-6 text-center text-destructive"
        >
          <p className="text-sm font-medium">تعذر تحميل دروس الكورس. يرجى المحاولة مرة أخرى.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
            className="min-h-[44px] border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : totalLessons === 0 ? (
        <Card className="rounded-[24px] border-border shadow-none">
          <EmptyState
            icon={Video}
            title="لا توجد دروس متاحة حالياً"
            description="لم يتم العثور على أي دروس منشورة لهذا الكورس حتى الآن."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {sections.map((section) => {
            const expanded = isSectionOpen(section.id);
            const panelId = `section-panel-${section.id}`;
            const headerId = `section-header-${section.id}`;

            return (
              <section
                key={section.id}
                className="overflow-hidden rounded-[24px] border border-border bg-card shadow-none"
              >
                <button
                  id={headerId}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={expanded ? panelId : undefined}
                  onClick={() => toggleSection(section.id)}
                  className="flex min-h-[44px] w-full flex-col gap-2.5 px-5 py-4 text-start transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-3 sm:justify-start">
                    <h2 className="truncate text-sm font-semibold text-foreground sm:text-[15px]">
                      {section.title}
                    </h2>
                    <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                      {section.completedCount}/{section.totalCount}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div
                      role="progressbar"
                      aria-valuenow={section.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`نسبة إنجاز قسم ${section.title}`}
                      className="h-1.5 w-24 overflow-hidden rounded-full bg-muted sm:w-28"
                    >
                      <div
                        className="h-1.5 rounded-full bg-primary transition-all duration-300 motion-reduce:transition-none"
                        style={{ width: `${section.progressPercent}%` }}
                      />
                    </div>
                    {expanded ? (
                      <ChevronUp
                        className="h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>

                {expanded && (
                  <div id={panelId} role="region" aria-labelledby={headerId}>
                    <ul className="divide-y divide-border border-t border-border">
                      {section.lessons.map((lesson) => {
                        const isCompleted = lesson.isCompleted;
                        const cover = course?.cover_image;

                        return (
                          <li
                            key={lesson.id}
                            className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-muted/40 motion-reduce:transition-none sm:flex-row sm:items-center sm:justify-between sm:px-6"
                          >
                            <div className="flex min-w-0 items-center gap-3.5">
                              {/* Course cover thumbnail with completed badge */}
                              <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-gradient-to-br from-slate-800 via-primary/40 to-sky-900/60">
                                {cover ? (
                                  <Image
                                    src={cover}
                                    alt={course?.title || lesson.title}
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
                                    className="absolute bottom-1 end-1 flex h-4 w-4 items-center justify-center rounded-full bg-success text-white shadow-sm"
                                    role="img"
                                    aria-label="درس مكتمل"
                                  >
                                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  </span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="shrink-0 rounded-md bg-primary/15 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-primary-text">
                                    درس {lesson.displayIndex}
                                  </span>
                                  <p
                                    dir="auto"
                                    className="truncate text-sm font-semibold text-foreground sm:text-[15px]"
                                  >
                                    {lesson.title}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                              <Button
                                asChild
                                size="sm"
                                variant={isCompleted ? "outline" : "default"}
                                className="min-h-[44px] rounded-[10px] px-4 text-xs font-semibold shadow-none"
                              >
                                <Link href={`/courses/${course?.id}/lessons/${lesson.id}`}>
                                  {!isCompleted && (
                                    <Play
                                      className="me-1 h-3.5 w-3.5 fill-current"
                                      aria-hidden="true"
                                    />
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
              </section>
            );
          })}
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
