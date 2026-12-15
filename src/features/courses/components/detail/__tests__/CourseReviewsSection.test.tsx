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

  get children(): FakeElement[] {
    return this.childNodes.filter((n): n is FakeElement => n instanceof FakeElement);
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
  value = "";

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
    if (name === "disabled") return this.disabled ? "" : null;
    if (name === "type") return this.type || this.attributes.get(name) || null;
    return this.attributes.get(name) ?? null;
  }

  hasAttribute(name: string) {
    return this.attributes.has(name) || (name === "disabled" && this.disabled);
  }

  getAttributeNames() {
    const names = Array.from(this.attributes.keys());
    if (this.disabled && !names.includes("disabled")) names.push("disabled");
    return names;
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

const mockApiGet = vi.hoisted(() => vi.fn());
const mockApiPost = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api", () => ({
  default: {
    get: mockApiGet,
    post: mockApiPost,
  },
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import CourseReviewsSection from "../CourseReviewsSection";

describe("CourseReviewsSection", () => {
  let fakeDoc: FakeDocument;
  let container: FakeElement;
  let root: Root;
  let queryClient: QueryClient;

  beforeAll(() => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    fakeDoc = new FakeDocument();
    const fakeWindow = {
      document: fakeDoc,
      Event: FakeEvent,
      HTMLIFrameElement: FakeElement,
      HTMLElement: FakeElement,
      HTMLInputElement: FakeElement,
      HTMLTextAreaElement: FakeElement,
      Element: FakeElement,
      Node: FakeNode,
    };
    (fakeDoc as unknown as { defaultView: typeof fakeWindow }).defaultView = fakeWindow;
    (globalThis as unknown as { document: FakeDocument }).document = fakeDoc;
    (globalThis as unknown as { window: typeof fakeWindow }).window = fakeWindow;
    (globalThis as unknown as { Node: typeof FakeNode }).Node = FakeNode;
    (globalThis as unknown as { Element: typeof FakeElement }).Element = FakeElement;
    (globalThis as unknown as { HTMLElement: typeof FakeElement }).HTMLElement = FakeElement;
    (globalThis as unknown as { HTMLIFrameElement: typeof FakeElement }).HTMLIFrameElement =
      FakeElement;
    (globalThis as unknown as { HTMLInputElement: typeof FakeElement }).HTMLInputElement =
      FakeElement;
    (globalThis as unknown as { HTMLTextAreaElement: typeof FakeElement }).HTMLTextAreaElement =
      FakeElement;
    (globalThis as unknown as { Event: typeof FakeEvent }).Event = FakeEvent;
  });

  beforeEach(() => {
    vi.clearAllMocks();
    container = fakeDoc.createElement("div");
    fakeDoc.body.appendChild(container);
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    root = createRoot(container as unknown as Element);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    if (container.parentNode) {
      fakeDoc.body.removeChild(container);
    }
    queryClient.clear();
  });

  const flushPromises = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

  const renderSection = async (
    props?: Partial<React.ComponentProps<typeof CourseReviewsSection>>,
  ) => {
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <CourseReviewsSection
            courseId="42"
            isFree={true}
            enrolled={false}
            isAuthenticated={true}
            {...props}
          />
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      await flushPromises();
      await flushPromises();
    });
  };

  it("renders accessible loading skeleton without flashing empty state while query is pending", async () => {
    let resolveReviews!: (value: unknown) => void;
    mockApiGet.mockReturnValue(
      new Promise((resolve) => {
        resolveReviews = resolve;
      }),
    );

    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <CourseReviewsSection
            courseId="42"
            isFree={true}
            enrolled={false}
            isAuthenticated={false}
          />
        </QueryClientProvider>,
      );
    });

    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(getTextContent(container)).not.toContain("لا توجد تقييمات لهذا الكورس بعد");

    await act(async () => {
      resolveReviews({
        data: {
          data: [],
          meta: {
            average_rating: 0,
            total_reviews: 0,
            current_page: 1,
            last_page: 1,
            rating_breakdown: { "5": 0, "4": 0, "3": 0, "2": 0, "1": 0 },
            my_review: null,
          },
        },
      });
      await flushPromises();
      await flushPromises();
    });

    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
    expect(getTextContent(container)).toContain("لا توجد تقييمات لهذا الكورس بعد");
  });

  it("renders actionable error alert with retry instead of empty state when query fails", async () => {
    let attempts = 0;
    mockApiGet.mockImplementation(() => {
      attempts += 1;
      if (attempts === 1) {
        return Promise.reject(new Error("Network error"));
      }
      return Promise.resolve({
        data: {
          data: [
            {
              id: 1,
              rating: 5,
              comment: "كورس رائع",
              created_at: "2026-12-10T10:00:00.000Z",
              is_mine: false,
              user: { name: "ليلى" },
            },
          ],
          meta: {
            average_rating: 5,
            total_reviews: 1,
            current_page: 1,
            last_page: 1,
            rating_breakdown: { "5": 1, "4": 0, "3": 0, "2": 0, "1": 0 },
            my_review: null,
          },
        },
      });
    });

    await renderSection({ isAuthenticated: false });

    const alert = container.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(getTextContent(container)).not.toContain("لا توجد تقييمات لهذا الكورس بعد");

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

    expect(attempts).toBe(2);
    expect(getTextContent(container)).toContain("ليلى");
  });

  it("renders rating summary, 5-to-1 breakdown progressbars, review date, mine badge, dir=auto, and expandable long comment", async () => {
    const longComment = "ت".repeat(220);
    mockApiGet.mockResolvedValue({
      data: {
        data: [
          {
            id: 1,
            rating: 4,
            comment: longComment,
            created_at: "2026-12-10T10:00:00.000Z",
            is_mine: true,
            user: { name: "سليمان" },
          },
          {
            id: 2,
            rating: 5,
            comment: "Great course",
            created_at: "2026-12-09T10:00:00.000Z",
            is_mine: false,
            user: { name: "أحمد" },
          },
        ],
        meta: {
          average_rating: 4.5,
          total_reviews: 2,
          current_page: 1,
          last_page: 1,
          rating_breakdown: { "5": 1, "4": 1, "3": 0, "2": 0, "1": 0 },
          my_review: {
            id: 1,
            rating: 4,
            comment: longComment,
            created_at: "2026-12-10T10:00:00.000Z",
          },
        },
      },
    });

    await renderSection();

    const text = getTextContent(container);
    expect(text).toContain("4.5");
    expect(text).toContain("تقييمك");
    expect(container.querySelectorAll('[role="progressbar"]')).toHaveLength(5);
    expect(container.querySelectorAll("time").length).toBeGreaterThanOrEqual(2);
    expect(container.querySelector('[dir="auto"]')).not.toBeNull();

    const toggleButton = container
      .querySelectorAll("button")
      .find((btn) => getTextContent(btn).includes("اقرأ المزيد"));
    expect(toggleButton).toBeDefined();
    expect(toggleButton!.getAttribute("aria-expanded")).toBe("false");

    await act(async () => {
      toggleButton!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });

    expect(toggleButton!.getAttribute("aria-expanded")).toBe("true");
    expect(getTextContent(toggleButton!)).toContain("عرض أقل");
  });

  it("starts stars unselected when my_review is null and shows validation alert before calling POST", async () => {
    mockApiGet.mockResolvedValue({
      data: {
        data: [],
        meta: {
          average_rating: 0,
          total_reviews: 0,
          current_page: 1,
          last_page: 1,
          rating_breakdown: { "5": 0, "4": 0, "3": 0, "2": 0, "1": 0 },
          my_review: null,
        },
      },
    });

    await renderSection();

    const radios = container.querySelectorAll('[role="radio"]');
    expect(radios).toHaveLength(5);
    expect(radios.every((radio) => radio.getAttribute("aria-checked") === "false")).toBe(true);

    const form = container.querySelector("form");
    expect(form).not.toBeNull();

    await act(async () => {
      form!.dispatchEvent(new FakeEvent("submit", { bubbles: true, cancelable: true }));
    });

    expect(mockApiPost).not.toHaveBeenCalled();
    const alert = container.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(getTextContent(alert!)).toContain("يرجى اختيار");
  });

  it("surfaces server 403 error message in role=alert when review submission is rejected", async () => {
    mockApiGet.mockResolvedValue({
      data: {
        data: [],
        meta: {
          average_rating: 0,
          total_reviews: 0,
          current_page: 1,
          last_page: 1,
          rating_breakdown: { "5": 0, "4": 0, "3": 0, "2": 0, "1": 0 },
          my_review: null,
        },
      },
    });
    mockApiPost.mockRejectedValueOnce({
      response: { data: { message: "لا يمكنك تقييم كورس تقوم بتدريسه." } },
    });

    await renderSection();

    const radios = container.querySelectorAll('[role="radio"]');
    await act(async () => {
      radios[4]!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });

    const form = container.querySelector("form");
    await act(async () => {
      form!.dispatchEvent(new FakeEvent("submit", { bubbles: true, cancelable: true }));
      await flushPromises();
      await flushPromises();
    });

    const alert = container.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(getTextContent(alert!)).toContain("لا يمكنك تقييم كورس تقوم بتدريسه.");
  });

  it("pre-fills existing my_review, switches CTA to تحديث التقييم, and enforces double-submit lock", async () => {
    mockApiGet.mockResolvedValue({
      data: {
        data: [
          {
            id: 7,
            rating: 4,
            comment: "مفيد",
            created_at: "2026-12-10T10:00:00.000Z",
            is_mine: true,
            user: { name: "سليمان" },
          },
        ],
        meta: {
          average_rating: 4,
          total_reviews: 1,
          current_page: 1,
          last_page: 1,
          rating_breakdown: { "5": 0, "4": 1, "3": 0, "2": 0, "1": 0 },
          my_review: {
            id: 7,
            rating: 4,
            comment: "مفيد",
            created_at: "2026-12-10T10:00:00.000Z",
          },
        },
      },
    });

    let resolvePost!: () => void;
    mockApiPost.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolvePost = resolve;
        }),
    );

    await renderSection();

    const radios = container.querySelectorAll('[role="radio"]');
    expect(radios[3]?.getAttribute("aria-checked")).toBe("true");
    const textarea = container.querySelector("textarea");
    expect(textarea?.value).toBe("مفيد");

    const submitBtn = container
      .querySelectorAll("button")
      .find((btn) => getTextContent(btn).includes("تحديث التقييم"));
    expect(submitBtn).toBeDefined();

    const form = container.querySelector("form");
    await act(async () => {
      form!.dispatchEvent(new FakeEvent("submit", { bubbles: true, cancelable: true }));
      form!.dispatchEvent(new FakeEvent("submit", { bubbles: true, cancelable: true }));
    });

    expect(mockApiPost).toHaveBeenCalledTimes(1);
    expect(mockApiPost).toHaveBeenCalledWith("/courses/42/reviews", {
      rating: 4,
      comment: "مفيد",
    });

    await act(async () => {
      resolvePost();
      await flushPromises();
    });
  });

  it("loads pages via per_page=6, appends page 2 via عرض المزيد while deduplicating, and hides button on last page", async () => {
    mockApiGet.mockImplementation(
      (_url: string, config?: { params?: { page?: number; per_page?: number } }) => {
        const page = config?.params?.page ?? 1;
        if (page === 1) {
          return Promise.resolve({
            data: {
              data: Array.from({ length: 6 }).map((_, idx) => ({
                id: idx + 1,
                rating: 5,
                comment: `مراجعة ${idx + 1}`,
                created_at: "2026-12-10T10:00:00.000Z",
                is_mine: false,
                user: { name: `طالب ${idx + 1}` },
              })),
              meta: {
                average_rating: 5,
                total_reviews: 7,
                current_page: 1,
                last_page: 2,
                rating_breakdown: { "5": 7, "4": 0, "3": 0, "2": 0, "1": 0 },
                my_review: null,
              },
            },
          });
        }
        return Promise.resolve({
          data: {
            data: [
              // Overlap id=6 to assert deduplication + new id=7
              {
                id: 6,
                rating: 5,
                comment: "مراجعة 6",
                created_at: "2026-12-10T10:00:00.000Z",
                is_mine: false,
                user: { name: "طالب 6" },
              },
              {
                id: 7,
                rating: 4,
                comment: "مراجعة 7",
                created_at: "2026-12-08T10:00:00.000Z",
                is_mine: false,
                user: { name: "طالب 7" },
              },
            ],
            meta: {
              average_rating: 4.9,
              total_reviews: 7,
              current_page: 2,
              last_page: 2,
              rating_breakdown: { "5": 6, "4": 1, "3": 0, "2": 0, "1": 0 },
              my_review: null,
            },
          },
        });
      },
    );

    await renderSection({ isAuthenticated: false });

    expect(mockApiGet).toHaveBeenCalledWith("/courses/42/reviews", {
      params: { page: 1, per_page: 6 },
    });

    const loadMoreBtn = container
      .querySelectorAll("button")
      .find((btn) => getTextContent(btn).includes("عرض المزيد"));
    expect(loadMoreBtn).toBeDefined();

    await act(async () => {
      loadMoreBtn!.dispatchEvent(new FakeEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await flushPromises();
      await flushPromises();
    });

    expect(mockApiGet).toHaveBeenCalledWith("/courses/42/reviews", {
      params: { page: 2, per_page: 6 },
    });
    const articles = container.querySelectorAll("article");
    expect(articles).toHaveLength(7);
    expect(getTextContent(container)).toContain("طالب 7");
    expect(
      container
        .querySelectorAll("button")
        .find((btn) => getTextContent(btn).includes("عرض المزيد")),
    ).toBeUndefined();
  });
});
