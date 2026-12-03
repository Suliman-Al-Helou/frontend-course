import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { StudentEnrollment } from "../types";

const { mockUseQuery, mockReplace, mockSearchParamsGet } = vi.hoisted(() => ({
  mockUseQuery: vi.fn(),
  mockReplace: vi.fn(),
  mockSearchParamsGet: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => ({
    get: mockSearchParamsGet,
  }),
  useRouter: () => ({
    replace: mockReplace,
  }),
}));

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: (options: unknown) => mockUseQuery(options),
  };
});

vi.mock("@/components/ui/select", () => ({
  Select: ({
    dir,
    value,
    onValueChange,
    children,
  }: {
    dir?: string;
    value?: string;
    onValueChange?: (val: string) => void;
    children?: React.ReactNode;
  }) => (
    <div
      data-testid="select-root"
      data-dir={dir}
      data-value={value ?? ""}
      data-has-change={typeof onValueChange === "function" ? "true" : "false"}
    >
      {children}
    </div>
  ),
  SelectTrigger: ({ className, children }: { className?: string; children?: React.ReactNode }) => (
    <button type="button" className={className}>
      {children}
    </button>
  ),
  SelectValue: ({ placeholder }: { placeholder?: string }) => (
    <span data-placeholder={placeholder} />
  ),
  SelectContent: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  SelectItem: ({ value, children }: { value: string; children?: React.ReactNode }) => (
    <div data-select-item={value}>{children}</div>
  ),
}));

import CourseFilterDropdown, {
  useEnrolledCourses,
  type CourseOption,
} from "../components/CourseFilterDropdown";
import { studentCourseQueries } from "../queries/studentCourses.queries";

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

describe("CourseFilterDropdown", () => {
  const sampleCourses: CourseOption[] = [
    { id: 1, title: "أساسيات React" },
    { id: 2, title: "Next.js المتقدم" },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when hideIfSingle is true and there are 0 or 1 courses", () => {
    const emptyHtml = renderToStaticMarkup(
      <CourseFilterDropdown courses={[]} selectedId={null} onSelect={vi.fn()} hideIfSingle />,
    );
    const singleHtml = renderToStaticMarkup(
      <CourseFilterDropdown
        courses={[sampleCourses[0]]}
        selectedId={1}
        onSelect={vi.fn()}
        hideIfSingle
      />,
    );

    expect(emptyHtml).toBe("");
    expect(singleHtml).toBe("");
  });

  it("renders dropdown when hideIfSingle is true and there are 2 or more courses", () => {
    const html = renderToStaticMarkup(
      <CourseFilterDropdown
        courses={sampleCourses}
        selectedId={2}
        onSelect={vi.fn()}
        hideIfSingle
      />,
    );

    expect(html).toContain('data-testid="select-root"');
    expect(html).toContain('data-value="2"');
    expect(html).toContain("أساسيات React");
    expect(html).toContain("Next.js المتقدم");
  });

  it("renders dropdown by default even with 0 or 1 courses and sets RTL + placeholder", () => {
    const html = renderToStaticMarkup(
      <CourseFilterDropdown courses={[]} selectedId={null} onSelect={vi.fn()} />,
    );

    expect(html).toContain('data-dir="rtl"');
    expect(html).toContain('data-value=""');
    expect(html).toContain('data-placeholder="اختر كورساً..."');
  });

  it("converts string value from Select onValueChange to a number when calling onSelect", () => {
    const onSelect = vi.fn();
    const tree = CourseFilterDropdown({
      courses: sampleCourses,
      selectedId: 1,
      onSelect,
    });

    const selectNodes = findElements(tree, (el) => typeof el.props.onValueChange === "function");
    expect(selectNodes.length).toBe(1);

    (selectNodes[0].props.onValueChange as (val: string) => void)("2");
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(2);
  });
});

describe("useEnrolledCourses", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("filters enrollments via select to approved items with a course and maps to CourseOption", () => {
    mockSearchParamsGet.mockReturnValue(null);

    let capturedOptions:
      | {
          queryKey: readonly unknown[];
          select: (enrollments: StudentEnrollment[]) => CourseOption[];
        }
      | undefined;

    mockUseQuery.mockImplementationOnce((options) => {
      capturedOptions = options;
      return { data: [], isLoading: false };
    });

    useEnrolledCourses();

    expect(capturedOptions?.queryKey).toEqual(studentCourseQueries.enrolled().queryKey);

    const rawEnrollments = [
      { id: 1, status: "approved", course_id: 10, course: { id: 10, title: "كورس مقبول" } },
      { id: 2, status: "pending", course_id: 20, course: { id: 20, title: "كورس معلق" } },
      { id: 3, status: "rejected", course_id: 30, course: { id: 30, title: "كورس مرفوض" } },
      { id: 4, status: "approved", course_id: 40, course: null },
    ] as unknown as StudentEnrollment[];

    expect(capturedOptions?.select(rawEnrollments)).toEqual([{ id: 10, title: "كورس مقبول" }]);
  });

  it("derives selectedId from ?course query param, falling back to first course or null", () => {
    mockUseQuery.mockReturnValue({
      data: [
        { id: 10, title: "الأول" },
        { id: 20, title: "الثاني" },
      ],
      isLoading: false,
    });

    mockSearchParamsGet.mockReturnValueOnce("20");
    expect(useEnrolledCourses().selectedId).toBe(20);

    mockSearchParamsGet.mockReturnValueOnce(null);
    expect(useEnrolledCourses().selectedId).toBe(10);

    mockUseQuery.mockReturnValueOnce({ data: undefined, isLoading: true });
    mockSearchParamsGet.mockReturnValueOnce(null);
    const emptyResult = useEnrolledCourses();
    expect(emptyResult.courses).toEqual([]);
    expect(emptyResult.selectedId).toBeNull();
    expect(emptyResult.isLoading).toBe(true);
  });

  it("updates URL query string via router.replace without scrolling on selectCourse", () => {
    mockSearchParamsGet.mockReturnValue(null);
    mockUseQuery.mockReturnValue({ data: [{ id: 10, title: "الأول" }], isLoading: false });

    const { selectCourse } = useEnrolledCourses();
    selectCourse(42);

    expect(mockReplace).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledWith("?course=42", { scroll: false });
  });
});
