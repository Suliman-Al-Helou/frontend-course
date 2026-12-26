"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronLeft, ChevronRight, Layers } from "lucide-react";
import { courseQueries } from "@/features/courses";
import { Button } from "@/components/ui/button";

export default function AllCoursesSliderCard() {
  const { data: courses = [], isLoading, isError, refetch } = useQuery(courseQueries.list());
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = courses.length;
  const safeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 4200);
    return () => window.clearInterval(id);
  }, [count, paused]);

  const goNext = () => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  };

  const goPrev = () => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  };

  return (
    <section className="flex h-full flex-col space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">جميع الكورسات</h2>
        <Link
          href="/courses"
          className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-medium text-primary-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          تصفّح الكل
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {isLoading ? (
        <div
          className="min-h-[280px] flex-1 animate-pulse rounded-[24px] border border-border bg-muted motion-reduce:animate-none"
          role="status"
          aria-label="جارٍ تحميل الكورسات"
        />
      ) : isError ? (
        <div
          role="alert"
          className="flex min-h-[280px] flex-1 flex-col items-center justify-center gap-3 rounded-[24px] border border-destructive/30 bg-destructive/5 p-6 text-center text-destructive"
        >
          <p className="text-sm font-medium">تعذر تحميل الكورسات. يرجى المحاولة مرة أخرى.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : count === 0 ? (
        <div className="flex min-h-[280px] flex-1 flex-col items-center justify-center rounded-[24px] border border-border bg-card p-6 text-center">
          <Layers className="mb-2 h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">لا توجد كورسات متاحة حالياً.</p>
        </div>
      ) : (
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="group relative min-h-[280px] flex-1 overflow-hidden rounded-[24px] border border-border bg-card shadow-none"
        >
          {/* Cross-fading course slides — ONLY the background image blurs on hover */}
          {courses.map((course, i) => {
            const active = i === safeIndex;
            return (
              <div
                key={course.id}
                aria-hidden={!active}
                inert={!active}
                className={`absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                  active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
                }`}
              >
                {/* Background image layer (blurs cleanly on hover ONLY) */}
                <div className="absolute inset-0 transition-all duration-500 ease-out group-hover:scale-[1.05] group-hover:blur-[4px] motion-reduce:transition-none motion-reduce:transform-none motion-reduce:blur-none">
                  {course.cover_image ? (
                    <Image
                      src={course.cover_image}
                      alt={course.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-primary/40 to-sky-900/70">
                      <span className="text-5xl font-bold text-white/25">
                        {course.title.slice(0, 1)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Scrim so title & button stay readable above any cover image */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20"
                  aria-hidden="true"
                />

                {/* Sharp foreground overlay (NOT blurred on hover) */}
                <div className="relative z-10 flex h-full flex-col justify-between p-5 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-md tabular-nums">
                      {i + 1} / {count}
                    </span>
                    {count > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          tabIndex={active ? undefined : -1}
                          onClick={goPrev}
                          aria-label="الكورس السابق"
                          className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          tabIndex={active ? undefined : -1}
                          onClick={goNext}
                          aria-label="الكورس التالي"
                          className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="line-clamp-2 text-lg font-bold leading-snug text-white drop-shadow-sm sm:text-xl">
                      {course.title}
                    </h3>
                    <div className="mt-3.5 flex items-center justify-between gap-3">
                      <Link
                        href={`/courses/${course.id}`}
                        tabIndex={active ? undefined : -1}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-lg transition-all hover:brightness-110 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        عرض الكورس
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>

                      {count > 1 && (
                        <div className="flex items-center gap-1" aria-hidden="true">
                          {courses.slice(0, 6).map((dot, dotIdx) => {
                            const dotActive = dotIdx === safeIndex % Math.min(count, 6);
                            return (
                              <span
                                key={dot.id}
                                className={`relative h-1 overflow-hidden rounded-full bg-white/35 transition-all duration-300 motion-reduce:transition-none ${
                                  dotActive ? "w-5" : "w-1.5"
                                }`}
                              >
                                {dotActive && (
                                  <span
                                    key={`slide-dot-${safeIndex}`}
                                    className="g-step-fill absolute inset-0 rounded-full bg-white"
                                    style={{
                                      animationDuration: "4200ms",
                                      animationPlayState: paused ? "paused" : "running",
                                    }}
                                  />
                                )}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
