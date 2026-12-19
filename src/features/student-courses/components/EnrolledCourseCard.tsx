"use client";

import Link from "next/link";
import Image from "next/image";
import { Clock, Users, Play, BookOpen, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { StudentEnrollment } from "../types";

const ENROLLMENT_STATUS_META: Record<
  "approved" | "pending" | "rejected",
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  approved: { label: "مسجل", variant: "success" },
  pending: { label: "قيد المراجعة", variant: "warning" },
  rejected: { label: "مرفوض", variant: "destructive" },
};

interface EnrolledCourseCardProps {
  enrollment: StudentEnrollment;
}

export function EnrolledCourseCard({ enrollment }: EnrolledCourseCardProps) {
  const { course } = enrollment;
  if (!course) return null;

  const durationHours = course.total_duration
    ? Math.max(1, Math.round(Number(course.total_duration) / 60))
    : null;

  const hoursLabel =
    durationHours === null
      ? null
      : durationHours === 1
        ? "ساعة واحدة"
        : durationHours === 2
          ? "ساعتان"
          : durationHours <= 10
            ? `${durationHours} ساعات`
            : `${durationHours} ساعة`;

  const studentsLabel =
    typeof course.students_count === "number"
      ? course.students_count === 1
        ? "طالب واحد"
        : course.students_count === 2
          ? "طالبان"
          : course.students_count <= 10
            ? `${course.students_count} طلاب`
            : `${course.students_count} طالباً`
      : null;

  const learnHref = course.next_lesson_id
    ? `/courses/${course.id}/lessons/${course.next_lesson_id}`
    : `/dashboard/videos?course=${course.id}`;

  const statusMeta =
    ENROLLMENT_STATUS_META[enrollment.status as keyof typeof ENROLLMENT_STATUS_META] ??
    ENROLLMENT_STATUS_META.approved;

  const isPending = enrollment.status === "pending";
  const isRejected = enrollment.status === "rejected";

  return (
    <Card interactive={!isPending} className="group overflow-hidden flex flex-col justify-between">
      <div>
        {/* Course Cover */}
        <div className="relative w-full h-44 bg-muted overflow-hidden">
          {course.cover_image ? (
            <Image
              src={course.cover_image}
              alt={course.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <BookOpen className="w-12 h-12 stroke-[1.5] opacity-40" aria-hidden="true" />
            </div>
          )}

          <div className="absolute top-3 start-3">
            <Badge variant={statusMeta.variant} className="bg-background/85 backdrop-blur-md">
              {statusMeta.label}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="font-semibold text-foreground text-base line-clamp-2 mb-3 leading-snug">
            {course.title}
          </h3>

          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
            {hoursLabel && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
                <span>{hoursLabel}</span>
              </span>
            )}
            {studentsLabel && (
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
                <span>{studentsLabel}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-5 pt-0 mt-auto">
        {isPending ? (
          <Button type="button" variant="secondary" disabled className="w-full">
            <Clock className="w-4 h-4 me-2" aria-hidden="true" />
            <span>بانتظار موافقة الإدارة</span>
          </Button>
        ) : isRejected ? (
          <Button asChild variant="outline" className="w-full">
            <Link href={`/courses/${course.id}`}>
              <RotateCcw className="w-4 h-4 me-2" aria-hidden="true" />
              <span>إعادة إرسال الطلب</span>
            </Link>
          </Button>
        ) : (
          <Button asChild className="w-full">
            <Link href={learnHref}>
              <Play className="w-4 h-4 fill-current me-2" aria-hidden="true" />
              <span>متابعة التعلم</span>
            </Link>
          </Button>
        )}
      </div>
    </Card>
  );
}
