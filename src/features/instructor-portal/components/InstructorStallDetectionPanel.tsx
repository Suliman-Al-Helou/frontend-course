"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { instructorPortalQueries } from "../queries/instructor-portal.queries";
import type { EngagementStatus } from "../types";

const STATUS_LABELS: Record<EngagementStatus, { label: string; badgeClass: string }> = {
  completed: {
    label: "مكتمل",
    badgeClass: "bg-success/10 text-success border-success/20",
  },
  active: {
    label: "نشط",
    badgeClass: "bg-primary/10 text-primary border-primary/20",
  },
  not_started: {
    label: "لم يبدأ",
    badgeClass: "bg-muted text-muted-foreground border-border",
  },
  at_risk: {
    label: "شبه خامل",
    badgeClass: "bg-warning/10 text-warning border-warning/20",
  },
  stalled: {
    label: "خامل / متوقف",
    badgeClass: "bg-destructive/10 text-destructive border-destructive/20",
  },
};

export function formatDropOffTimestamp(seconds: number | null): string {
  if (seconds === null || seconds <= 0) return "—";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function InstructorStallDetectionPanel({ courseId }: { courseId: number | string }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery(
    instructorPortalQueries.stallDetection(courseId, page),
  );

  if (isLoading) {
    return (
      <div className="space-y-6 motion-safe:animate-pulse" aria-busy="true">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-muted border border-border" />
          ))}
        </div>
        <div className="h-48 rounded-2xl bg-muted border border-border" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-destructive"
      >
        <span>تعذر تحميل بيانات اكتشاف التوقف حالياً.</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          className="min-h-[44px] gap-2 shrink-0 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>إعادة المحاولة</span>
        </Button>
      </div>
    );
  }

  const summaryEntries = Object.entries(STATUS_LABELS) as [
    EngagementStatus,
    { label: string; badgeClass: string },
  ][];

  return (
    <div className="space-y-6" dir="rtl">
      {/* 1. Summary Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {summaryEntries.map(([key, meta]) => (
          <div key={key} className={`rounded-2xl border p-4 ${meta.badgeClass}`}>
            <div className="text-xs font-medium opacity-90">{meta.label}</div>
            <div className="mt-1.5 text-2xl font-bold tabular-nums">{data.summary[key] ?? 0}</div>
          </div>
        ))}
      </div>

      {/* 2. Student-level Drop-offs */}
      <div className="rounded-2xl border border-border bg-card text-card-foreground overflow-hidden">
        <div className="border-b border-border px-5 py-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-card-foreground">
            الطلاب المتوقفون وشبه الخاملين
          </h3>
          <span className="text-xs text-muted-foreground tabular-nums">
            الإجمالي: {data.students.meta.total}
          </span>
        </div>

        {data.students.data.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            لا يوجد طلاب متوقفون أو شبه خاملين حالياً.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {data.students.data.map((student) => {
              const badge = STATUS_LABELS[student.engagement_status];
              return (
                <div
                  key={student.student_id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-card-foreground truncate">
                      {student.student_name ?? `طالب #${student.student_id}`}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 truncate">
                      نقطة التوقف: {student.drop_off_lesson_title ?? "—"}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-muted-foreground tabular-nums">
                      منذ {student.days_inactive} يوم
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.badgeClass}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {data.students.meta.last_page > 1 && (
          <div className="border-t border-border px-5 py-3 flex items-center justify-between text-xs">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[44px] px-4 rounded-xl border border-border bg-background text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40"
            >
              السابق
            </button>
            <span className="text-muted-foreground tabular-nums">
              صفحة {page} من {data.students.meta.last_page}
            </span>
            <button
              type="button"
              disabled={page >= data.students.meta.last_page}
              onClick={() => setPage((p) => p + 1)}
              className="min-h-[44px] px-4 rounded-xl border border-border bg-background text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40"
            >
              التالي
            </button>
          </div>
        )}
      </div>

      {/* 3. Lesson-level & Video Timestamp Drop-offs */}
      <div className="rounded-2xl border border-border bg-card text-card-foreground overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-base font-semibold text-card-foreground">
            نقاط التوقف حسب الدرس والفيديو
          </h3>
        </div>
        <div className="divide-y divide-border">
          {data.lessons.map((lesson) => (
            <div
              key={lesson.lesson_id}
              className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
            >
              <span className="font-medium text-card-foreground truncate">{lesson.title}</span>
              <div className="flex items-center gap-4 text-xs text-muted-foreground shrink-0 tabular-nums">
                <span>توقف عنده: {lesson.drop_off_count}</span>
                {lesson.has_video && (
                  <span>
                    متوسط دقيقة التوقف:{" "}
                    <span dir="ltr" className="inline-block">
                      {formatDropOffTimestamp(lesson.avg_drop_off_seconds)}
                    </span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
