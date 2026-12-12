import React, { useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { StudentEnrollment } from "../types";

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: vi.fn((init: unknown) => actual.useState(init)),
  };
});

const { mockUseQuery } = vi.hoisted(() => ({
  mockUseQuery: vi.fn(),
}));

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: (options: unknown) => mockUseQuery(options),
  };
});

vi.mock("next/image", () => ({
  default: function MockNextImage(props: { src: string; alt: string; className?: string }) {
    return <img src={props.src} alt={props.alt} className={props.className} />;
  },
}));

import { EnrolledCoursesGrid } from "../components/EnrolledCoursesGrid";
import { studentCourseQueries } from "../queries/studentCourses.queries";

function makeEnrollment(
  id: number,
  status: StudentEnrollment["status"],
  title: string,
): StudentEnrollment {
  return {
    id,
    status,
    course_id: id * 10,
    course: {
      id: id * 10,
      title,
      description: "وصف",
      cover_image: null,
      level: "beginner",
      status: "published",
      total_duration: 60,
      requirements: "",
      what_you_learn: [],
      target_audience: "",
      students_count: 3,
      enrollments_count: 3,
      rating: 4.5,
      is_popular: false,
      price: 0,
      is_public: true,
      reviews: 0,
      students: 3,
      lessons: 5,
      tags: [],
      next_lesson_id: 100 + id,
    },
  };
}

function findElements(
  node: unknown,
  predicate: (el: React.ReactElement<Record<string, unknown>>) => boolean,
  results: Array<React.ReactElement<Record<string, unknown>>> = [],
): Array<React.ReactElement<Record<string, unknown>>> {
  if (!node || typeof node !== "object") return results;
  if (Array.isArray(node)) {
    for (const child of node) findElements(child, predicate, results);
    return results;
  }
  const el = node as React.ReactElement<Record<string, unknown>>;
  if (el.props) {
    if (predicate(el)) results.push(el);
    if ("children" in el.props) {
      findElements(el.props.children, predicate, results);
    }
  }
  return results;
}

describe("EnrolledCoursesGrid", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders accessible loading skeletons while query is pending", () => {
    mockUseQuery.mockReturnValueOnce({
      data: undefined,
      isLoading: true,
      isError: false,
      refetch: vi.fn(),
    });

    const html = renderToStaticMarkup(<EnrolledCoursesGrid />);

    expect(html).toContain('role="status"');
    expect(html).toContain('aria-label="جارٍ تحميل الكورسات"');
    expect(html).toContain("جارٍ تحميل الكورسات المسجل بها...");
    expect(html.match(/animate-pulse/g)?.length).toBe(3);
  });

  it("renders error state and wires retry button to refetch()", () => {
    const refetch = vi.fn();
    mockUseQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch,
    });

    const html = renderToStaticMarkup(<EnrolledCoursesGrid />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("تعذر تحميل الكورسات، يرجى المحاولة مرة أخرى لاحقاً.");
    expect(html).toContain("إعادة المحاولة");

    vi.mocked(useState).mockReturnValueOnce(["all", vi.fn()]);
    const tree = EnrolledCoursesGrid({});
    const errorStates = findElements(tree, (el) => typeof el.props.onRetry === "function");
    expect(errorStates.length).toBe(1);
    (errorStates[0].props.onRetry as () => void)();
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("renders empty state with /courses CTA when enrollments list is empty or undefined", () => {
    mockUseQuery.mockReturnValueOnce({
      data: [],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    const emptyHtml = renderToStaticMarkup(<EnrolledCoursesGrid />);
    expect(emptyHtml).toContain('role="status"');
    expect(emptyHtml).toContain("لم تسجل في أي كورس بعد");
    expect(emptyHtml).toContain(
      "استكشف المسارات التعليمية المتاحة وابدأ رحلتك البرمجية الاحترافية اليوم.",
    );
    expect(emptyHtml).toContain('href="/courses"');
    expect(emptyHtml).toContain("تصفح الكورسات المتاحة");

    mockUseQuery.mockReturnValueOnce({
      data: undefined,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    const undefinedHtml = renderToStaticMarkup(<EnrolledCoursesGrid />);
    expect(undefinedHtml).toContain("لم تسجل في أي كورس بعد");
  });

  it("renders EnrolledCourseCard for each enrollment in data", () => {
    const approved = [
      makeEnrollment(1, "approved", "كورس React"),
      makeEnrollment(2, "approved", "كورس Laravel"),
    ];
    mockUseQuery.mockReturnValueOnce({
      data: approved,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    const html = renderToStaticMarkup(<EnrolledCoursesGrid />);

    expect(html).toContain("كورس React");
    expect(html).toContain("كورس Laravel");
    expect(html).toContain('href="/courses/10/lessons/101"');
    expect(html).toContain('href="/courses/20/lessons/102"');
  });

  it("configures useQuery with enrolled queryKey, initialData, and status-ordered select excluding suspended", () => {
    const initialEnrollments = [
      makeEnrollment(1, "pending", "معلق أول"),
      makeEnrollment(2, "rejected", "مرفوض"),
      makeEnrollment(3, "approved", "مقبول أول"),
      makeEnrollment(4, "suspended", "موقوف"),
      makeEnrollment(5, "pending", "معلق ثاني"),
      makeEnrollment(6, "approved", "مقبول ثاني"),
    ];

    let capturedOptions:
      | {
          queryKey: readonly unknown[];
          initialData?: StudentEnrollment[];
          select: (list: StudentEnrollment[]) => StudentEnrollment[];
        }
      | undefined;

    mockUseQuery.mockImplementationOnce((options) => {
      capturedOptions = options;
      return {
        data: options.select(initialEnrollments),
        isLoading: false,
        isError: false,
        refetch: vi.fn(),
      };
    });

    const html = renderToStaticMarkup(
      <EnrolledCoursesGrid initialEnrollments={initialEnrollments} />,
    );

    expect(capturedOptions?.queryKey).toEqual(studentCourseQueries.enrolled().queryKey);
    expect(capturedOptions?.initialData).toBe(initialEnrollments);

    const filtered = capturedOptions?.select(initialEnrollments);
    expect(filtered?.map((e) => e.id)).toEqual([3, 6, 1, 5, 2]);
    expect(html).toContain("مقبول أول");
    expect(html).toContain("مقبول ثاني");
    expect(html).toContain("معلق أول");
    expect(html).toContain("معلق ثاني");
    expect(html).toContain("مرفوض");
    expect(html).not.toContain("موقوف");
  });

  it("renders All / Free / Paid filter buttons for enrolled courses (SUL-13)", () => {
    mockUseQuery.mockReturnValueOnce({
      data: [makeEnrollment(1, "approved", "كورس React")],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    const html = renderToStaticMarkup(<EnrolledCoursesGrid />);

    expect(html).toContain('aria-label="تصفية الكورسات حسب النوع"');
    expect(html).toContain("الكل");
    expect(html).toContain("مجاني");
    expect(html).toContain("مدفوع");
  });

  it("passes selected free/paid type to studentCourseQueries.enrolled", () => {
    const enrolledSpy = vi.spyOn(studentCourseQueries, "enrolled");
    vi.mocked(useState).mockReturnValueOnce(["free", vi.fn()]);
    mockUseQuery.mockReturnValueOnce({
      data: [],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    EnrolledCoursesGrid({});

    expect(enrolledSpy).toHaveBeenCalledWith("free");
    enrolledSpy.mockRestore();
  });
});
