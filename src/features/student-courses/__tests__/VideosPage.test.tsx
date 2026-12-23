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
  private _value = "";
  private _textContent: string | null = "";

  get value() {
    return this._value;
  }

  set value(val: string) {
    this._value = String(val);
  }

  get options(): FakeElement[] {
    return this.querySelectorAll("option");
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

  getAttributeNames() {
    return Array.from(this.attributes.keys());
  }

  get children(): FakeElement[] {
    return this.childNodes.filter((n): n is FakeElement => n instanceof FakeElement);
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

const mockGetCourseDetail = vi.fn();
const mockGetCourseSummary = vi.fn();
const mockGetMyCourses = vi.fn();

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("course=10"),
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock("../api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api")>();
  return {
    ...actual,
    getMyCourses: (...args: unknown[]) => mockGetMyCourses(...args),
    getCourseProgressSummary: (...args: unknown[]) => mockGetCourseSummary(...args),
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

vi.mock("@/features/student-courses", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/features/student-courses")>();
  return {
    ...actual,
    CourseFilterDropdown: () => React.createElement("div", { "data-testid": "course-filter" }),
  };
});

import VideosPage from "@/app/(student)/dashboard/videos/page";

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
        title: "المقدمة",
        order: 1,
        lessons: [{ id: 101, title: "درس تمهيدي", order: 1 }],
      },
      {
        id: 2,
        title: "الأساسيات",
        order: 2,
        lessons: [
          { id: 102, title: "المكونات", order: 1 },
          { id: 103, title: "الحالة والخصائص", order: 2 },
        ],
      },
    ],
  });

  // Section 1 is fully complete (1/1); Section 2 is incomplete (1/2) -> Section 2 defaults open
  mockGetCourseSummary.mockResolvedValue({
    total_lessons: 3,
    completed_count: 2,
    completed_lesson_ids: [101, 102],
    percent: 67,
    course_complete: false,
  });
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
});

async function renderPage() {
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <VideosPage />
      </QueryClientProvider>,
    );
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 10));
  });
}

describe("VideosPage", () => {
  it("renders sections as accessible accordions defaulting open to the first incomplete section", async () => {
    await renderPage();

    const sectionButtons = container
      .querySelectorAll("button")
      .filter((b) => b.getAttribute("id")?.startsWith("section-header-"));

    expect(sectionButtons).toHaveLength(2);

    const introBtn = sectionButtons.find((b) => b.textContent.includes("المقدمة"))!;
    const basicsBtn = sectionButtons.find((b) => b.textContent.includes("الأساسيات"))!;

    expect(introBtn.getAttribute("aria-expanded")).toBe("false");
    expect(introBtn.getAttribute("aria-controls")).toBeNull();
    expect(introBtn.textContent).toContain("1/1");

    expect(basicsBtn.getAttribute("aria-expanded")).toBe("true");
    expect(basicsBtn.getAttribute("aria-controls")).toBe("section-panel-2");
    expect(basicsBtn.textContent).toContain("1/2");

    // Incomplete section lessons are visible; completed section lessons are collapsed
    expect(container.textContent).toContain("المكونات");
    expect(container.textContent).toContain("الحالة والخصائص");
    expect(container.textContent).not.toContain("درس تمهيدي");

    // Progress bars present with correct aria-valuenow
    const progressBars = container
      .querySelectorAll("div")
      .filter((d) => d.getAttribute("role") === "progressbar");
    expect(progressBars).toHaveLength(2);
    expect(progressBars[0]!.getAttribute("aria-valuenow")).toBe("100");
    expect(progressBars[1]!.getAttribute("aria-valuenow")).toBe("50");
  });

  it("toggles section visibility on click and enforces min-h-[44px] touch targets", async () => {
    await renderPage();

    const sectionButtons = container
      .querySelectorAll("button")
      .filter((b) => b.getAttribute("id")?.startsWith("section-header-"));

    const introBtn = sectionButtons.find((b) => b.textContent.includes("المقدمة"))!;
    const basicsBtn = sectionButtons.find((b) => b.textContent.includes("الأساسيات"))!;

    for (const btn of sectionButtons) {
      expect(btn.className).toContain("min-h-[44px]");
    }

    const browseLink = container
      .querySelectorAll("a")
      .find((a) => a.textContent.includes("تصفّح الكورسات"));
    expect(browseLink).toBeDefined();
    expect(browseLink!.className).toContain("min-h-[44px]");

    const lessonLinks = container
      .querySelectorAll("a")
      .filter((a) => a.textContent.includes("مشاهدة") || a.textContent.includes("مراجعة"));
    expect(lessonLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of lessonLinks) {
      expect(link.className).toContain("min-h-[44px]");
    }

    // Expand intro section
    await act(async () => {
      introBtn.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    expect(introBtn.getAttribute("aria-expanded")).toBe("true");
    expect(container.textContent).toContain("درس تمهيدي");

    // Collapse basics section
    await act(async () => {
      basicsBtn.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    expect(basicsBtn.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain("الحالة والخصائص");
  });

  it("defaults to opening the first section when all sections are complete", async () => {
    mockGetCourseSummary.mockResolvedValue({
      total_lessons: 3,
      completed_count: 3,
      completed_lesson_ids: [101, 102, 103],
      percent: 100,
      course_complete: true,
    });

    await renderPage();

    const sectionButtons = container
      .querySelectorAll("button")
      .filter((b) => b.getAttribute("id")?.startsWith("section-header-"));

    const introBtn = sectionButtons.find((b) => b.textContent.includes("المقدمة"))!;
    const basicsBtn = sectionButtons.find((b) => b.textContent.includes("الأساسيات"))!;

    expect(introBtn.getAttribute("aria-expanded")).toBe("true");
    expect(basicsBtn.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).toContain("درس تمهيدي");
  });
});
