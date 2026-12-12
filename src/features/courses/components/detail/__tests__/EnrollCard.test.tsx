import React from "react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { CourseDetail } from "../../../index";

const hookState = {
  states: [] as unknown[],
  refs: [] as Array<{ current: unknown }>,
  stateIndex: 0,
  refIndex: 0,
};

function resetHooks() {
  hookState.states = [];
  hookState.refs = [];
  hookState.stateIndex = 0;
  hookState.refIndex = 0;
}

function beginRender() {
  hookState.stateIndex = 0;
  hookState.refIndex = 0;
}

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  const useState = <T,>(initial: T | (() => T)) => {
    const idx = hookState.stateIndex++;
    if (!(idx in hookState.states)) {
      hookState.states[idx] = typeof initial === "function" ? (initial as () => T)() : initial;
    }
    const setState = (next: T | ((prev: T) => T)) => {
      hookState.states[idx] =
        typeof next === "function" ? (next as (prev: T) => T)(hookState.states[idx] as T) : next;
    };
    return [hookState.states[idx] as T, setState] as const;
  };
  const useRef = <T,>(initial: T) => {
    const idx = hookState.refIndex++;
    if (!(idx in hookState.refs)) {
      hookState.refs[idx] = { current: initial };
    }
    return hookState.refs[idx] as { current: T };
  };

  return {
    ...actual,
    default: {
      ...actual,
      useState,
      useRef,
    },
    useState,
    useRef,
  };
});

const mockInvalidateQueries = vi.fn().mockResolvedValue(undefined);
vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useQueryClient: () => ({
      invalidateQueries: mockInvalidateQueries,
    }),
    useMutation: <TData, TError, TVariables>(options: {
      mutationFn: (vars: TVariables) => Promise<TData>;
      onSuccess?: (data: TData, vars: TVariables) => void;
      onError?: (err: TError, vars: TVariables) => void;
      onSettled?: () => void;
    }) => ({
      isPending: false,
      mutate: async (vars: TVariables) => {
        try {
          const data = await options.mutationFn(vars);
          options.onSuccess?.(data, vars);
        } catch (err) {
          options.onError?.(err as TError, vars);
        } finally {
          options.onSettled?.();
        }
      },
    }),
  };
});

vi.mock("@/features/auth", () => ({
  useCurrentUser: () => ({ isAuthenticated: true }),
}));

const mockApiPost = vi.fn();
vi.mock("@/lib/api", () => ({
  default: {
    post: (...args: unknown[]) => mockApiPost(...args),
  },
}));

const mockNotifyInfo = vi.fn();
const mockNotifySuccess = vi.fn();
const mockNotifyError = vi.fn();
vi.mock("@/components/ui/sonner", () => ({
  notify: {
    info: (...args: unknown[]) => mockNotifyInfo(...args),
    success: (...args: unknown[]) => mockNotifySuccess(...args),
    error: (...args: unknown[]) => mockNotifyError(...args),
  },
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => React.createElement("img", props),
}));

vi.mock("@/components/ui/card", () => ({
  Card: ({ children, ...props }: Record<string, unknown>) =>
    React.createElement("div", props, children as React.ReactNode),
  CardContent: ({ children, ...props }: Record<string, unknown>) =>
    React.createElement("div", props, children as React.ReactNode),
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, ...props }: Record<string, unknown>) =>
    React.createElement("button", props, children as React.ReactNode),
}));

import { studentCourseQueries } from "@/features/student-courses";
import { studentHomeQueries } from "@/features/student-home/queries/studentHome.queries";
import { courseQueries } from "../../../queries/courses.queries";
import { EnrollCard } from "../EnrollCard";

type ReactNodeElement = React.ReactElement<{
  children?: React.ReactNode;
  onClick?: () => void | Promise<void>;
  href?: string;
}>;

function findElement(
  node: React.ReactNode,
  predicate: (el: ReactNodeElement) => boolean,
): ReactNodeElement | null {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, predicate);
      if (found) return found;
    }
    return null;
  }
  if (!React.isValidElement(node)) return null;
  const el = node as ReactNodeElement;
  if (predicate(el)) return el;
  return findElement(el.props.children, predicate);
}

function makeCourse(overrides: Partial<CourseDetail> = {}): CourseDetail {
  return {
    id: 10,
    title: "Test Course",
    description: "Description",
    price: 100,
    is_public: false,
    cover_image: null,
    sections: [
      {
        id: 1,
        title: "Section 1",
        lessons: [{ id: 101, title: "Lesson 1" }],
      },
    ],
    ...overrides,
  } as CourseDetail;
}

describe("EnrollCard (Track B Red-Proof)", () => {
  beforeEach(() => {
    resetHooks();
    vi.clearAllMocks();
  });

  it("treats 403 from POST /courses/:id/enroll as already enrolled/pending and calls onEnrollSuccess", async () => {
    mockApiPost.mockRejectedValueOnce({
      response: { status: 403, data: { message: "Forbidden" } },
    });
    const onEnrollSuccess = vi.fn();

    beginRender();
    const tree = EnrollCard({
      course: makeCourse({ price: 100 }),
      isEnrolled: false,
      enrollmentStatus: null,
      onEnrollSuccess,
    });

    const enrollBtn = findElement(tree, (el) => typeof el.props.onClick === "function");
    expect(enrollBtn).not.toBeNull();

    await enrollBtn!.props.onClick!();

    expect(mockNotifyInfo).toHaveBeenCalledWith(
      "أنت مسجل في هذا الكورس مسبقاً أو طلبك قيد المراجعة",
    );
    expect(mockNotifyError).not.toHaveBeenCalled();
    expect(onEnrollSuccess).toHaveBeenCalledTimes(1);
  });

  it("guards handleFreeStartLearning against double-click while in flight", async () => {
    let resolvePost!: (value: unknown) => void;
    mockApiPost.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePost = resolve;
        }),
    );

    beginRender();
    const tree = EnrollCard({
      course: makeCourse({ price: 0, is_public: true }),
      isEnrolled: false,
      enrollmentStatus: null,
    });

    const freeCta = findElement(tree, (el) => typeof el.props.onClick === "function");
    expect(freeCta).not.toBeNull();

    void freeCta!.props.onClick!();
    void freeCta!.props.onClick!();

    expect(mockApiPost).toHaveBeenCalledTimes(1);

    resolvePost({ data: { status: "approved" } });
    await Promise.resolve();
  });

  it("surfaces error notification when handleFreeStartLearning fails", async () => {
    mockApiPost.mockRejectedValueOnce({
      response: { status: 500, data: { message: "Server failure" } },
    });

    beginRender();
    const tree = EnrollCard({
      course: makeCourse({ price: 0, is_public: true }),
      isEnrolled: false,
      enrollmentStatus: null,
    });

    const freeCta = findElement(tree, (el) => typeof el.props.onClick === "function");
    expect(freeCta).not.toBeNull();

    await freeCta!.props.onClick!();
    await Promise.resolve();

    expect(mockNotifyError).toHaveBeenCalledWith("Server failure");
  });

  it("invalidates studentCourseQueries.enrolled() on handleEnroll success", async () => {
    mockApiPost.mockResolvedValueOnce({ data: { status: "pending" } });
    const onEnrollSuccess = vi.fn();

    beginRender();
    const tree = EnrollCard({
      course: makeCourse({ price: 100 }),
      isEnrolled: false,
      enrollmentStatus: null,
      onEnrollSuccess,
    });

    const enrollBtn = findElement(tree, (el) => typeof el.props.onClick === "function");
    expect(enrollBtn).not.toBeNull();

    await enrollBtn!.props.onClick!();

    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.enrolled().queryKey,
    });
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: courseQueries.enrollmentStatus(10).queryKey,
    });
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: studentHomeQueries.stats().queryKey,
    });
  });
});
