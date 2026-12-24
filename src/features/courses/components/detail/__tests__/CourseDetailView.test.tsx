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
    const bubble = (start: FakeNode) => {
      let current: FakeNode | null = start;
      while (current) {
        event.currentTarget = current;
        const set = current.listeners.get(event.type);
        if (set) {
          for (const fn of set) fn(event);
        }
        if (!event.bubbles || event.cancelBubble) break;
        current = current.parentNode;
      }
    };
    bubble(this);
    return !event.defaultPrevented;
  }
}

class FakeElement extends FakeNode {
  tagName: string;
  style: Record<string, string> = {};
  attributes = new Map<string, string>();
  className = "";
  textContent: string | null = "";
  disabled = false;
  type = "";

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
    const results: FakeElement[] = [];
    const matchAttr = selector.match(/^\[([^=\]]+)="([^"]+)"\]$/);
    const targetTag = matchAttr ? null : selector.toUpperCase();

    for (const child of this.childNodes) {
      if (child instanceof FakeElement) {
        const matches = matchAttr
          ? child.getAttribute(matchAttr[1]) === matchAttr[2]
          : child.tagName === targetTag;
        if (matches) results.push(child);
        results.push(...child.querySelectorAll(selector));
      }
    }
    return results;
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

const getTextContent = (node: FakeNode): string => {
  const own =
    (node as unknown as { nodeValue?: string | null; textContent?: string | null }).nodeValue ??
    (node as unknown as { textContent?: string | null }).textContent ??
    "";
  return String(own) + node.childNodes.map(getTextContent).join("");
};

// --- Boundary Mocks ---
const authState = vi.hoisted(() => ({
  isAuthenticated: true,
  user: { id: 10, name: "Student", email: "student@test.local", role: "student" as const },
}));

const mockApiGet = vi.hoisted(() => vi.fn());
const mockApiPost = vi.hoisted(() => vi.fn());

vi.mock("@/features/auth", () => ({
  useCurrentUser: () => authState,
}));

vi.mock("@/lib/api", () => ({
  default: {
    get: mockApiGet,
    post: mockApiPost,
  },
}));

vi.mock("@/components/landing/Navbar", () => ({
  default: function MockNavbar() {
    return React.createElement("nav", { "data-testid": "navbar" });
  },
}));

vi.mock("@/components/landing/Footer", () => ({
  default: function MockFooter() {
    return React.createElement("footer", { "data-testid": "footer" });
  },
}));

vi.mock("next/link", () => ({
  default: function MockLink({
    href,
    children,
    ...rest
  }: {
    href: string;
    children?: React.ReactNode;
    [key: string]: unknown;
  }) {
    return React.createElement("a", { href, ...rest }, children);
  },
}));

vi.mock("next/image", () => ({
  default: function MockImage({ src, alt }: { src: string; alt: string }) {
    return React.createElement("img", { src, alt });
  },
}));

import CourseDetailView from "../CourseDetailView";

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const samplePaidCourse = {
  id: 42,
  title: "كورس معمارية الويب المتقدمة",
  description: "شرح عملي لأنماط التصميم الحديثة",
  price: 199,
  is_public: false,
  level: "intermediate",
  status: "published",
  total_duration: 180,
  rating: 4.8,
  reviews_count: 12,
  students_count: 85,
  instructor_name: "أحمد",
  what_you_learn: ["بناء الأنظمة"],
  requirements: ["أساسيات TypeScript"],
  target_audience: ["المطورون"],
  sections: [
    {
      id: 1,
      title: "المقدمة",
      order: 1,
      lessons: [
        {
          id: 101,
          title: "الدرس الأول",
          duration: 600,
          is_preview: false,
          order: 1,
        },
      ],
    },
  ],
};

describe("CourseDetailView", () => {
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
    authState.isAuthenticated = true;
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

  const renderView = async (courseId = "42") => {
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <CourseDetailView courseId={courseId} />
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      await flushPromises();
      await flushPromises();
    });
  };

  it("surfaces an error and retry action instead of defaulting enrolled=false when enrollmentQuery fails", async () => {
    mockApiGet.mockImplementation((url: string) => {
      if (url === "/courses/42") {
        return Promise.resolve({ data: samplePaidCourse });
      }
      if (url === "/courses/42/enrollment") {
        return Promise.reject(new Error("Enrollment check failed"));
      }
      if (url === "/courses/42/reviews") {
        return Promise.resolve({
          data: {
            data: [],
            meta: { average_rating: 0, total_reviews: 0, current_page: 1, last_page: 1 },
          },
        });
      }
      return Promise.reject(new Error(`Unexpected GET ${url}`));
    });

    await renderView("42");

    const text = getTextContent(container);
    expect(text).not.toContain("طلب التسجيل في الكورس");

    const alert = container.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(getTextContent(alert!)).toContain("تعذر التحقق من حالة التسجيل");

    const retryButton = container
      .querySelectorAll("button")
      .find((btn) => getTextContent(btn).includes("إعادة المحاولة"));
    expect(retryButton).toBeDefined();
  });

  it("recovers into the enrolled state when the user retries after an enrollment check failure", async () => {
    let enrollmentAttempts = 0;
    mockApiGet.mockImplementation((url: string) => {
      if (url === "/courses/42") {
        return Promise.resolve({ data: samplePaidCourse });
      }
      if (url === "/courses/42/enrollment") {
        enrollmentAttempts += 1;
        if (enrollmentAttempts === 1) {
          return Promise.reject(new Error("Temporary network error"));
        }
        return Promise.resolve({ data: { enrolled: true, status: "approved" } });
      }
      if (url === "/courses/42/reviews") {
        return Promise.resolve({
          data: {
            data: [],
            meta: { average_rating: 0, total_reviews: 0, current_page: 1, last_page: 1 },
          },
        });
      }
      return Promise.reject(new Error(`Unexpected GET ${url}`));
    });

    await renderView("42");

    const retryButton = container
      .querySelectorAll("button")
      .find((btn) => getTextContent(btn).includes("إعادة المحاولة"));
    expect(retryButton).toBeDefined();

    await act(async () => {
      retryButton!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await flushPromises();
      await flushPromises();
    });

    expect(enrollmentAttempts).toBe(2);
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(getTextContent(container)).toContain("أنت مسجّل في هذا الكورس ومقبول");
    expect(getTextContent(container)).toContain("تابع التعلم");
  });

  it("renders guest CTA without calling enrollment endpoint when unauthenticated", async () => {
    authState.isAuthenticated = false;
    mockApiGet.mockImplementation((url: string) => {
      if (url === "/courses/42") {
        return Promise.resolve({ data: samplePaidCourse });
      }
      if (url === "/courses/42/reviews") {
        return Promise.resolve({
          data: {
            data: [],
            meta: { average_rating: 0, total_reviews: 0, current_page: 1, last_page: 1 },
          },
        });
      }
      return Promise.reject(new Error(`Unexpected GET ${url}`));
    });

    await renderView("42");

    expect(mockApiGet).not.toHaveBeenCalledWith("/courses/42/enrollment");
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(getTextContent(container)).toContain("سجّل وابدأ الآن");
  });

  it("passes computed isFree (price=0, is_public=false) to CourseReviewsSection so authenticated users can review", async () => {
    const freeByPriceCourse = {
      ...samplePaidCourse,
      price: 0,
      is_public: false,
    };
    mockApiGet.mockImplementation((url: string) => {
      if (url === "/courses/42") {
        return Promise.resolve({ data: freeByPriceCourse });
      }
      if (url === "/courses/42/enrollment") {
        return Promise.resolve({ data: { enrolled: false, status: null } });
      }
      if (url === "/courses/42/reviews") {
        return Promise.resolve({
          data: {
            data: [],
            meta: { average_rating: 0, total_reviews: 0, current_page: 1, last_page: 1 },
          },
        });
      }
      return Promise.reject(new Error(`Unexpected GET ${url}`));
    });

    await renderView("42");

    expect(getTextContent(container)).toContain("أضف أو حدّث تقييمك");
  });

  it("renders a stable #curriculum target and scrolls to it on async load when hash is #curriculum", async () => {
    const scrollIntoView = vi.fn();
    const docWithId = doc as unknown as {
      getElementById?: (id: string) => FakeElement | null;
    };
    const origGetById = docWithId.getElementById;
    docWithId.getElementById = (id: string) => {
      const found = container.querySelector(`[id="${id}"]`);
      if (found) {
        (found as unknown as { scrollIntoView: typeof scrollIntoView }).scrollIntoView =
          scrollIntoView;
      }
      return found;
    };

    const winWithLoc = globalThis.window as unknown as { location?: { hash: string } };
    const origLocation = winWithLoc.location;
    winWithLoc.location = { hash: "#curriculum" };

    mockApiGet.mockImplementation((url: string) => {
      if (url === "/courses/42") {
        return Promise.resolve({ data: samplePaidCourse });
      }
      if (url === "/courses/42/enrollment") {
        return Promise.resolve({ data: { enrolled: false, status: null } });
      }
      if (url === "/courses/42/reviews") {
        return Promise.resolve({
          data: {
            data: [],
            meta: { average_rating: 0, total_reviews: 0, current_page: 1, last_page: 1 },
          },
        });
      }
      return Promise.reject(new Error(`Unexpected GET ${url}`));
    });

    try {
      await renderView("42");

      const curriculum = container.querySelector('[id="curriculum"]');
      expect(curriculum).not.toBeNull();
      const classAttr = curriculum?.getAttribute("class") || curriculum?.className || "";
      expect(classAttr).toContain("scroll-mt-");
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
    } finally {
      docWithId.getElementById = origGetById;
      winWithLoc.location = origLocation;
    }
  });
});
