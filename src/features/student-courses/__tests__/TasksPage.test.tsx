import React, { act } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.hoisted(() => {
  const noop = () => {};
  const doc = {
    createElement: () => ({ setAttribute: noop, appendChild: noop, style: {} }),
    createTextNode: () => ({}),
    getElementsByTagName: () => [{ appendChild: noop }],
    documentElement: { dataset: {}, removeAttribute: noop },
    location: { href: "http://localhost/" },
    oninput: null,
    onchange: null,
    onclick: null,
  };
  (globalThis as Record<string, unknown>).document = doc;
  (globalThis as Record<string, unknown>).window = {
    document: doc,
    location: { href: "http://localhost/" },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  };
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: () => null,
    setItem: noop,
    removeItem: noop,
  };
});

import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Task, TaskResult } from "../types";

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
    let current: FakeNode | null = this;
    while (current) {
      event.currentTarget = current;
      const set = current.listeners.get(event.type);
      if (set) {
        for (const fn of set) fn(event);
      }
      if (!event.bubbles || event.cancelBubble) break;
      current = current.parentNode;
    }
    return !event.defaultPrevented;
  }
}

class FakeElement extends FakeNode {
  tagName: string;
  style: Record<string, string> = {};
  attributes = new Map<string, string>();
  className = "";
  disabled = false;
  type = "";
  name = "";
  private _value = "";
  defaultValue = "";
  private _checked = false;
  defaultChecked = false;
  rows = 3;
  private _textContent: string | null = "";

  get value() {
    return this._value;
  }

  set value(val: string) {
    this._value = String(val);
  }

  get checked() {
    return this._checked;
  }

  set checked(val: boolean) {
    this._checked = Boolean(val);
  }

  constructor(tagName: string, ownerDocument: FakeDocument) {
    super(1, tagName.toUpperCase(), ownerDocument);
    this.tagName = tagName.toUpperCase();
  }

  get textContent(): string {
    if (this.childNodes.length === 0) return this._textContent ?? "";
    return this.childNodes
      .map((c) => {
        if (c instanceof FakeElement) return c.textContent;
        return (c as unknown as { nodeValue?: string }).nodeValue ?? "";
      })
      .join("");
  }

  set textContent(val: string | null) {
    this._textContent = val;
    this.childNodes = [];
  }

  setAttribute(name: string, value: string) {
    this.attributes.set(name, String(value));
    if (name === "class") this.className = String(value);
    if (name === "disabled") this.disabled = true;
  }

  removeAttribute(name: string) {
    this.attributes.delete(name);
    if (name === "disabled") this.disabled = false;
  }

  getAttribute(name: string) {
    if (name === "class") return this.className || null;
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
  oninput = null;
  onchange = null;
  onclick = null;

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

  querySelectorAll(selector: string): FakeElement[] {
    return this.body.querySelectorAll(selector);
  }
}

const mockSubmitLessonTask = vi.fn();
const mockGetLessonTask = vi.fn();
const mockGetCourseDetail = vi.fn();
const mockGetCourseSummary = vi.fn();
const mockGetMyCourses = vi.fn();
const mockNotifyError = vi.fn();

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("course=10"),
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock("@/components/ui/sonner", () => ({
  notify: {
    error: (...args: unknown[]) => mockNotifyError(...args),
    success: vi.fn(),
  },
}));

vi.mock("../api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api")>();
  return {
    ...actual,
    getMyCourses: (...args: unknown[]) => mockGetMyCourses(...args),
    getCourseProgressSummary: (...args: unknown[]) => mockGetCourseSummary(...args),
    getLessonTask: (...args: unknown[]) => mockGetLessonTask(...args),
    submitLessonTask: (...args: unknown[]) => mockSubmitLessonTask(...args),
  };
});

vi.mock("@/features/courses", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/features/courses")>();
  return {
    ...actual,
    courseQueries: {
      ...actual.courseQueries,
      detail: (id: string) => ({
        queryKey: ["courses", "detail", id] as const,
        queryFn: () => mockGetCourseDetail(id),
      }),
    },
  };
});

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => React.createElement("a", { href, ...props }, children),
}));

import TasksPage from "@/app/(student)/dashboard/tasks/page";
import { studentCourseQueries } from "../queries/studentCourses.queries";
import { studentHomeQueries } from "@/features/student-home";

let fakeDoc: FakeDocument;
let container: FakeElement;
let root: Root;
let queryClient: QueryClient;

beforeAll(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

beforeEach(() => {
  fakeDoc = new FakeDocument();
  const fakeWindow = {
    document: fakeDoc,
    navigator: { userAgent: "node" },
    Event: FakeEvent,
    HTMLIFrameElement: FakeElement,
    HTMLElement: FakeElement,
    Element: FakeElement,
    Node: FakeNode,
  };
  (fakeDoc as unknown as { defaultView: typeof fakeWindow }).defaultView = fakeWindow;
  (globalThis as unknown as { document: FakeDocument }).document = fakeDoc;
  (globalThis as unknown as { window: typeof fakeWindow }).window = fakeWindow;
  (globalThis as unknown as { Event: typeof FakeEvent }).Event = FakeEvent;
  (globalThis as unknown as { Node: typeof FakeNode }).Node = FakeNode;
  (globalThis as unknown as { Element: typeof FakeElement }).Element = FakeElement;
  (globalThis as unknown as { HTMLElement: typeof FakeElement }).HTMLElement = FakeElement;
  (globalThis as unknown as { HTMLIFrameElement: typeof FakeElement }).HTMLIFrameElement =
    FakeElement;
  container = fakeDoc.createElement("div");
  fakeDoc.body.appendChild(container);
  root = createRoot(container as unknown as Element);
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  vi.clearAllMocks();

  mockGetMyCourses.mockResolvedValue([
    {
      id: 1,
      status: "approved",
      course_id: 10,
      course: { id: 10, title: "دورة React" },
    },
  ]);

  mockGetCourseDetail.mockResolvedValue({
    id: 10,
    title: "دورة React",
    sections: [
      {
        id: 1,
        title: "القسم الأول",
        order: 1,
        lessons: [
          { id: 101, title: "الدرس غير المكتمل مع مهمة", order: 1 },
          { id: 102, title: "الدرس المكتمل", order: 2 },
        ],
      },
    ],
  });

  // Note: lesson 101 is NOT in completed_lesson_ids (pending task!)
  mockGetCourseSummary.mockResolvedValue({
    total_lessons: 2,
    completed_count: 1,
    completed_lesson_ids: [102],
    percent: 50,
    course_complete: false,
  });
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
});

function setInputValue(el: FakeElement, val: string) {
  Object.getOwnPropertyDescriptor(FakeElement.prototype, "value")!.set!.call(el, val);
  el.dispatchEvent(new FakeEvent("input", { bubbles: true }));
  el.dispatchEvent(new FakeEvent("change", { bubbles: true }));
}

function setRadioChecked(el: FakeElement) {
  Object.getOwnPropertyDescriptor(FakeElement.prototype, "checked")!.set!.call(el, true);
  el.dispatchEvent(new FakeEvent("click", { bubbles: true }));
  el.dispatchEvent(new FakeEvent("change", { bubbles: true }));
}

async function renderPage() {
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <TasksPage />
      </QueryClientProvider>,
    );
  });
  // Flush microtasks for React Query promises
  await act(async () => {
    await new Promise((r) => setTimeout(r, 10));
  });
}

const sampleTask: Task = {
  id: 5,
  task_id: 5,
  pass_percentage: 70,
  max_attempts: 3,
  questions: [
    {
      id: "q1",
      type: "mcq",
      text: "سؤال اختيار",
      options: ["أ", "ب"],
    },
    {
      id: "q2",
      type: "true_false",
      text: "سؤال صح وخطأ",
    },
    {
      id: "q3",
      type: "open",
      text: "سؤال مقالي",
    },
  ],
};

describe("TasksPage & InlineTask", () => {
  it("shows pending/uncompleted lessons in /dashboard/tasks instead of filtering strictly by completed_lesson_ids", async () => {
    await renderPage();

    expect(container.textContent).toContain("الدرس غير المكتمل مع مهمة");
    expect(container.textContent).toContain("الدرس المكتمل");
  });

  it("enforces accessibility, RTL text-start, semantic tokens, and motion-reduce on InlineTask", async () => {
    mockGetLessonTask.mockResolvedValue(sampleTask);
    await renderPage();

    const accordionBtn = container
      .querySelectorAll("button")
      .find((b) => b.textContent.includes("عرض المهمة"));
    expect(accordionBtn).toBeDefined();
    expect(accordionBtn!.getAttribute("aria-expanded")).toBe("false");

    await act(async () => {
      accordionBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    // Check true_false radio uses sr-only, not hidden
    const radios = container.querySelectorAll("input").filter((i) => i.type === "radio");
    expect(radios.some((r) => r.className.split(/\s+/).includes("hidden"))).toBe(false);
    expect(radios.some((r) => r.className.split(/\s+/).includes("sr-only"))).toBe(true);

    // Check MCQ and true_false labels have min-h-[44px]
    const labels = container.querySelectorAll("label");
    expect(labels.length).toBeGreaterThanOrEqual(4);
    for (const label of labels) {
      expect(label.className).toContain("min-h-[44px]");
    }

    // Check open textarea has aria-label
    const textarea = container.querySelector("textarea");
    expect(textarea).not.toBeNull();
    expect(textarea!.getAttribute("aria-label")).toContain("سؤال مقالي");

    // Answer all questions and submit to check result banner a11y & semantic tokens
    mockSubmitLessonTask.mockResolvedValueOnce({
      score: 100,
      passed: true,
      pass_score: 70,
      attempts_remaining: 2,
      results: {
        q1: { correct: true, your_answer: "أ" },
        q2: { correct: true, your_answer: "صح" },
        q3: { correct: true, your_answer: "إجابة" },
      },
    } satisfies TaskResult);

    await act(async () => {
      setRadioChecked(radios[0]!);
      setRadioChecked(radios[2]!);
      setInputValue(textarea!, "إجابة");
    });

    const submitBtn = container
      .querySelectorAll("button")
      .find((b) => b.textContent.includes("تسليم المهمة"));
    await act(async () => {
      submitBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    const alertBanner = container
      .querySelectorAll("div")
      .find((d) => d.getAttribute("role") === "alert");
    expect(alertBanner).toBeDefined();
    expect(alertBanner!.getAttribute("aria-live")).toBe("polite");
    expect(alertBanner!.className).toContain("success");
    expect(alertBanner!.className).not.toContain("green-500");
  });

  it("prevents double-submit, notifies on error, and invalidates queries on success", async () => {
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    mockGetLessonTask.mockResolvedValue({
      ...sampleTask,
      questions: [{ id: "q1", type: "mcq", text: "سؤال", options: ["أ", "ب"] }],
    });

    await renderPage();

    const accordionBtn = container
      .querySelectorAll("button")
      .find((b) => b.textContent.includes("عرض المهمة"));
    await act(async () => {
      accordionBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    const radio = container.querySelector("input");
    await act(async () => {
      setRadioChecked(radio!);
    });

    // 1. Test error handling
    mockSubmitLessonTask.mockRejectedValueOnce({
      response: { data: { message: "خطأ في الخادم" } },
    });

    const submitBtn = container
      .querySelectorAll("button")
      .find((b) => b.textContent.includes("تسليم المهمة"));

    await act(async () => {
      submitBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    expect(mockNotifyError).toHaveBeenCalledWith("خطأ في الخادم");

    // 2. Test double-submit lock + query invalidation
    let resolveSubmit!: (val: TaskResult) => void;
    mockSubmitLessonTask.mockImplementation(
      () =>
        new Promise<TaskResult>((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    await act(async () => {
      submitBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
      submitBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });

    expect(mockSubmitLessonTask).toHaveBeenCalledTimes(2); // 1 error + 1 in-flight

    await act(async () => {
      resolveSubmit({
        score: 100,
        passed: true,
        pass_score: 70,
        attempts_remaining: 2,
        results: { q1: { correct: true, your_answer: "أ" } },
      });
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    const invalidatedKeys = invalidateSpy.mock.calls.map((c) => JSON.stringify(c[0]?.queryKey));
    expect(invalidatedKeys).toContain(
      JSON.stringify(studentCourseQueries.lessonTask(101).queryKey),
    );
    expect(invalidatedKeys).toContain(
      JSON.stringify(studentCourseQueries.completedLessons(10).queryKey),
    );
    expect(invalidatedKeys).toContain(
      JSON.stringify(studentCourseQueries.courseSummary(10).queryKey),
    );
    expect(invalidatedKeys).toContain(JSON.stringify(studentHomeQueries.stats().queryKey));
  });

  it("filters tasks by status (لم تُنجز، تحتاج إعادة، مكتملة) and resets to الكل", async () => {
    mockGetCourseDetail.mockResolvedValue({
      id: 10,
      title: "دورة React",
      sections: [
        {
          id: 1,
          title: "القسم الأول",
          order: 1,
          lessons: [
            { id: 201, title: "درس لم يبدأ", order: 1 },
            { id: 202, title: "درس يحتاج إعادة", order: 2 },
            { id: 203, title: "درس مكتمل بنجاح", order: 3 },
          ],
        },
      ],
    });

    queryClient.setQueryData(studentHomeQueries.stats().queryKey, {
      stats: {
        enrolled_courses: 1,
        completed_lessons: 1,
        learning_hours: 1,
        completed_courses: 0,
        streak: 1,
      },
      pass_rate: 50,
      exam_results: [
        {
          attempt_id: 1,
          lesson_id: 202,
          course_id: 10,
          lesson_number: 2,
          lesson: "درس يحتاج إعادة",
          course: "React",
          score: 40,
          passed: false,
          date: "2026/12/20",
        },
        {
          attempt_id: 2,
          lesson_id: 203,
          course_id: 10,
          lesson_number: 3,
          lesson: "درس مكتمل بنجاح",
          course: "React",
          score: 90,
          passed: true,
          date: "2026/12/21",
        },
      ],
    });

    await renderPage();

    const filterGroup = container
      .querySelectorAll("div")
      .find((d) => d.getAttribute("role") === "group");
    expect(filterGroup).toBeDefined();
    expect(filterGroup!.getAttribute("aria-label")).toBe("تصفية المهام حسب الحالة");

    const findFilterBtn = (label: string) =>
      filterGroup!.querySelectorAll("button").find((b) => b.textContent.includes(label));

    const allBtn = findFilterBtn("الكل");
    const pendingBtn = findFilterBtn("لم تُنجز");
    const failedBtn = findFilterBtn("تحتاج إعادة");
    const passedBtn = findFilterBtn("مكتملة");

    expect(allBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(allBtn?.textContent).toContain("3");
    expect(pendingBtn?.textContent).toContain("1");
    expect(failedBtn?.textContent).toContain("1");
    expect(passedBtn?.textContent).toContain("1");

    // 1. Filter: لم تُنجز
    await act(async () => {
      pendingBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    expect(pendingBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(allBtn?.getAttribute("aria-pressed")).toBe("false");
    expect(container.textContent).toContain("درس لم يبدأ");
    expect(container.textContent).not.toContain("درس يحتاج إعادة");
    expect(container.textContent).not.toContain("درس مكتمل بنجاح");

    // 2. Filter: تحتاج إعادة
    await act(async () => {
      failedBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    expect(failedBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(container.textContent).not.toContain("درس لم يبدأ");
    expect(container.textContent).toContain("درس يحتاج إعادة");
    expect(container.textContent).not.toContain("درس مكتمل بنجاح");

    // 3. Filter: مكتملة
    await act(async () => {
      passedBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    expect(passedBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(container.textContent).not.toContain("درس لم يبدأ");
    expect(container.textContent).not.toContain("درس يحتاج إعادة");
    expect(container.textContent).toContain("درس مكتمل بنجاح");

    // 4. Reset back to الكل
    await act(async () => {
      allBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    expect(allBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(container.textContent).toContain("درس لم يبدأ");
    expect(container.textContent).toContain("درس يحتاج إعادة");
    expect(container.textContent).toContain("درس مكتمل بنجاح");
  });

  it("shows empty state with reset button when no tasks match selected filter", async () => {
    await renderPage();

    const filterGroup = container
      .querySelectorAll("div")
      .find((d) => d.getAttribute("role") === "group");
    const failedBtn = filterGroup!
      .querySelectorAll("button")
      .find((b) => b.textContent.includes("تحتاج إعادة"));

    await act(async () => {
      failedBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });

    expect(container.textContent).toContain("لا توجد مهام مطابقة للتصفية الحالية");

    const resetBtn = container
      .querySelectorAll("button")
      .find((b) => b.textContent.includes("عرض كل المهام"));
    expect(resetBtn).toBeDefined();

    await act(async () => {
      resetBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });

    expect(container.textContent).toContain("الدرس غير المكتمل مع مهمة");
    expect(container.textContent).toContain("الدرس المكتمل");
  });
});
