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
const mockNotifyError = vi.fn();

vi.mock("../api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api")>();
  return {
    ...actual,
    submitLessonTask: (...args: unknown[]) => mockSubmitLessonTask(...args),
  };
});

vi.mock("@/components/ui/sonner", () => ({
  notify: {
    error: (...args: unknown[]) => mockNotifyError(...args),
    success: vi.fn(),
  },
}));

import { TaskSection } from "../components/player/TaskSection";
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
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
});

function renderWithClient(ui: React.ReactNode) {
  return act(async () => {
    root.render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
  });
}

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

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 1,
    task_id: 1,
    pass_percentage: 70,
    max_attempts: 3,
    attempts_used: 0,
    attempts_remaining: 3,
    cooldown_remaining_minutes: 0,
    already_passed: false,
    questions: [
      {
        id: 101,
        type: "mcq",
        text: "ما هو TypeScript؟",
        options: ["لغة برمجة", "قاعدة بيانات"],
      },
    ],
    ...overrides,
  };
}

describe("TaskSection", () => {
  it("renders a textarea with aria-label for open questions and submits its value", async () => {
    const openTask = makeTask({
      questions: [
        {
          id: 202,
          type: "open",
          text: "اشرح فائدة React Query",
        },
      ],
    });

    mockSubmitLessonTask.mockResolvedValueOnce({
      score: 100,
      passed: true,
      pass_score: 70,
      results: {
        "202": { correct: true, your_answer: "إدارة الكاش" },
      },
    } satisfies TaskResult);

    await renderWithClient(<TaskSection task={openTask} lessonId={55} />);

    const textarea = container.querySelector("textarea");
    expect(textarea).not.toBeNull();
    expect(textarea?.getAttribute("aria-label")).toContain("اشرح فائدة React Query");

    await act(async () => {
      setInputValue(textarea!, "إدارة الكاش");
    });

    const submitBtn = container
      .querySelectorAll("button")
      .find((b) => b.textContent.includes("إرسال الإجابات"));
    expect(submitBtn).toBeDefined();
    expect(submitBtn!.disabled).toBe(false);

    await act(async () => {
      submitBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });

    expect(mockSubmitLessonTask).toHaveBeenCalledTimes(1);
    expect(mockSubmitLessonTask).toHaveBeenCalledWith(55, { "202": "إدارة الكاش" });
  });

  it("prevents double submission while request is in-flight and invalidates required queries on success", async () => {
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    let resolveSubmit!: (val: TaskResult) => void;
    mockSubmitLessonTask.mockImplementation(
      () =>
        new Promise<TaskResult>((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    const task = makeTask();
    await renderWithClient(<TaskSection task={task} lessonId={77} courseId={12} />);

    const radio = container.querySelector("input");
    expect(radio).not.toBeNull();

    await act(async () => {
      setRadioChecked(radio!);
    });

    const submitBtn = container
      .querySelectorAll("button")
      .find((b) => b.textContent.includes("إرسال الإجابات"));
    expect(submitBtn).toBeDefined();
    expect(submitBtn!.disabled).toBe(false);

    await act(async () => {
      submitBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
      submitBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });

    expect(mockSubmitLessonTask).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveSubmit({
        score: 100,
        passed: true,
        pass_score: 70,
        attempts_used: 1,
        attempts_remaining: 2,
        results: { "101": { correct: true, your_answer: "لغة برمجة" } },
      });
    });

    const invalidatedKeys = invalidateSpy.mock.calls.map((c) => JSON.stringify(c[0]?.queryKey));
    expect(invalidatedKeys).toContain(JSON.stringify(studentCourseQueries.lessonTask(77).queryKey));
    expect(invalidatedKeys).toContain(
      JSON.stringify(studentCourseQueries.lessonProgress(77).queryKey),
    );
    expect(invalidatedKeys).toContain(JSON.stringify(studentCourseQueries.enrolled().queryKey));
    expect(invalidatedKeys).toContain(JSON.stringify(studentHomeQueries.stats().queryKey));
    expect(invalidatedKeys).toContain(
      JSON.stringify(studentCourseQueries.completedLessons(12).queryKey),
    );
    expect(invalidatedKeys).toContain(
      JSON.stringify(studentCourseQueries.courseSummary(12).queryKey),
    );
  });

  it("initializes attempts_used, shows already_passed state, and blocks submit during cooldown", async () => {
    const passedTask = makeTask({ already_passed: true, attempts_used: 2 });
    await renderWithClient(<TaskSection task={passedTask} lessonId={88} />);
    expect(container.textContent).toContain("اجتزت");
    expect(
      container.querySelectorAll("button").some((b) => b.textContent.includes("إرسال الإجابات")),
    ).toBe(false);

    const cooldownTask = makeTask({
      already_passed: false,
      attempts_used: 1,
      cooldown_remaining_minutes: 15,
    });
    await renderWithClient(<TaskSection task={cooldownTask} lessonId={89} />);
    expect(container.textContent).toContain("15");
    const submitBtn = container
      .querySelectorAll("button")
      .find((b) => b.textContent.includes("إرسال الإجابات"));
    expect(submitBtn?.disabled).toBe(true);
  });
});
