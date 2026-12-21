import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { NotificationsResponse } from "../types";

const hookState = {
  open: false,
  stateIndex: 0,
};

const mockPush = vi.fn();
const mockInvalidateQueries = vi.fn();
const mockMarkOneMutate = vi.fn();
const mockMarkAllMutate = vi.fn();

let queryState: {
  data: NotificationsResponse | undefined;
  isPending: boolean;
  isError: boolean;
} = {
  data: undefined,
  isPending: false,
  isError: false,
};

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    useState: <T,>(initial: T | (() => T)) => {
      const idx = hookState.stateIndex++;
      if (idx === 0) {
        return [
          hookState.open as unknown as T,
          (next: T | ((prev: T) => T)) => {
            hookState.open =
              typeof next === "function"
                ? ((next as (prev: T) => T)(hookState.open as unknown as T) as unknown as boolean)
                : (next as unknown as boolean);
          },
        ] as const;
      }
      return [typeof initial === "function" ? (initial as () => T)() : initial, vi.fn()] as const;
    },
    useRef: <T,>(initial: T) => ({ current: initial }),
    useEffect: vi.fn(),
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  let mutationCall = 0;
  return {
    ...actual,
    useQueryClient: () => ({ invalidateQueries: mockInvalidateQueries }),
    useQuery: () => queryState,
    useMutation: () => {
      const isFirst = mutationCall++ % 2 === 0;
      return {
        mutate: isFirst ? mockMarkOneMutate : mockMarkAllMutate,
        isPending: false,
      };
    },
  };
});

import { NotificationBell } from "../components/NotificationBell";

function collectButtons(node: React.ReactNode): React.ReactElement<{
  onClick?: () => void;
  "aria-label"?: string;
  children?: React.ReactNode;
}>[] {
  const result: React.ReactElement<{
    onClick?: () => void;
    "aria-label"?: string;
    children?: React.ReactNode;
  }>[] = [];

  const visit = (el: React.ReactNode) => {
    if (!el || typeof el !== "object") return;
    if (Array.isArray(el)) {
      el.forEach(visit);
      return;
    }
    const element = el as React.ReactElement<{ children?: React.ReactNode }>;
    if (element.type === "button") {
      result.push(
        element as React.ReactElement<{
          onClick?: () => void;
          "aria-label"?: string;
          children?: React.ReactNode;
        }>,
      );
    }
    if (element.props?.children) {
      visit(element.props.children);
    }
  };

  visit(node);
  return result;
}

describe("NotificationBell", () => {
  beforeEach(() => {
    hookState.open = false;
    hookState.stateIndex = 0;
    mockPush.mockReset();
    mockInvalidateQueries.mockReset();
    mockMarkOneMutate.mockReset();
    mockMarkAllMutate.mockReset();
    queryState = {
      data: undefined,
      isPending: false,
      isError: false,
    };
  });

  it("renders unread count badge and caps at 99+", () => {
    queryState.data = {
      data: [],
      meta: { unread_count: 120, current_page: 1, last_page: 1 },
    };

    const html = renderToStaticMarkup(<NotificationBell />);
    expect(html).toContain('aria-label="الإشعارات"');
    expect(html).toContain("99+");
  });

  it("renders empty state when dropdown is open and there are no notifications", () => {
    hookState.open = true;
    queryState.data = {
      data: [],
      meta: { unread_count: 0, current_page: 1, last_page: 1 },
    };

    const html = renderToStaticMarkup(<NotificationBell />);
    expect(html).toContain("لا توجد إشعارات حالياً");
    expect(html).not.toContain("تحديد الكل كمقروء");
  });

  it("renders error state when query fails", () => {
    hookState.open = true;
    queryState.isError = true;

    const html = renderToStaticMarkup(<NotificationBell />);
    expect(html).toContain("تعذر تحميل الإشعارات حالياً");
  });

  it("marks unread notification as read and navigates only to safe relative action_url", () => {
    hookState.open = true;
    queryState.data = {
      data: [
        {
          id: "n-1",
          title: "تم قبول اشتراكك",
          body: "مرحباً بك في الكورس",
          type: "enrollment",
          action_url: "/courses/42",
          read_at: null,
          created_at: "2026-12-12T10:00:00Z",
        },
        {
          id: "n-2",
          title: "إشعار خارجي مشبوه",
          body: "يجب حظر التوجيه",
          type: "system",
          action_url: "//evil.example/phish",
          read_at: "2026-12-12T09:00:00Z",
          created_at: "2026-12-12T09:00:00Z",
        },
      ],
      meta: { unread_count: 1, current_page: 1, last_page: 1 },
    };

    const tree = NotificationBell();
    const buttons = collectButtons(tree);
    // [0] bell toggle, [1] mark all as read, [2] first notification, [3] second notification
    expect(buttons.length).toBe(4);

    buttons[2].props.onClick?.();
    expect(mockMarkOneMutate).toHaveBeenCalledWith("n-1");
    expect(mockPush).toHaveBeenCalledWith("/courses/42");

    mockMarkOneMutate.mockReset();
    mockPush.mockReset();

    buttons[3].props.onClick?.();
    expect(mockMarkOneMutate).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();

    buttons[1].props.onClick?.();
    expect(mockMarkAllMutate).toHaveBeenCalledTimes(1);
  });
});
