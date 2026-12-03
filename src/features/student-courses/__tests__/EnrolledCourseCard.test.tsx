import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";
import type { StudentEnrollment } from "../types";

vi.mock("next/image", () => ({
  default: function MockNextImage(props: { src: string; alt: string; className?: string }) {
    return <img src={props.src} alt={props.alt} className={props.className} />;
  },
}));

import { EnrolledCourseCard } from "../components/EnrolledCourseCard";

function makeEnrollment(
  courseOverrides: Partial<StudentEnrollment["course"]> = {},
  enrollmentOverrides: Partial<StudentEnrollment> = {},
): StudentEnrollment {
  return {
    id: 1,
    status: "approved",
    course_id: 10,
    course: {
      id: 10,
      title: "إتقان TypeScript المتقدم",
      description: "وصف الكورس",
      cover_image: "https://cdn.example.com/ts-cover.jpg",
      level: "intermediate",
      status: "published",
      total_duration: 180,
      requirements: "",
      what_you_learn: [],
      target_audience: "",
      students_count: 5,
      enrollments_count: 5,
      rating: 4.9,
      is_popular: false,
      price: 100,
      is_public: false,
      reviews: 0,
      students: 5,
      lessons: 12,
      tags: [],
      next_lesson_id: 42,
      ...courseOverrides,
    },
    ...enrollmentOverrides,
  };
}

describe("EnrolledCourseCard", () => {
  it("returns null when enrollment.course is missing", () => {
    const enrollment = {
      id: 99,
      status: "approved",
      course_id: 10,
      course: undefined as unknown as StudentEnrollment["course"],
    } satisfies StudentEnrollment;

    const html = renderToStaticMarkup(<EnrolledCourseCard enrollment={enrollment} />);
    expect(html).toBe("");
  });

  it("renders title, success enrolled badge, cover image, and next-lesson link for approved", () => {
    const html = renderToStaticMarkup(<EnrolledCourseCard enrollment={makeEnrollment()} />);

    expect(html).toContain("إتقان TypeScript المتقدم");
    expect(html).toContain("مسجل");
    expect(html).toContain("text-emerald-");
    expect(html).toContain("متابعة التعلم");
    expect(html).toContain('src="https://cdn.example.com/ts-cover.jpg"');
    expect(html).toContain('alt="إتقان TypeScript المتقدم"');
    expect(html).toContain('href="/courses/10/lessons/42"');
  });

  it("renders warning badge and disabled status button without lesson links for pending", () => {
    const html = renderToStaticMarkup(
      <EnrolledCourseCard enrollment={makeEnrollment({}, { status: "pending" })} />,
    );

    expect(html).toContain("إتقان TypeScript المتقدم");
    expect(html).toContain("قيد المراجعة");
    expect(html).toContain("text-amber-");
    expect(html).toContain("بانتظار موافقة الإدارة");
    expect(html).toContain("disabled");
    expect(html).not.toContain("متابعة التعلم");
    expect(html).not.toContain("/lessons/");
    expect(html).not.toContain("/dashboard/videos");
  });

  it("renders destructive badge and re-enroll link to course page for rejected", () => {
    const html = renderToStaticMarkup(
      <EnrolledCourseCard enrollment={makeEnrollment({}, { status: "rejected" })} />,
    );

    expect(html).toContain("إتقان TypeScript المتقدم");
    expect(html).toContain("مرفوض");
    expect(html).toContain("text-destructive");
    expect(html).toContain("إعادة إرسال الطلب");
    expect(html).toContain('href="/courses/10"');
    expect(html).not.toContain("متابعة التعلم");
    expect(html).not.toContain("/lessons/");
    expect(html).not.toContain("/dashboard/videos");
  });

  it("renders fallback icon without an img tag when cover_image is null", () => {
    const html = renderToStaticMarkup(
      <EnrolledCourseCard enrollment={makeEnrollment({ cover_image: null })} />,
    );

    expect(html).not.toContain("<img");
    expect(html).toContain("إتقان TypeScript المتقدم");
  });

  it("falls back to /dashboard/videos?course=:id when next_lesson_id is null or undefined", () => {
    const withNull = renderToStaticMarkup(
      <EnrolledCourseCard enrollment={makeEnrollment({ next_lesson_id: null })} />,
    );
    const withUndefined = renderToStaticMarkup(
      <EnrolledCourseCard enrollment={makeEnrollment({ next_lesson_id: undefined })} />,
    );

    expect(withNull).toContain('href="/dashboard/videos?course=10"');
    expect(withUndefined).toContain('href="/dashboard/videos?course=10"');
  });

  it("formats Arabic duration labels across plural boundaries and omits when 0", () => {
    const cases: Array<{ total_duration: number; expected: string | null }> = [
      { total_duration: 0, expected: null },
      { total_duration: 15, expected: "ساعة واحدة" },
      { total_duration: 60, expected: "ساعة واحدة" },
      { total_duration: 120, expected: "ساعتان" },
      { total_duration: 180, expected: "3 ساعات" },
      { total_duration: 600, expected: "10 ساعات" },
      { total_duration: 660, expected: "11 ساعة" },
    ];

    for (const { total_duration, expected } of cases) {
      const html = renderToStaticMarkup(
        <EnrolledCourseCard enrollment={makeEnrollment({ total_duration })} />,
      );
      if (expected === null) {
        expect(html).not.toContain("ساعة");
        expect(html).not.toContain("ساعات");
        expect(html).not.toContain("ساعتان");
      } else {
        expect(html).toContain(expected);
      }
    }
  });

  it("formats Arabic student count labels across plural boundaries and omits non-numeric counts", () => {
    const cases: Array<{ students_count: number; expected: string }> = [
      { students_count: 1, expected: "طالب واحد" },
      { students_count: 2, expected: "طالبان" },
      { students_count: 0, expected: "0 طلاب" },
      { students_count: 5, expected: "5 طلاب" },
      { students_count: 11, expected: "11 طالباً" },
    ];

    for (const { students_count, expected } of cases) {
      const html = renderToStaticMarkup(
        <EnrolledCourseCard enrollment={makeEnrollment({ students_count })} />,
      );
      expect(html).toContain(expected);
    }

    const withoutCount = renderToStaticMarkup(
      <EnrolledCourseCard
        enrollment={makeEnrollment({ students_count: undefined as unknown as number })}
      />,
    );
    expect(withoutCount).not.toContain("طالب");
    expect(withoutCount).not.toContain("طلاب");
  });
});
