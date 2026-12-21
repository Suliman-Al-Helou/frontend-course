"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Check, Clock, Lock, Users, Zap } from "lucide-react";
import CourseLevelBadge from "./CourseLevelBadge";
import StarRating from "./StarRating";
import type { Course } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface CourseCardProps {
  course: Course;
  href: string; // يحسبه الأب
  learnHref?: string; // متابعة التعلم (للمسجّل فقط)
  ctaLabel: string; // يحسبه الأب
  isEnrolled?: boolean;
  index?: number;
}

export default function CourseCard({
  course,
  href,
  ctaLabel,
  learnHref,
  isEnrolled = false,
  index = 0,
}: CourseCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const hours = Math.round((course.total_duration || 0) / 60);

  const hoursLabel =
    hours === 1
      ? "ساعة واحدة"
      : hours === 2
        ? "ساعتان"
        : hours <= 10
          ? `${hours} ساعات`
          : `${hours} ساعة`;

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

  const rawInstructor = course.instructor as unknown;
  const instructorName =
    typeof rawInstructor === "string"
      ? rawInstructor
      : typeof rawInstructor === "object" && rawInstructor !== null && "name" in rawInstructor
        ? String((rawInstructor as { name: unknown }).name)
        : "مدرب معتمد";

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        delay: shouldReduceMotion ? 0 : Math.min(index * 0.05, 0.3),
      }}
      className="group flex flex-col gap-3 rounded-[22px] border border-border/80 bg-card p-3 transition-all duration-300 hover:border-primary/35 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.16)] motion-reduce:transition-none"
    >
      {/* Cover: إطار وسائط داخلي بحواف مدوّرة وشارات زجاجية */}
      <div className="relative h-48 overflow-hidden rounded-[14px] bg-muted">
        <Link
          href={href}
          className="block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          {course.cover_image ? (
            <Image
              src={course.cover_image}
              alt={course.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:transform-none"
            />
          ) : (
            <BookOpen
              className="absolute inset-0 m-auto size-10 text-muted-foreground/40"
              aria-hidden="true"
            />
          )}
        </Link>

        {/* Frosted level & status pills */}
        {(course.level || course.hot) && (
          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
            {course.level ? (
              <CourseLevelBadge
                level={course.level}
                className="w-fit rounded-full border border-border/60 bg-background/85 px-2.5 py-0.5 shadow-xs backdrop-blur-md"
              />
            ) : (
              <span />
            )}
            {course.hot && (
              <Badge
                variant="outline"
                shape="full"
                size="sm"
                className="border-border/60 bg-background/85 text-foreground shadow-xs backdrop-blur-md"
              >
                <Zap className="size-3 text-primary" aria-hidden="true" />
                الأكثر طلباً
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 px-1 pb-1">
        <Link
          href={href}
          className="rounded-xs transition-colors group-hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          <h3 className="line-clamp-2 min-h-[44px] text-[15px] font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary motion-reduce:transition-none">
            {course.title}
          </h3>
        </Link>

        {/* Instructor */}
        <div className="flex items-center gap-2">
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
            أ
          </span>
          <span className="truncate text-sm text-muted-foreground">{instructorName}</span>
        </div>

        {/* Meta: التقييم + الطلاب + المدة */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <StarRating rating={course.rating ?? 0} />
          <span className="flex items-center gap-3">
            {studentsLabel && (
              <span className="flex items-center gap-1">
                <Users className="size-3.5" aria-hidden="true" />
                <span>{studentsLabel}</span>
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              <span>{hoursLabel}</span>
            </span>
          </span>
        </div>

        {/* Price & CTA action row */}
        <div className="mt-auto flex flex-col gap-3 border-t border-border/70 pt-3">
          <div className="flex items-center justify-between gap-2">
            {course.is_public ? (
              <span className="text-sm font-semibold text-primary">مجاني</span>
            ) : (
              <span />
            )}
            {isEnrolled ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                <Check className="size-3.5" aria-hidden="true" />
                مسجّل
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Lock className="size-3.5" aria-hidden="true" />
                يحتاج تسجيل
              </span>
            )}
          </div>

          {isEnrolled ? (
            <div className="flex w-full gap-2">
              <Button
                className="flex-1 rounded-[12px]"
                href={learnHref ?? href}
                variant="outlinePrimary"
              >
                {ctaLabel}
              </Button>
              <Button className="rounded-[12px]" href={href} variant="default">
                عرض الكورس
              </Button>
            </div>
          ) : (
            <Button href={href} className="w-full rounded-[12px]">
              {ctaLabel}
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
