import api from "@/lib/api";

export const COURSE_REVIEWS_PAGE_SIZE = 6;

export type RatingBreakdown = Record<string, number>;

export interface CourseReviewMyReview {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string | null;
}

export interface CourseReviewItem {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string | null;
  is_mine?: boolean;
  user: {
    name: string;
  };
}

export interface CourseReviewsResponse {
  data: CourseReviewItem[];
  meta: {
    average_rating: number;
    total_reviews: number;
    current_page: number;
    last_page: number;
    rating_breakdown?: RatingBreakdown;
    my_review?: CourseReviewMyReview | null;
  };
}

export async function getCourseReviews(
  courseId: string,
  options?: { page?: number; perPage?: number },
): Promise<CourseReviewsResponse> {
  const page = options?.page ?? 1;
  const per_page = options?.perPage ?? COURSE_REVIEWS_PAGE_SIZE;
  const { data } = await api.get<CourseReviewsResponse>(`/courses/${courseId}/reviews`, {
    params: { page, per_page },
  });
  return data;
}

export async function submitCourseReview(
  courseId: string,
  payload: { rating: number; comment?: string },
): Promise<void> {
  await api.post(`/courses/${courseId}/reviews`, payload);
}
