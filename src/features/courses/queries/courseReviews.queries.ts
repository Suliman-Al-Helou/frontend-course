import { queryOptions } from "@tanstack/react-query";
import { getCourseReviews } from "../api/courseReviewsApi";

export const courseReviewKeys = {
  all: (courseId: string) => ["course-reviews", courseId] as const,
};

export const courseReviewQueries = {
  list: (courseId: string) =>
    queryOptions({
      queryKey: courseReviewKeys.all(courseId),
      queryFn: () => getCourseReviews(courseId),
      staleTime: 60_000,
    }),
};
