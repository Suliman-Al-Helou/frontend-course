"use client";

import { useState, useRef } from "react";
import { Star } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { courseReviewKeys, courseReviewQueries } from "../../queries/courseReviews.queries";
import { submitCourseReview } from "../../api/courseReviewsApi";

interface Props {
  courseId: string;
  isFree: boolean;
  enrolled: boolean;
  isAuthenticated: boolean;
}

export default function CourseReviewsSection({
  courseId,
  isFree,
  enrolled,
  isAuthenticated,
}: Props) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const isSubmittingRef = useRef(false);
  const queryClient = useQueryClient();

  const { data, isPending } = useQuery(courseReviewQueries.list(courseId));
  const reviews = data?.data ?? [];
  const averageRating = data?.meta?.average_rating ?? 0;
  const totalReviews = data?.meta?.total_reviews ?? 0;

  const canReview = isAuthenticated && (isFree || enrolled);

  const mutation = useMutation({
    mutationFn: () =>
      submitCourseReview(courseId, { rating, comment: comment.trim() || undefined }),
    onSuccess: () => {
      toast.success("تم حفظ تقييمك بنجاح");
      setComment("");
      void queryClient.invalidateQueries({ queryKey: courseReviewKeys.all(courseId) });
    },
    onError: () => {
      toast.error("تعذّر حفظ التقييم، حاول مرة أخرى");
    },
    onSettled: () => {
      isSubmittingRef.current = false;
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || mutation.isPending) return;
    isSubmittingRef.current = true;
    mutation.mutate();
  };

  return (
    <section className="mt-12 space-y-6 border-t border-border pt-10" aria-label="تقييمات الطلاب">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">تقييمات الطلاب</h2>
        <div className="flex items-center gap-2 text-sm">
          <Star className="size-5 fill-warning text-warning" aria-hidden="true" />
          <span className="font-bold text-foreground">{averageRating || "—"}</span>
          <span className="text-muted-foreground">({totalReviews} تقييم)</span>
        </div>
      </div>

      {canReview && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-card p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-foreground">أضف أو حدّث تقييمك</span>
            <div className="flex items-center gap-1" role="radiogroup" aria-label="التقييم بالنجوم">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={star === rating}
                  onClick={() => setRating(star)}
                  aria-label={`${star} نجوم`}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
                >
                  <Star
                    aria-hidden="true"
                    className={`size-5 ${
                      star <= rating ? "fill-warning text-warning" : "text-muted-foreground/40"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            aria-label="تعليق التقييم (اختياري)"
            placeholder="شاركنا رأيك في الكورس (اختياري)..."
            maxLength={1000}
            rows={3}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />

          <div className="flex justify-end">
            <Button type="submit" disabled={mutation.isPending} size="sm" className="min-h-[44px]">
              {mutation.isPending ? "جاري الحفظ..." : "إرسال التقييم"}
            </Button>
          </div>
        </form>
      )}

      {isPending ? (
        <div role="status" aria-label="جاري تحميل التقييمات" className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl border border-border bg-card/70 p-4 animate-pulse motion-reduce:animate-none space-y-2"
            >
              <div className="h-4 w-1/3 rounded bg-muted" />
              <div className="h-3 w-2/3 rounded bg-muted" />
            </div>
          ))}
          <span className="sr-only">جاري تحميل التقييمات...</span>
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">لا توجد تقييمات لهذا الكورس بعد.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-2xl border border-border bg-card/70 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-foreground">{review.user.name}</span>
                <div
                  className="flex items-center gap-0.5"
                  aria-label={`تقييم ${review.rating} من 5`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      aria-hidden="true"
                      className={`size-3.5 ${
                        i < review.rating ? "fill-warning text-warning" : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
              </div>
              {review.comment && (
                <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
