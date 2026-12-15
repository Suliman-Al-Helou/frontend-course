"use client";

import { useMemo, useRef, useState } from "react";
import { Star } from "lucide-react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/states/ErrorState";
import {
  submitCourseReview,
  type CourseReviewItem,
  type RatingBreakdown,
} from "../../api/courseReviewsApi";
import { courseReviewKeys, courseReviewQueries } from "../../queries/courseReviews.queries";

interface Props {
  courseId: string;
  isFree: boolean;
  enrolled: boolean;
  isAuthenticated: boolean;
}

const STAR_LEVELS = [5, 4, 3, 2, 1] as const;
const MAX_COMMENT_LENGTH = 1000;
const COMMENT_CLAMP_CHARS = 180;

function formatReviewCount(count: number): string {
  if (count === 1) return "تقييم واحد";
  if (count === 2) return "تقييمان";
  if (count >= 3 && count <= 10) return `${count} تقييمات`;
  return `${count} تقييماً`;
}

function formatReviewDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("ar", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

function isLongComment(comment: string): boolean {
  return comment.length > COMMENT_CLAMP_CHARS || comment.split("\n").length > 4;
}

function extractApiErrorMessage(error: unknown): string {
  const message = (error as { response?: { data?: { message?: unknown } } })?.response?.data
    ?.message;
  if (typeof message === "string" && message.trim().length > 0) {
    return message;
  }
  return "تعذّر حفظ التقييم، حاول مرة أخرى";
}

function ReviewsSkeleton() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل التقييمات" className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-6 animate-pulse motion-reduce:animate-none">
        <div className="grid gap-6 md:grid-cols-12 items-center">
          <div className="md:col-span-4 space-y-3">
            <div className="h-9 w-20 rounded-lg bg-muted" />
            <div className="h-4 w-28 rounded-lg bg-muted" />
            <div className="h-3 w-24 rounded-lg bg-muted" />
          </div>
          <div className="md:col-span-8 space-y-2.5">
            {STAR_LEVELS.map((level) => (
              <div key={level} className="h-3 w-full rounded-full bg-muted" />
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-border bg-card p-5 space-y-3 animate-pulse motion-reduce:animate-none"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="h-4 w-28 rounded-lg bg-muted" />
              <div className="h-3 w-20 rounded-lg bg-muted" />
            </div>
            <div className="h-3 w-full rounded-lg bg-muted" />
            <div className="h-3 w-3/4 rounded-lg bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

function RatingSummaryCard({
  averageRating,
  totalReviews,
  breakdown,
}: {
  averageRating: number;
  totalReviews: number;
  breakdown: RatingBreakdown;
}) {
  const formattedAvg = totalReviews > 0 ? Number(averageRating).toFixed(1) : "—";

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="grid gap-6 md:grid-cols-12 items-center">
        <div className="md:col-span-4 flex flex-col items-start gap-2">
          <span className="text-3xl sm:text-4xl font-bold text-foreground tabular-nums">
            {formattedAvg}
          </span>
          <div
            className="flex items-center gap-1"
            role="img"
            aria-label={`متوسط التقييم ${formattedAvg} من 5`}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`size-4 ${
                  star <= Math.round(averageRating)
                    ? "fill-warning text-warning"
                    : "text-muted-foreground/30"
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
          <span className="text-sm text-muted-foreground tabular-nums">
            {formatReviewCount(totalReviews)}
          </span>
        </div>

        <div className="md:col-span-8 space-y-2">
          {STAR_LEVELS.map((star) => {
            const count = Number(breakdown[String(star)] ?? 0);
            const percent = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;

            return (
              <div key={star} className="flex items-center gap-3">
                <span className="flex items-center gap-1 w-10 shrink-0 text-xs font-medium text-foreground tabular-nums">
                  {star}
                  <Star className="size-3.5 fill-warning text-warning" aria-hidden="true" />
                </span>
                <div
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`تقييم ${star} نجوم: ${count}`}
                  className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full bg-warning transition-all duration-300 motion-reduce:transition-none"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-end text-xs text-muted-foreground tabular-nums">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ReviewCard({ review }: { review: CourseReviewItem }) {
  const [expanded, setExpanded] = useState(false);
  const formattedDate = formatReviewDate(review.created_at);
  const commentText = review.comment?.trim() ?? "";
  const hasLongComment = commentText.length > 0 && isLongComment(commentText);

  return (
    <article className="rounded-2xl border border-border bg-card p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-sm text-foreground">{review.user.name}</span>
            {review.is_mine && (
              <Badge variant="primary" size="sm">
                تقييمك
              </Badge>
            )}
          </div>
          {formattedDate && review.created_at && (
            <time dateTime={review.created_at} className="block text-xs text-muted-foreground">
              {formattedDate}
            </time>
          )}
        </div>

        <div
          className="flex items-center gap-0.5 shrink-0"
          role="img"
          aria-label={`تقييم ${review.rating} من 5`}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`size-3.5 ${
                i < review.rating ? "fill-warning text-warning" : "text-muted-foreground/30"
              }`}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>

      {commentText && (
        <div className="space-y-1.5">
          <p
            dir="auto"
            className={`text-sm text-muted-foreground leading-relaxed break-words ${
              hasLongComment && !expanded ? "line-clamp-4" : ""
            }`}
          >
            {commentText}
          </p>
          {hasLongComment && (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg px-1"
            >
              {expanded ? "عرض أقل" : "اقرأ المزيد"}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default function CourseReviewsSection({
  courseId,
  isFree,
  enrolled,
  isAuthenticated,
}: Props) {
  const [draftRating, setDraftRating] = useState<number | null>(null);
  const [draftComment, setDraftComment] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isSubmittingRef = useRef(false);
  const queryClient = useQueryClient();

  const {
    data,
    isPending,
    isError,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery(courseReviewQueries.infinite(courseId));

  const firstPageMeta = data?.pages[0]?.meta;
  const averageRating = firstPageMeta?.average_rating ?? 0;
  const totalReviews = firstPageMeta?.total_reviews ?? 0;
  const myReview = firstPageMeta?.my_review ?? null;

  const rating = draftRating ?? myReview?.rating ?? 0;
  const comment = draftComment ?? myReview?.comment ?? "";

  const breakdown = useMemo<RatingBreakdown>(
    () =>
      firstPageMeta?.rating_breakdown ?? {
        "5": 0,
        "4": 0,
        "3": 0,
        "2": 0,
        "1": 0,
      },
    [firstPageMeta?.rating_breakdown],
  );

  const reviews = useMemo(() => {
    const pages = data?.pages ?? [];
    const seen = new Set<number>();
    const items: CourseReviewItem[] = [];

    for (const page of pages) {
      for (const review of page.data) {
        if (!seen.has(review.id)) {
          seen.add(review.id);
          items.push(review);
        }
      }
    }

    return items;
  }, [data?.pages]);

  const canReview = isAuthenticated && (isFree || enrolled);

  const mutation = useMutation({
    mutationFn: (payload: { rating: number; comment?: string }) =>
      submitCourseReview(courseId, payload),
    onSuccess: async () => {
      setValidationError(null);
      setSubmitError(null);
      toast.success(myReview ? "تم تحديث تقييمك بنجاح" : "تم حفظ تقييمك بنجاح");
      await queryClient.invalidateQueries({ queryKey: courseReviewKeys.all(courseId) });
      setDraftRating(null);
      setDraftComment(null);
    },
    onError: (error) => {
      const message = extractApiErrorMessage(error);
      setSubmitError(message);
      toast.error(message);
    },
    onSettled: () => {
      isSubmittingRef.current = false;
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || mutation.isPending) return;

    if (rating < 1 || rating > 5) {
      setValidationError("يرجى اختيار عدد النجوم من 1 إلى 5 قبل الإرسال");
      return;
    }

    setValidationError(null);
    setSubmitError(null);
    isSubmittingRef.current = true;
    mutation.mutate({
      rating,
      comment: comment.trim() || undefined,
    });
  };

  const remainingCount = Math.max(0, totalReviews - reviews.length);

  return (
    <section className="mt-12 space-y-6 border-t border-border pt-10" aria-label="تقييمات الطلاب">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">تقييمات الطلاب</h2>
        {!isPending && !isError && (
          <div className="flex items-center gap-2 text-sm tabular-nums">
            <Star className="size-5 fill-warning text-warning" aria-hidden="true" />
            <span className="font-bold text-foreground">
              {totalReviews > 0 ? Number(averageRating).toFixed(1) : "—"}
            </span>
            <span className="text-muted-foreground">({formatReviewCount(totalReviews)})</span>
          </div>
        )}
      </div>

      {!isPending && !isError && totalReviews > 0 && (
        <RatingSummaryCard
          averageRating={averageRating}
          totalReviews={totalReviews}
          breakdown={breakdown}
        />
      )}

      {canReview && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-card p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-sm font-semibold text-foreground">
              {myReview ? "تحديث تقييمك" : "أضف أو حدّث تقييمك"}
            </span>
            <div className="flex items-center gap-1" role="radiogroup" aria-label="التقييم بالنجوم">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={star === rating}
                  onClick={() => {
                    setDraftRating(star);
                    setValidationError(null);
                  }}
                  aria-label={`${star} نجوم`}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-muted transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star
                    className={`size-5 ${
                      star <= rating ? "fill-warning text-warning" : "text-muted-foreground/40"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          <label htmlFor={`course-review-comment-${courseId}`} className="sr-only">
            شاركنا رأيك في الكورس (اختياري)
          </label>
          <textarea
            id={`course-review-comment-${courseId}`}
            dir="auto"
            value={comment}
            onChange={(e) => {
              setDraftComment(e.target.value);
            }}
            placeholder="شاركنا رأيك في الكورس (اختياري)..."
            maxLength={MAX_COMMENT_LENGTH}
            rows={3}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          />

          {(validationError || submitError) && (
            <p role="alert" className="text-sm text-destructive font-medium">
              {validationError ?? submitError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground tabular-nums">
              {comment.length} / {MAX_COMMENT_LENGTH}
            </span>
            <Button type="submit" loading={mutation.isPending} disabled={mutation.isPending}>
              {mutation.isPending ? "جاري الحفظ..." : myReview ? "تحديث التقييم" : "إرسال التقييم"}
            </Button>
          </div>
        </form>
      )}

      {isPending ? (
        <ReviewsSkeleton />
      ) : isError ? (
        <ErrorState
          message="تعذّر تحميل التقييمات، يرجى المحاولة مرة أخرى."
          onRetry={() => void refetch()}
          retrying={isFetching && !isFetchingNextPage}
        />
      ) : reviews.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
          لا توجد تقييمات لهذا الكورس بعد.
        </p>
      ) : (
        <div className="space-y-5">
          <div
            className={
              reviews.length === 1 ? "grid gap-4 grid-cols-1" : "grid gap-4 sm:grid-cols-2"
            }
          >
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>

          {hasNextPage && (
            <div className="flex justify-center pt-1">
              <Button
                type="button"
                variant="outline"
                loading={isFetchingNextPage}
                disabled={isFetchingNextPage}
                onClick={() => void fetchNextPage()}
              >
                {isFetchingNextPage
                  ? "جاري تحميل المزيد..."
                  : remainingCount > 0
                    ? `عرض المزيد (${remainingCount} متبقٍ)`
                    : "عرض المزيد"}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
