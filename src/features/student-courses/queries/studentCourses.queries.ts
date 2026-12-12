import { queryOptions } from "@tanstack/react-query";
import {
  getMyCourses,
  getLesson,
  getLessonProgress,
  getLessonTask,
  getInProgressLessons,
  getCourseProgressSummary,
} from "../api";
import type { InProgressLesson, LessonDetail } from "../types";

export const studentCourseQueries = {
  all: () => ["student-courses"] as const,

  // تفاصيل درس محدد مع رابط/معرّف الفيديو المحمي (مخزن مؤقتاً حتى يتغير updatedAt)
  lesson: (lessonId: number | string, updatedAt?: string) =>
    queryOptions({
      queryKey: [
        ...studentCourseQueries.all(),
        "lesson",
        String(lessonId),
        updatedAt ?? "v0",
      ] as const,
      queryFn: (): Promise<LessonDetail> => getLesson(lessonId),
      staleTime: Infinity,
    }),

  // قائمة الكورسات المسجل بها الطالب
  enrolled: (type?: "free" | "paid") =>
    queryOptions({
      queryKey: type
        ? ([...studentCourseQueries.all(), "enrolled", type] as const)
        : ([...studentCourseQueries.all(), "enrolled"] as const),
      queryFn: () => getMyCourses(type),
      staleTime: 1000 * 60 * 5, // 5 minutes fresh in cache
    }),

  // تقدم درس محدد
  lessonProgress: (lessonId: number | string) =>
    queryOptions({
      queryKey: [...studentCourseQueries.all(), "progress", String(lessonId)] as const,
      queryFn: () => getLessonProgress(lessonId),
      staleTime: 1000 * 60 * 2, // 2 minutes
    }),

  // ملخص تقدم الكورس والدروس المكتملة
  courseSummary: (courseId: number | string) =>
    queryOptions({
      queryKey: [...studentCourseQueries.all(), "summary", String(courseId)] as const,
      queryFn: () => getCourseProgressSummary(courseId),
      staleTime: 1000 * 60 * 2, // 2 minutes
    }),

  // مهمة درس محدد
  lessonTask: (lessonId: number | string) =>
    queryOptions({
      queryKey: [...studentCourseQueries.all(), "task", String(lessonId)] as const,
      queryFn: () => getLessonTask(lessonId),
      staleTime: 1000 * 60 * 10, // 10 minutes
    }),

  // معرفات الدروس المكتملة في الكورس عبر مسار التلخيص المجمّع
  completedLessons: (courseId: number | string, _lessonIds?: number[]) =>
    queryOptions({
      queryKey: [...studentCourseQueries.all(), "completed-lessons", String(courseId)] as const,
      queryFn: async (): Promise<number[]> => {
        const summary = await getCourseProgressSummary(courseId);
        return summary.completed_lesson_ids ?? [];
      },
      staleTime: 1000 * 60 * 5, // 5 minutes cache
    }),

  // الدروس الجاري تعلمها بطلب مفرد ومجمّع من الباك إند
  inProgressLessons: () =>
    queryOptions({
      queryKey: [...studentCourseQueries.all(), "in-progress-lessons"] as const,
      queryFn: (): Promise<InProgressLesson[]> => getInProgressLessons(),
      staleTime: 1000 * 60 * 2, // 2 minutes
    }),
};
