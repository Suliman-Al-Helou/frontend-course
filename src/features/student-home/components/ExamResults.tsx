"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Clock } from "lucide-react";
import { QueryState } from "@/components/shared/QueryState";
import { EmptyState } from "@/components/shared/states/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { courseQueries } from "@/features/courses";
import { LABELS } from "../constants/labels";
import { useExamResults } from "../queries/useExamResults";
import type { ExamResult } from "../types";

interface CourseLookup {
  id: number;
  cover_image?: string | null;
}

function ExamRow({ exam, courseInfo }: { exam: ExamResult; courseInfo?: CourseLookup }) {
  const courseId = exam.course_id || courseInfo?.id;
  const reviewHref =
    courseId && exam.lesson_id
      ? `/courses/${courseId}/lessons/${exam.lesson_id}`
      : "/dashboard/tasks";
  const lessonNumber = exam.lesson_number;

  return (
    <li className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex min-w-0 items-center gap-3.5">
        {/* Course cover thumbnail replacing checkmark icon */}
        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-gradient-to-br from-slate-800 via-primary/40 to-sky-900/60">
          {courseInfo?.cover_image ? (
            <Image
              src={courseInfo.cover_image}
              alt={exam.course}
              fill
              sizes="64px"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-white/80">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </div>

        {/* Lesson name + number + date (NO course name text) */}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="shrink-0 rounded-md bg-primary/15 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-primary-text">
              درس {lessonNumber}
            </span>
            <p dir="auto" className="truncate text-sm font-semibold text-foreground">
              {exam.lesson}
            </p>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5 shrink-0" aria-hidden />
            <span dir="ltr" className="bidi-ltr font-mono tabular-nums">
              {exam.date}
            </span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:ms-3">
        <Badge
          variant={exam.passed ? "success" : "destructive"}
          className="w-fit shrink-0 rounded-full px-2.5 py-1 font-mono text-xs tabular-nums"
        >
          {exam.score}%
        </Badge>
        <Link
          href={reviewHref}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-[10px] border border-border bg-background px-3 text-[11.5px] font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {exam.passed ? "عرض الأسئلة" : "مراجعة وإعادة"}
          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

function ExamResultsSkeleton() {
  return (
    <div className="divide-y divide-border">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-20 animate-pulse motion-reduce:animate-none bg-muted" />
      ))}
    </div>
  );
}

export default function ExamResults() {
  const query = useExamResults();
  const { data: courses = [] } = useQuery(courseQueries.list());

  const courseByTitle = useMemo(() => {
    const map = new Map<string, CourseLookup>();
    for (const c of courses) {
      map.set(c.title.trim().toLowerCase(), { id: c.id, cover_image: c.cover_image });
    }
    return map;
  }, [courses]);

  return (
    <section className="flex h-full flex-col space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">{LABELS.exams.title}</h2>
      <Card className="flex flex-1 flex-col overflow-hidden rounded-[24px] border border-border bg-card shadow-none">
        <QueryState
          query={query}
          skeleton={<ExamResultsSkeleton />}
          isEmpty={(d) => d.results.length === 0}
          empty={
            <EmptyState
              title={LABELS.exams.emptyTitle}
              description={LABELS.exams.emptyDescription}
            />
          }
        >
          {({ results, passRate }) => (
            <>
              <ul className="flex-1 divide-y divide-border">
                {results.map((exam, i) => {
                  const matched = courseByTitle.get(exam.course.trim().toLowerCase());
                  return <ExamRow key={exam.attempt_id} exam={exam} courseInfo={matched} />;
                })}
              </ul>
              <div className="flex items-center justify-between border-t border-border bg-muted/40 px-5 py-4">
                <span className="text-xs text-muted-foreground">{LABELS.exams.passRate}</span>
                <span className="rounded-full bg-primary/15 px-3 py-1 font-mono text-sm font-semibold tabular-nums text-primary-text">
                  {passRate}%
                </span>
              </div>
            </>
          )}
        </QueryState>
      </Card>
    </section>
  );
}
