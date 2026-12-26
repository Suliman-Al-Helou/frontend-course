"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowUpLeft, ChevronLeft, Play } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { studentCourseQueries } from "@/features/student-courses";
import { Button } from "@/components/ui/button";
import { useStudentHomeStats } from "../queries/useStudentHomeStats";
import type { StudentHomeResponse } from "../types";

const MAX_SLIDES = 3;
const SWIPE_THRESHOLD_PX = 40;
const enrollmentCount = (data: StudentHomeResponse) => data.stats.enrolled_courses;

function formatPlaybackTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

function formatTimePair(
  lastPosition?: number | null,
  durationSeconds?: number | null,
): string | null {
  if (
    typeof lastPosition !== "number" ||
    !Number.isFinite(lastPosition) ||
    lastPosition < 0 ||
    typeof durationSeconds !== "number" ||
    !Number.isFinite(durationSeconds) ||
    durationSeconds <= 0
  ) {
    return null;
  }
  const clamped = Math.min(lastPosition, durationSeconds);
  return `${formatPlaybackTime(clamped)} / ${formatPlaybackTime(durationSeconds)}`;
}

export default function ContinueLearningCard() {
  const enrollment = useStudentHomeStats(enrollmentCount);
  const lessons = useQuery({
    ...studentCourseQueries.inProgressLessons(),
    enabled: (enrollment.data ?? 0) > 0,
  });
  const [slideIndex, setSlideIndex] = useState(0);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const dragStartX = useRef<number | null>(null);

  const slides = useMemo(() => {
    const items = lessons.data ?? [];
    const seenCourses = new Set<number>();
    const seenLessons = new Set<number>();
    const unique = [];
    for (const item of items) {
      if (seenCourses.has(item.course.id) || seenLessons.has(item.id)) continue;
      seenCourses.add(item.course.id);
      seenLessons.add(item.id);
      unique.push(item);
      if (unique.length >= MAX_SLIDES) break;
    }
    return unique;
  }, [lessons.data]);

  if (enrollment.data === 0) return null;

  const active = enrollment.isSuccess ? lessons : enrollment;
  const activeSlides = !active.isPending && !active.isError ? slides : [];
  const safeIndex = activeSlides.length > 0 ? slideIndex % activeSlides.length : 0;
  const displayedLesson = activeSlides[safeIndex];
  const coverImage = displayedLesson?.course.cover_image;
  const hasCover = Boolean(coverImage && !failedCovers[coverImage]);
  const hasMultiple = activeSlides.length > 1;

  const goNext = () => {
    if (!hasMultiple) return;
    setSlideIndex((prev) => (prev + 1) % activeSlides.length);
  };

  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    if (!hasMultiple) return;
    if ((e.target as HTMLElement | null)?.closest("a, button")) return;
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: PointerEvent<HTMLElement>) => {
    if (dragStartX.current === null) return;
    const deltaX = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX) {
      goNext();
    }
  };

  const handlePointerCancel = () => {
    dragStartX.current = null;
  };

  return (
    <section
      aria-labelledby="continue-learning-heading"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={`relative flex min-h-56 touch-pan-y select-none flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-none ${
        hasMultiple ? "cursor-grab active:cursor-grabbing" : ""
      }`}
    >
      {hasCover && coverImage ? (
        <>
          <img
            src={coverImage}
            alt=""
            aria-hidden="true"
            draggable={false}
            onError={() => setFailedCovers((prev) => ({ ...prev, [coverImage]: true }))}
            className="pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-300 motion-reduce:transition-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/75"
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/15 via-card to-card"
        />
      )}

      <div
        className={`relative z-10 flex items-center justify-between gap-2 px-5 py-4 sm:px-6 ${
          hasCover ? "border-b border-white/15" : "border-b border-border"
        }`}
      >
        <h2
          id="continue-learning-heading"
          className={`text-lg font-semibold tracking-tight ${
            hasCover ? "text-white" : "text-foreground"
          }`}
        >
          تابع التعلم
        </h2>
        <div className="flex items-center gap-2">
          {hasMultiple && (
            <button
              type="button"
              onClick={goNext}
              aria-label="الدرس التالي"
              className={`inline-flex size-11 items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                hasCover
                  ? "border-white/20 bg-black/45 text-white backdrop-blur-sm hover:bg-white/20"
                  : "border-border bg-muted/60 text-foreground hover:bg-background"
              }`}
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
          )}
          <Link
            href={
              displayedLesson
                ? `/dashboard/videos?course=${displayedLesson.course.id}`
                : "/dashboard/videos"
            }
            className={`inline-flex min-h-11 items-center gap-1 text-sm font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              hasCover ? "text-white" : "text-primary-text"
            }`}
          >
            جميع الدروس <ArrowUpLeft className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
      {active.isPending ? (
        <div
          className="relative z-10 animate-pulse p-6 motion-reduce:animate-none"
          role="status"
          aria-label="جارٍ تحميل الدروس"
        >
          <div className="mb-3 h-5 w-1/2 rounded bg-muted" />
          <div className="h-2 w-full rounded bg-muted" />
          <div className="mt-4 h-11 w-36 rounded-xl bg-muted" />
        </div>
      ) : active.isError ? (
        <div className="relative z-10 space-y-3 p-6">
          <p role="alert" className="text-sm text-muted-foreground">
            تعذّر تحميل بيانات المتابعة.
          </p>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={active.isFetching}
            onClick={() => void active.refetch()}
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : displayedLesson ? (
        <div className="relative z-10 flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div className="min-w-0 flex-1">
            <p
              className={`mb-1 truncate text-xs font-medium ${
                hasCover ? "text-white/85" : "text-muted-foreground"
              }`}
            >
              {displayedLesson.course.title}
            </p>
            <h3
              className={`truncate text-base font-semibold ${
                hasCover ? "text-white" : "text-foreground"
              }`}
            >
              {displayedLesson.title}
            </h3>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <progress
                value={displayedLesson.watched_percent}
                max={100}
                aria-label={`تقدم درس ${displayedLesson.title}`}
                className="h-2 w-full max-w-sm overflow-hidden rounded-full accent-primary"
              />
              <span
                className={`font-mono text-xs tabular-nums ${
                  hasCover ? "text-white/90" : "text-muted-foreground"
                }`}
              >
                {displayedLesson.watched_percent}%
              </span>
              {(() => {
                const timePair = formatTimePair(
                  displayedLesson.last_position,
                  displayedLesson.duration_seconds,
                );
                if (!timePair) return null;
                return (
                  <span
                    dir="ltr"
                    className={`font-mono text-xs tabular-nums ${
                      hasCover ? "text-white/85" : "text-muted-foreground"
                    }`}
                  >
                    {timePair}
                  </span>
                );
              })()}
            </div>
          </div>
          <Link
            href={`/courses/${displayedLesson.course.id}/lessons/${displayedLesson.id}`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Play className="size-4" aria-hidden /> استئناف الدرس
          </Link>
        </div>
      ) : (
        <p className="relative z-10 p-6 text-sm text-muted-foreground">
          لا توجد دروس قيد المتابعة حالياً.
        </p>
      )}
    </section>
  );
}
