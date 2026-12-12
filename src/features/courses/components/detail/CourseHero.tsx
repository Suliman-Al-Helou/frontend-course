"use client";

import Link from "next/link";
import { Clock, Users, Star, BookOpen, ArrowRight } from "lucide-react";
import type { CourseDetail } from "../../index";
import { EnrollCard } from "./EnrollCard";
import CourseLevelBadge from "../CourseLevelBadge";

export interface CourseHeroProps {
  course: CourseDetail;
  isEnrolled?: boolean;
  enrollmentStatus?: "pending" | "approved" | "rejected" | "suspended" | null;
  onEnrollSuccess?: () => void;
}

export function CourseHero({
  course,
  isEnrolled,
  enrollmentStatus,
  onEnrollSuccess,
}: CourseHeroProps) {
  const durationHours = Math.round(Number(course.total_duration || 0) / 60);

  const studentsLabel =
    course.students === 1
      ? "طالب واحد"
      : course.students === 2
        ? "طالبان"
        : course.students <= 10
          ? `${course.students} طلاب`
          : `${course.students} طالباً`;

  const hoursLabel =
    durationHours === 1
      ? "ساعة واحدة"
      : durationHours === 2
        ? "ساعتان"
        : durationHours <= 10
          ? `${durationHours} ساعات`
          : `${durationHours} ساعة`;

  const lessonsLabel =
    course.lessons === 1
      ? "درس واحد"
      : course.lessons === 2
        ? "درسان"
        : course.lessons <= 10
          ? `${course.lessons} دروس`
          : `${course.lessons} درساً`;

  return (
    <header className="bg-gradient-to-br from-blue-deep to-blue-mid pt-24 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-primary-foreground/70 hover:text-primary-foreground text-sm mb-6 transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none rounded-lg p-1 -m-1"
        >
          <ArrowRight className="w-4 h-4 rtl:rotate-0" aria-hidden="true" />
          <span>الكورسات</span>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Main Info */}
          <div className="lg:col-span-2">
            <CourseLevelBadge level={course.level} className="mb-4" />

            <h1 className="text-2xl sm:text-3xl font-bold text-primary-foreground mb-4 leading-tight">
              {course.title}
            </h1>
            <p className="text-primary-foreground/80 leading-relaxed mb-6">{course.description}</p>

            <div className="flex flex-wrap items-center gap-4 text-sm text-primary-foreground/70">
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-warning text-warning" aria-hidden="true" />
                {course.rating} ({course.reviews} تقييم)
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4" aria-hidden="true" />
                {studentsLabel}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" aria-hidden="true" />
                {hoursLabel}
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                {lessonsLabel}
              </span>
            </div>

            <p className="text-primary-foreground/60 text-sm mt-3">
              المدرب:{" "}
              <span className="text-primary-foreground font-medium">{course.instructor}</span>
            </p>
          </div>

          {/* Decomposed CTA Card */}
          <EnrollCard
            course={course}
            isEnrolled={isEnrolled}
            enrollmentStatus={enrollmentStatus}
            onEnrollSuccess={onEnrollSuccess}
          />
        </div>
      </div>
    </header>
  );
}
