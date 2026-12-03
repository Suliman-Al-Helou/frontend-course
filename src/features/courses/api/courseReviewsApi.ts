import api from "@/lib/api";

export interface CourseReviewItem {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string | null;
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
  };
}

export async function getCourseReviews(courseId: string): Promise<CourseReviewsResponse> {
  const { data } = await api.get<CourseReviewsResponse>(`/courses/${courseId}/reviews`);
  return data;
}

export async function submitCourseReview(
  courseId: string,
  payload: { rating: number; comment?: string },
): Promise<void> {
  await api.post(`/courses/${courseId}/reviews`, payload);
}
