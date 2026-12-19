"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, GraduationCap } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/states/EmptyState";
import { ErrorState } from "@/components/shared/states/ErrorState";
import { studentCourseQueries } from "../queries/studentCourses.queries";
import { EnrolledCourseCard } from "./EnrolledCourseCard";
import type { StudentEnrollment } from "../types";

type CourseTypeFilter = "all" | "free" | "paid";

const COURSE_TYPE_FILTERS: Array<{ value: CourseTypeFilter; label: string }> = [
  { value: "all", label: "الكل" },
  { value: "free", label: "مجاني" },
  { value: "paid", label: "مدفوع" },
];

const STATUS_ORDER: Record<"approved" | "pending" | "rejected", number> = {
  approved: 0,
  pending: 1,
  rejected: 2,
};

interface EnrolledCoursesGridProps {
  initialEnrollments?: StudentEnrollment[];
}

export function EnrolledCoursesGrid({ initialEnrollments }: EnrolledCoursesGridProps) {
  const [courseType, setCourseType] = useState<CourseTypeFilter>("all");

  const enrolledQueryOptions =
    courseType === "all"
      ? studentCourseQueries.enrolled()
      : (
          studentCourseQueries.enrolled as (
            type?: "free" | "paid",
          ) => ReturnType<typeof studentCourseQueries.enrolled>
        )(courseType);

  const {
    data: enrollments,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    ...enrolledQueryOptions,
    select: (list) =>
      list
        .filter((e) => e.status in STATUS_ORDER)
        .sort(
          (a, b) =>
            STATUS_ORDER[a.status as keyof typeof STATUS_ORDER] -
            STATUS_ORDER[b.status as keyof typeof STATUS_ORDER],
        ),
    initialData: courseType === "all" ? initialEnrollments : undefined,
  });

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="جارٍ تحميل الكورسات"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-card border border-border rounded-2xl overflow-hidden motion-safe:animate-pulse motion-reduce:animate-none h-80 flex flex-col justify-between p-5"
          >
            <div className="w-full h-44 bg-muted rounded-xl mb-4" />
            <div className="space-y-3">
              <div className="h-5 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-1/2" />
            </div>
            <div className="h-11 bg-muted rounded-xl mt-4" />
          </div>
        ))}
        <span className="sr-only">جارٍ تحميل الكورسات المسجل بها...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="max-w-xl mx-auto border-destructive/20">
        <ErrorState
          message="تعذر تحميل الكورسات، يرجى المحاولة مرة أخرى لاحقاً."
          onRetry={() => refetch()}
        />
      </Card>
    );
  }

  const filterBar = (
    <div
      role="group"
      aria-label="تصفية الكورسات حسب النوع"
      className="flex items-center gap-2 flex-wrap mb-6"
    >
      {COURSE_TYPE_FILTERS.map((option) => {
        const isSelected = courseType === option.value;
        return (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={isSelected ? "default" : "outline"}
            aria-pressed={isSelected}
            onClick={() => setCourseType(option.value)}
            className="min-h-[44px] px-4"
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );

  if (!enrollments || enrollments.length === 0) {
    return (
      <div>
        {filterBar}
        <Card className="max-w-xl mx-auto border-border">
          <EmptyState
            icon={GraduationCap}
            title="لم تسجل في أي كورس بعد"
            description="استكشف المسارات التعليمية المتاحة وابدأ رحلتك البرمجية الاحترافية اليوم."
          >
            <Button asChild className="px-6 min-h-[44px]">
              <Link href="/courses">
                <BookOpen className="w-4 h-4 me-2" aria-hidden="true" />
                <span>تصفح الكورسات المتاحة</span>
              </Link>
            </Button>
          </EmptyState>
        </Card>
      </div>
    );
  }

  return (
    <div>
      {filterBar}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {enrollments.map((enrollment) => (
          <EnrolledCourseCard key={enrollment.id} enrollment={enrollment} />
        ))}
      </div>
    </div>
  );
}
