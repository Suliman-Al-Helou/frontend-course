import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vite-plus/test";

// --- Minimal DOM shim for mounting React 19 in Vitest node environment ---
class FakeEvent {
  type: string;
  bubbles: boolean;
  cancelable: boolean;
  target: FakeNode | null = null;
  currentTarget: FakeNode | null = null;
  defaultPrevented = false;
  cancelBubble = false;

  constructor(type: string, init?: { bubbles?: boolean; cancelable?: boolean }) {
    this.type = type;
    this.bubbles = Boolean(init?.bubbles);
    this.cancelable = Boolean(init?.cancelable);
  }

  preventDefault() {
    this.defaultPrevented = true;
  }

  stopPropagation() {
    this.cancelBubble = true;
  }
}

class FakeNode {
  nodeType: number;
  nodeName: string;
  parentNode: FakeNode | null = null;
  childNodes: FakeNode[] = [];
  ownerDocument: FakeDocument;
  private listeners = new Map<string, Set<(e: FakeEvent) => void>>();

  constructor(nodeType: number, nodeName: string, ownerDocument: FakeDocument) {
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    this.ownerDocument = ownerDocument;
  }

  get firstChild() {
    return this.childNodes[0] ?? null;
  }

  get lastChild() {
    return this.childNodes[this.childNodes.length - 1] ?? null;
  }

  get nextSibling(): FakeNode | null {
    if (!this.parentNode) return null;
    const idx = this.parentNode.childNodes.indexOf(this);
    return idx >= 0 ? (this.parentNode.childNodes[idx + 1] ?? null) : null;
  }

  get previousSibling(): FakeNode | null {
    if (!this.parentNode) return null;
    const idx = this.parentNode.childNodes.indexOf(this);
    return idx > 0 ? (this.parentNode.childNodes[idx - 1] ?? null) : null;
  }

  appendChild(child: FakeNode) {
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  insertBefore(child: FakeNode, ref: FakeNode | null) {
    if (!ref) return this.appendChild(child);
    if (child.parentNode) child.parentNode.removeChild(child);
    const idx = this.childNodes.indexOf(ref);
    if (idx === -1) return this.appendChild(child);
    child.parentNode = this;
    this.childNodes.splice(idx, 0, child);
    return child;
  }

  removeChild(child: FakeNode) {
    const idx = this.childNodes.indexOf(child);
    if (idx !== -1) {
      this.childNodes.splice(idx, 1);
      child.parentNode = null;
    }
    return child;
  }

  addEventListener(type: string, listener: (e: FakeEvent) => void) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(listener);
  }

  removeEventListener(type: string, listener: (e: FakeEvent) => void) {
    this.listeners.get(type)?.delete(listener);
  }

  dispatchEvent(event: FakeEvent) {
    event.target = event.target ?? this;
    return bubbleEvent(this, event);
  }
}

function bubbleEvent(start: FakeNode, event: FakeEvent) {
  let current: FakeNode | null = start;
  while (current) {
    event.currentTarget = current;
    const set = (
      current as unknown as { listeners: Map<string, Set<(e: FakeEvent) => void>> }
    ).listeners.get(event.type);
    if (set) {
      for (const fn of set) fn(event);
    }
    if (!event.bubbles || event.cancelBubble) break;
    current = current.parentNode;
  }
  return !event.defaultPrevented;
}

class FakeElement extends FakeNode {
  tagName: string;
  style: Record<string, string> = {};
  attributes = new Map<string, string>();
  className = "";
  textContent: string | null = "";
  disabled = false;
  type = "";
  href = "";

  constructor(tagName: string, ownerDocument: FakeDocument) {
    super(1, tagName.toUpperCase(), ownerDocument);
    this.tagName = tagName.toUpperCase();
  }

  setAttribute(name: string, value: string) {
    this.attributes.set(name, String(value));
  }

  removeAttribute(name: string) {
    this.attributes.delete(name);
  }

  getAttribute(name: string) {
    return this.attributes.get(name) ?? null;
  }

  querySelectorAll(selector: string): FakeElement[] {
    const targetTag = selector.toUpperCase();
    const matches: FakeElement[] = [];
    for (const child of this.childNodes) {
      if (child instanceof FakeElement) {
        if (child.tagName === targetTag) matches.push(child);
        matches.push(...child.querySelectorAll(selector));
      }
    }
    return matches;
  }

  querySelector(selector: string): FakeElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }
}

class FakeDocument extends FakeNode {
  activeElement: FakeNode | null = null;
  body: FakeElement;

  constructor() {
    super(9, "#document", null as unknown as FakeDocument);
    this.ownerDocument = this;
    this.body = new FakeElement("body", this);
    this.appendChild(this.body);
  }

  createElement(tag: string) {
    return new FakeElement(tag, this);
  }

  createElementNS(_ns: string, tag: string) {
    return new FakeElement(tag, this);
  }

  createTextNode(text: string) {
    const node = new FakeNode(3, "#text", this);
    (node as unknown as { nodeValue: string }).nodeValue = text;
    return node;
  }

  createComment(text: string) {
    const node = new FakeNode(8, "#comment", this);
    (node as unknown as { nodeValue: string }).nodeValue = text;
    return node;
  }
}

function getTextContent(node: FakeNode): string {
  const own =
    (node as unknown as { nodeValue?: string | null; textContent?: string | null }).nodeValue ??
    (node as unknown as { textContent?: string | null }).textContent ??
    "";
  return String(own) + node.childNodes.map(getTextContent).join("");
}

// --- Mocks ---
const mocks = vi.hoisted(() => ({
  params: { courseId: "10", lessonId: "20" } as Record<string, string>,
  getCourseById: vi.fn(),
  getLesson: vi.fn(),
  getLessonProgress: vi.fn(),
  getLessonTask: vi.fn(),
  getCourseProgressSummary: vi.fn(),
  enrollInCourse: vi.fn(),
  saveLessonProgress: vi.fn(),
  notifyError: vi.fn(),
  notifyInfo: vi.fn(),
  notifySuccess: vi.fn(),
  errorStateProps: [] as Array<Record<string, unknown>>,
  videoPlayerProps: null as Record<string, unknown> | null,
}));

vi.mock("next/navigation", () => ({
  useParams: () => mocks.params,
}));

vi.mock("next/link", () => ({
  default: function MockLink({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) {
    return React.createElement("a", { href, ...rest }, children);
  },
}));

vi.mock("@/components/ui/sonner", () => ({
  notify: {
    error: (...args: unknown[]) => mocks.notifyError(...args),
    info: (...args: unknown[]) => mocks.notifyInfo(...args),
    success: (...args: unknown[]) => mocks.notifySuccess(...args),
    warning: vi.fn(),
  },
}));

vi.mock("@/components/shared/states/ErrorState", async () => {
  const actual = await vi.importActual<typeof import("@/components/shared/states/ErrorState")>(
    "@/components/shared/states/ErrorState",
  );
  return {
    ErrorState: (props: React.ComponentProps<typeof actual.ErrorState>) => {
      mocks.errorStateProps.push(props as unknown as Record<string, unknown>);
      return actual.ErrorState(props);
    },
  };
});

vi.mock("@/features/courses/api/getCourseDetail", () => ({
  getCourseById: (...args: unknown[]) => mocks.getCourseById(...args),
}));

vi.mock("@/features/courses", async () => {
  const { courseQueries } = await import("@/features/courses/queries/courses.queries");
  return { courseQueries };
});

vi.mock("@/features/student-courses/api", () => ({
  getLesson: (...args: unknown[]) => mocks.getLesson(...args),
  getLessonProgress: (...args: unknown[]) => mocks.getLessonProgress(...args),
  getLessonTask: (...args: unknown[]) => mocks.getLessonTask(...args),
  getCourseProgressSummary: (...args: unknown[]) => mocks.getCourseProgressSummary(...args),
  enrollInCourse: (...args: unknown[]) => mocks.enrollInCourse(...args),
  saveLessonProgress: (...args: unknown[]) => mocks.saveLessonProgress(...args),
  getMyCourses: vi.fn().mockResolvedValue([]),
  getInProgressLessons: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/features/student-courses", async () => {
  const { studentCourseQueries } =
    await import("@/features/student-courses/queries/studentCourses.queries");
  return {
    studentCourseQueries,
    enrollInCourse: (...args: unknown[]) => mocks.enrollInCourse(...args),
    saveLessonProgress: (...args: unknown[]) => mocks.saveLessonProgress(...args),
    VideoPlayer: (props: Record<string, unknown>) => {
      mocks.videoPlayerProps = props;
      return React.createElement("div", { "data-testid": "video-player" }, "VideoPlayer");
    },
    LessonSidebar: () =>
      React.createElement("aside", { "data-testid": "lesson-sidebar" }, "LessonSidebar"),
    TaskSection: () => React.createElement("div", { "data-testid": "task-section" }, "TaskSection"),
  };
});

import LessonPage from "@/app/(student)/courses/[courseId]/lessons/[lessonId]/page";
import { courseQueries } from "@/features/courses/queries/courses.queries";
import { studentCourseQueries } from "@/features/student-courses/queries/studentCourses.queries";
import { studentHomeQueries } from "@/features/student-home";

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const sampleCourse = {
  id: 10,
  title: "كورس Next.js المجاني",
  price: 0,
  is_public: true,
  sections: [
    {
      id: 1,
      title: "المقدمة",
      order: 1,
      lessons: [
        {
          id: 20,
          title: "الدرس الأول",
          duration: "5:00",
          is_preview: false,
          video_id: "vid-20",
          order: 1,
          is_published: true,
        },
      ],
    },
  ],
};

const sampleLesson = {
  id: 20,
  title: "الدرس الأول",
  video_id: "vid-20",
  playback: { provider: "youtube", video_id: "vid-20" },
  video_provider: "youtube" as const,
  order: 1,
  is_published: true,
};

describe("LessonPage (Track B: Auto-enroll, Cache Invalidation, Retry & Invalid lessonId)", () => {
  let doc: FakeDocument;
  let container: FakeElement;
  let root: Root;
  let queryClient: QueryClient;

  beforeAll(() => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    doc = new FakeDocument();
    const fakeWindow = {
      document: doc,
      Event: FakeEvent,
      HTMLIFrameElement: FakeElement,
      HTMLElement: FakeElement,
      Element: FakeElement,
      Node: FakeNode,
    };
    (doc as unknown as { defaultView: typeof fakeWindow }).defaultView = fakeWindow;
    (globalThis as unknown as { document: FakeDocument }).document = doc;
    (globalThis as unknown as { window: typeof fakeWindow }).window = fakeWindow;
    (globalThis as unknown as { Node: typeof FakeNode }).Node = FakeNode;
    (globalThis as unknown as { Element: typeof FakeElement }).Element = FakeElement;
    (globalThis as unknown as { HTMLElement: typeof FakeElement }).HTMLElement = FakeElement;
    (globalThis as unknown as { HTMLIFrameElement: typeof FakeElement }).HTMLIFrameElement =
      FakeElement;
    (globalThis as unknown as { Event: typeof FakeEvent }).Event = FakeEvent;
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.errorStateProps.length = 0;
    mocks.videoPlayerProps = null;
    mocks.params = { courseId: "10", lessonId: "20" };

    mocks.getCourseById.mockResolvedValue(sampleCourse);
    mocks.getLesson.mockResolvedValue(sampleLesson);
    mocks.getLessonProgress.mockResolvedValue({
      watched_percent: 0,
      completed: false,
      last_position: 0,
    });
    mocks.getLessonTask.mockResolvedValue(null);
    mocks.getCourseProgressSummary.mockResolvedValue({
      total_lessons: 1,
      completed_count: 0,
      completed_lesson_ids: [],
      percent: 0,
      course_complete: false,
    });
    mocks.enrollInCourse.mockResolvedValue({ message: "ok" });

    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    container = doc.createElement("div");
    doc.body.appendChild(container);
    root = createRoot(container as unknown as Element);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    queryClient.clear();
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  const renderPage = async () => {
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <LessonPage />
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      await flushPromises();
      await flushPromises();
    });
  };

  it("invalidates both enrolled() and courseQueries.enrollmentStatus(courseId) after free auto-enroll succeeds", async () => {
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    await renderPage();

    expect(mocks.enrollInCourse).toHaveBeenCalledWith(10);
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.enrolled().queryKey,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: courseQueries.enrollmentStatus("10").queryKey,
    });
  });

  it("notifies the user via notify.error when auto-enroll fails with a server error instead of swallowing it", async () => {
    mocks.enrollInCourse.mockRejectedValueOnce({
      response: { status: 500, data: { message: "تعذر إتمام التسجيل التلقائي" } },
    });

    await renderPage();

    expect(mocks.enrollInCourse).toHaveBeenCalledWith(10);
    expect(mocks.notifyError).toHaveBeenCalledTimes(1);
    expect(mocks.notifyError).toHaveBeenCalledWith("تعذر إتمام التسجيل التلقائي");
  });

  it("does not trigger notify.error when auto-enroll returns 403 (already enrolled) and still syncs caches", async () => {
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    mocks.enrollInCourse.mockRejectedValueOnce({
      response: { status: 403, data: { message: "Already enrolled" } },
    });

    await renderPage();

    expect(mocks.enrollInCourse).toHaveBeenCalledWith(10);
    expect(mocks.notifyError).not.toHaveBeenCalled();
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.enrolled().queryKey,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: courseQueries.enrollmentStatus("10").queryKey,
    });
  });

  it("passes onRetry to ErrorState on transient failure and retries failed queries when clicked", async () => {
    mocks.getLesson.mockRejectedValueOnce({
      response: { status: 500 },
    });

    await renderPage();

    expect(mocks.errorStateProps.length).toBeGreaterThan(0);
    const lastProps = mocks.errorStateProps[mocks.errorStateProps.length - 1];
    expect(typeof lastProps.onRetry).toBe("function");

    const retryBtn = container
      .querySelectorAll("button")
      .find((b) => getTextContent(b).includes("إعادة المحاولة"));
    expect(retryBtn).toBeDefined();

    // Retry should succeed on the second attempt and render the lesson title
    mocks.getLesson.mockResolvedValueOnce(sampleLesson);
    await act(async () => {
      retryBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await flushPromises();
      await flushPromises();
    });

    expect(mocks.getLesson).toHaveBeenCalledTimes(2);
    expect(getTextContent(container)).toContain("الدرس الأول");
  });

  it("renders a specific invalid-URL state and skips all lesson/course queries when lessonId is NaN", async () => {
    mocks.params = { courseId: "10", lessonId: "not-a-number" };

    await renderPage();

    expect(mocks.getCourseById).not.toHaveBeenCalled();
    expect(mocks.getLesson).not.toHaveBeenCalled();
    expect(mocks.getLessonProgress).not.toHaveBeenCalled();
    expect(mocks.getLessonTask).not.toHaveBeenCalled();
    expect(mocks.getCourseProgressSummary).not.toHaveBeenCalled();
    expect(mocks.enrollInCourse).not.toHaveBeenCalled();

    expect(getTextContent(container)).toContain("رابط الدرس غير صالح");
    const lastProps = mocks.errorStateProps[mocks.errorStateProps.length - 1];
    expect(lastProps?.onRetry).toBeUndefined();
    const backLink = container.querySelector("a");
    expect(backLink?.getAttribute("href")).toBe("/courses/10");
  });

  it.each(["0", "-5", "1.5"])(
    "treats non-positive or fractional lessonId (%s) as invalid URL without querying",
    async (badId) => {
      mocks.params = { courseId: "10", lessonId: badId };

      await renderPage();

      expect(mocks.getCourseById).not.toHaveBeenCalled();
      expect(mocks.getLesson).not.toHaveBeenCalled();
      expect(getTextContent(container)).toContain("رابط الدرس غير صالح");
    },
  );

  it("renders forbidden message without retry button when getLesson returns 403", async () => {
    mocks.getLesson.mockRejectedValueOnce({
      response: { status: 403 },
    });

    await renderPage();

    const lastProps = mocks.errorStateProps[mocks.errorStateProps.length - 1];
    expect(lastProps?.onRetry).toBeUndefined();
    expect(getTextContent(container)).toContain("العودة لصفحة الكورس للاشتراك");
    const retryBtn = container
      .querySelectorAll("button")
      .find((b) => getTextContent(b).includes("إعادة المحاولة"));
    expect(retryBtn).toBeUndefined();
  });

  it("passes progressData.last_position as initialPosition to VideoPlayer", async () => {
    mocks.getLessonProgress.mockResolvedValueOnce({
      watched_percent: 45,
      completed: false,
      last_position: 135,
    });

    await renderPage();

    expect(mocks.videoPlayerProps).not.toBeNull();
    expect(mocks.videoPlayerProps?.initialPosition).toBe(135);
  });

  it("awaits saveLessonProgress before unlocking Next lesson button on video completion", async () => {
    mocks.getCourseById.mockResolvedValueOnce({
      ...sampleCourse,
      sections: [
        {
          id: 1,
          title: "المقدمة",
          order: 1,
          lessons: [
            sampleCourse.sections[0].lessons[0],
            {
              id: 21,
              title: "الدرس الثاني",
              duration: "5:00",
              is_preview: false,
              video_id: "vid-21",
              order: 2,
              is_published: true,
            },
          ],
        },
      ],
    });

    let resolveSave!: (val: unknown) => void;
    mocks.saveLessonProgress.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveSave = resolve;
        }),
    );

    await renderPage();

    // Initially locked
    const getNextLink = () =>
      container.querySelectorAll("a").find((a) => getTextContent(a).includes("التالي"));
    expect(getNextLink()).toBeUndefined();

    // Trigger onComplete — must NOT unlock while saveLessonProgress is still pending
    const onComplete = mocks.videoPlayerProps?.onComplete as () => Promise<void>;
    let completePromise: Promise<void>;
    await act(async () => {
      completePromise = onComplete();
      await flushPromises();
    });

    expect(mocks.saveLessonProgress).toHaveBeenCalledTimes(1);
    expect(getNextLink()).toBeUndefined();

    // Now resolve saveLessonProgress -> Next link unlocks
    await act(async () => {
      resolveSave({ watched_percent: 100, completed: true, task_unlocked: true });
      await completePromise!;
      await flushPromises();
    });

    expect(getNextLink()?.getAttribute("href")).toBe("/courses/10/lessons/21");
  });

  it("invalidates inProgressLessons, lessonTask, courseSummary, and studentHomeQueries.stats on complete and progress", async () => {
    mocks.saveLessonProgress.mockResolvedValue({
      watched_percent: 100,
      completed: true,
      task_unlocked: true,
    });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    await renderPage();
    invalidateSpy.mockClear();

    const onProgress = mocks.videoPlayerProps?.onProgress as (p: number, pos: number) => void;
    await act(async () => {
      onProgress(85, 120);
      await flushPromises();
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.inProgressLessons().queryKey,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.lessonTask(20).queryKey,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.courseSummary("10").queryKey,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentHomeQueries.stats().queryKey,
    });

    invalidateSpy.mockClear();

    const onComplete = mocks.videoPlayerProps?.onComplete as () => Promise<void>;
    await act(async () => {
      await onComplete();
      await flushPromises();
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.inProgressLessons().queryKey,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.lessonTask(20).queryKey,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.courseSummary("10").queryKey,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentHomeQueries.stats().queryKey,
    });
  });

  it("does not refetch lessonTask on intermediate progress updates when task is not unlocked", async () => {
    mocks.saveLessonProgress.mockResolvedValue({
      watched_percent: 25,
      completed: false,
      task_unlocked: false,
    });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    await renderPage();
    invalidateSpy.mockClear();

    const onProgress = mocks.videoPlayerProps?.onProgress as (p: number, pos: number) => void;
    await act(async () => {
      onProgress(25, 45);
      await flushPromises();
    });

    expect(invalidateSpy).not.toHaveBeenCalledWith({
      queryKey: studentCourseQueries.lessonTask(20).queryKey,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: studentCourseQueries.lessonProgress(20).queryKey,
      refetchType: "none",
    });
  });

  it("renders prev/next lesson navigation buttons with at least 44px touch target", async () => {
    mocks.params = { courseId: "10", lessonId: "21" };
    mocks.getCourseById.mockResolvedValueOnce({
      ...sampleCourse,
      sections: [
        {
          id: 1,
          title: "المقدمة",
          order: 1,
          lessons: [
            sampleCourse.sections[0].lessons[0],
            {
              id: 21,
              title: "الدرس الثاني",
              duration: "5:00",
              is_preview: false,
              video_id: "vid-21",
              order: 2,
              is_published: true,
            },
            {
              id: 22,
              title: "الدرس الثالث",
              duration: "5:00",
              is_preview: false,
              video_id: "vid-22",
              order: 3,
              is_published: true,
            },
          ],
        },
      ],
    });
    mocks.getLesson.mockResolvedValueOnce({ ...sampleLesson, id: 21 });

    await renderPage();

    const prevLink = container
      .querySelectorAll("a")
      .find((a) => getTextContent(a).includes("السابق"));
    const nextLockedBtn = container
      .querySelectorAll("button")
      .find((b) => getTextContent(b).includes("التالي"));

    const prevClass = prevLink?.getAttribute("class") || prevLink?.className || "";
    const nextClass = nextLockedBtn?.getAttribute("class") || nextLockedBtn?.className || "";
    expect(prevClass).toContain("min-h-[44px]");
    expect(nextClass).toContain("min-h-[44px]");
  });

  it("renders breadcrumb with كورساتي, course title, and current section title", async () => {
    await renderPage();

    const breadcrumb = container
      .querySelectorAll("nav")
      .find((nav) => nav.getAttribute("aria-label") === "مسار التنقل");
    expect(breadcrumb).toBeDefined();

    const breadcrumbText = getTextContent(breadcrumb!);
    expect(breadcrumbText).toContain("كورساتي");
    expect(breadcrumbText).toContain("كورس Next.js المجاني");
    expect(breadcrumbText).toContain("المقدمة");

    const links = breadcrumb!.querySelectorAll("a");
    expect(links[0]?.getAttribute("href")).toBe("/dashboard/courses");
    expect(links[1]?.getAttribute("href")).toBe("/courses/10");
  });

  it("toggles desktop sidebar panel visibility and updates aria-expanded and label", async () => {
    await renderPage();

    const getToggleBtn = () =>
      container
        .querySelectorAll("button")
        .find((b) => b.getAttribute("aria-controls") === "lesson-syllabus-panel");

    const panel = container
      .querySelectorAll("div")
      .find(
        (d) =>
          d.getAttribute("id") === "lesson-syllabus-panel" ||
          (d as unknown as { id?: string }).id === "lesson-syllabus-panel",
      );

    expect(panel).toBeDefined();
    expect(getToggleBtn()).toBeDefined();
    expect(getToggleBtn()!.getAttribute("aria-expanded")).toBe("true");
    expect(getTextContent(getToggleBtn()!)).toContain("إخفاء الفهرس");
    expect(panel!.getAttribute("class") || panel!.className).toContain("lg:w-80");

    await act(async () => {
      getToggleBtn()!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });

    expect(getToggleBtn()!.getAttribute("aria-expanded")).toBe("false");
    expect(getTextContent(getToggleBtn()!)).toContain("إظهار الفهرس");
    expect(panel!.getAttribute("class") || panel!.className).toContain("lg:hidden");

    await act(async () => {
      getToggleBtn()!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });

    expect(getToggleBtn()!.getAttribute("aria-expanded")).toBe("true");
    expect(getTextContent(getToggleBtn()!)).toContain("إخفاء الفهرس");
    expect(panel!.getAttribute("class") || panel!.className).toContain("lg:w-80");
  });
});
