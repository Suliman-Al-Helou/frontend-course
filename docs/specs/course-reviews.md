# Course Reviews & Ratings

**Status:** In Progress  
**Repos:** `backendCourse`, `frontend-course`

## Problem Statement
Students cannot rate or review courses, and prospective learners have no social proof on `/courses/[courseId]`.

## Solution
Add a `CourseReviewsSection` at the bottom of `/courses/[courseId]` powered by TanStack Query v5 (`src/features/courses/`).

## API Contract
- `GET /api/courses/{course}/reviews` -> `{ data: ReviewItem[], meta: { average_rating: number, total_reviews: number } }`
- `POST /api/courses/{course}/reviews` -> `{ rating: 1..5, comment?: string }`
