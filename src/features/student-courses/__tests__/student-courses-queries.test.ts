import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { AxiosError, AxiosHeaders } from "axios";

const { mockedGet } = vi.hoisted(() => ({
  mockedGet: vi.fn(),
}));

vi.mock("@/lib/api", () => ({
  default: {
    get: mockedGet,
    post: vi.fn(),
  },
}));

import { getLessonProgress, getLessonTask } from "../api";
import { studentCourseQueries } from "../queries/studentCourses.queries";

function makeAxiosError(status?: number, message = "Request failed"): AxiosError {
  const headers = new AxiosHeaders();
  const config = { headers };
  if (status === undefined) {
    return new AxiosError(message, "ERR_NETWORK", config);
  }
  return new AxiosError(message, "ERR_BAD_RESPONSE", config, undefined, {
    status,
    statusText: message,
    headers,
    config,
    data: { message },
  });
}

describe("studentCourseQueries factory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generates correct query key for lesson query", () => {
    const query = studentCourseQueries.lesson(42);
    expect(query.queryKey).toEqual(["student-courses", "lesson", "42", "v0"]);
  });

  it("generates correct query key for in-progress lessons", () => {
    const query = studentCourseQueries.inProgressLessons();
    expect(query.queryKey).toEqual(["student-courses", "in-progress-lessons"]);
  });

  it("generates correct query key for course progress summary", () => {
    const query = studentCourseQueries.courseSummary("10");
    expect(query.queryKey).toEqual(["student-courses", "summary", "10"]);
  });

  it("generates correct query key for completed lessons", () => {
    const query = studentCourseQueries.completedLessons("10");
    expect(query.queryKey).toEqual(["student-courses", "completed-lessons", "10"]);
  });
});

describe("getLessonProgress error propagation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns progress data on 200 and falls back to zeroed defaults when payload is null", async () => {
    mockedGet.mockResolvedValueOnce({
      data: { watched_percent: 65, completed: false, last_position: 120 },
    });
    await expect(getLessonProgress(42)).resolves.toEqual({
      watched_percent: 65,
      completed: false,
      last_position: 120,
    });

    mockedGet.mockResolvedValueOnce({ data: null });
    await expect(getLessonProgress(42)).resolves.toEqual({
      watched_percent: 0,
      completed: false,
      last_position: 0,
    });
  });

  it.each([
    ["network error", undefined],
    ["401 unauthorized", 401],
    ["403 forbidden", 403],
    ["404 not found", 404],
    ["500 server error", 500],
  ])("propagates %s instead of returning zeroed progress", async (_label, status) => {
    const err = makeAxiosError(status);
    mockedGet.mockRejectedValueOnce(err);

    await expect(getLessonProgress(42)).rejects.toBe(err);
  });
});

describe("getLessonTask 404 vs real error handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns task data on 200", async () => {
    const task = {
      task_id: 7,
      pass_percentage: 70,
      max_attempts: 3,
      questions: [],
    };
    mockedGet.mockResolvedValueOnce({ data: task });

    await expect(getLessonTask(42)).resolves.toEqual(task);
  });

  it("returns null on expected 404 when lesson has no task", async () => {
    mockedGet.mockRejectedValueOnce(makeAxiosError(404, "لا توجد مهمة لهذا الدرس"));

    await expect(getLessonTask(42)).resolves.toBeNull();
  });

  it.each([
    ["network error", undefined],
    ["401 unauthorized", 401],
    ["403 forbidden", 403],
    ["500 server error", 500],
  ])("propagates %s instead of returning null", async (_label, status) => {
    const err = makeAxiosError(status);
    mockedGet.mockRejectedValueOnce(err);

    await expect(getLessonTask(42)).rejects.toBe(err);
  });
});

describe("studentCourseQueries.completedLessons error propagation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  async function runCompletedLessons(courseId: number | string): Promise<number[]> {
    const query = studentCourseQueries.completedLessons(courseId);
    const fn = query.queryFn as () => Promise<number[]>;
    return fn();
  }

  it("returns completed_lesson_ids on 200 and [] when field is absent", async () => {
    mockedGet.mockResolvedValueOnce({
      data: {
        total_lessons: 3,
        completed_count: 2,
        completed_lesson_ids: [11, 12],
        percent: 67,
        course_complete: false,
      },
    });
    await expect(runCompletedLessons(10)).resolves.toEqual([11, 12]);

    mockedGet.mockResolvedValueOnce({
      data: {
        total_lessons: 3,
        completed_count: 0,
        percent: 0,
        course_complete: false,
      },
    });
    await expect(runCompletedLessons(10)).resolves.toEqual([]);
  });

  it.each([
    ["network error", undefined],
    ["401 unauthorized", 401],
    ["403 forbidden", 403],
    ["404 not found", 404],
    ["500 server error", 500],
  ])("propagates %s instead of returning []", async (_label, status) => {
    const err = makeAxiosError(status);
    mockedGet.mockRejectedValueOnce(err);

    await expect(runCompletedLessons(10)).rejects.toBe(err);
  });
});
