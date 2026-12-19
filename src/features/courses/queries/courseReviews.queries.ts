import { infiniteQueryOptions } from "@tanstack/react-query";
import { COURSE_REVIEWS_PAGE_SIZE, getCourseReviews } from "../api/courseReviewsApi";

export const courseReviewKeys = {
  all: (courseId: string) => ["course-reviews", courseId] as const,
  infinite: (courseId: string, perPage = COURSE_REVIEWS_PAGE_SIZE) =>
    ["course-reviews", courseId, "infinite", perPage] as const,
};

export const courseReviewQueries = {
  infinite: (courseId: string, perPage = COURSE_REVIEWS_PAGE_SIZE) =>
    infiniteQueryOptions({
      queryKey: courseReviewKeys.infinite(courseId, perPage),
      queryFn: ({ pageParam }) => getCourseReviews(courseId, { page: pageParam, perPage }),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.meta.current_page < lastPage.meta.last_page
          ? lastPage.meta.current_page + 1
          : undefined,
      staleTime: 60_000,
    }),
};
