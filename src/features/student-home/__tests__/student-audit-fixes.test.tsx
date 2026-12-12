import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi, beforeEach } from "vite-plus/test";
import fs from "node:fs";
import path from "node:path";

const mockSetQueriesData = vi.fn();
const mockInvalidateQueries = vi.fn();
const mockPush = vi.fn();
const mockUseCurrentUser = vi.fn();
const mockNotifyError = vi.fn();
const capturedMutations: Array<{
  mutationFn?: (...args: unknown[]) => unknown;
  onSuccess?: (...args: unknown[]) => void;
  onError?: (...args: unknown[]) => void;
}> = [];

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("next/image", () => ({
  default: function MockNextImage(props: { src: string; alt: string; className?: string }) {
    return <img src={props.src} alt={props.alt} className={props.className} />;
  },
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
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  },
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-query")>();
  return {
    ...actual,
    useQueryClient: () => ({
      setQueriesData: mockSetQueriesData,
      invalidateQueries: mockInvalidateQueries,
    }),
    useMutation: (opts: (typeof capturedMutations)[number]) => {
      capturedMutations.push(opts);
      return {
        mutate: vi.fn(),
        isPending: false,
        variables: undefined,
      };
    },
    useQuery: () => ({
      data: { data: [], meta: { unread_count: 0 } },
      isPending: false,
      isError: false,
    }),
  };
});

vi.mock("@/features/auth", () => ({
  useCurrentUser: () => mockUseCurrentUser(),
}));

vi.mock("@/lib/toast", () => ({
  notify: {
    error: (...args: unknown[]) => mockNotifyError(...args),
    success: vi.fn(),
  },
}));

vi.mock("@/lib/errors/mapApiError", () => ({
  mapApiError: (err: unknown) => (err instanceof Error ? err.message : "خطأ غير متوقع"),
}));

vi.mock("@/components/shared/Themetoggle", () => ({
  default: () => <button type="button">Theme</button>,
}));

import { MeetingDetails } from "../components/zoom-calendar/Meetingdetails";
import { MiniCalendar } from "../components/zoom-calendar/Minicalendar";
import { MonthView } from "../components/zoom-calendar/Monthview";
import { useJoinZoomMeeting } from "../queries/useJoinZoomMeeting";
import type { ZoomMeeting } from "../types";
import ProfilePage from "@/app/(student)/dashboard/profile/page";
import DashboardSidebar from "@/app/(student)/_components/DashboardSidebar";
import StudentLayoutClient from "@/app/(student)/StudentLayoutClient";
import { PasswordField } from "@/app/(auth)/_components/PasswordField";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import HomeHeader from "../components/HomeHeader";
import StatsCards from "../components/StatsCards";
import ExamResults from "../components/ExamResults";
import ZoomCalendar from "../components/zoom-calendar/ZoomCalendar";

function makeMeeting(overrides: Partial<ZoomMeeting> = {}): ZoomMeeting {
  return {
    id: 1,
    course_id: 10,
    course_name: "أساسيات React",
    title: "لقاء مباشر",
    description: null,
    starts_at: "2026-12-12T10:00:00Z",
    ends_at: "2026-12-12T11:00:00Z",
    can_join: true,
    attended: false,
    ...overrides,
  };
}

describe("Track 4 Student Audit Fixes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedMutations.length = 0;
    mockUseCurrentUser.mockReturnValue({
      user: { id: 1, name: "أحمد", email: "ahmed@example.com", role: "student" },
      isLoading: false,
      logout: vi.fn(),
    });
  });

  describe("1. ZoomMeeting contract (attended vs joined)", () => {
    it("renders 'الدخول مرة أخرى' when meeting.attended is true and can_join is true", () => {
      const html = renderToStaticMarkup(
        <MeetingDetails
          meeting={makeMeeting({ attended: true, can_join: true })}
          status="attended"
          joining={false}
          onJoin={vi.fn()}
        />,
      );
      expect(html).toContain("الدخول مرة أخرى");
    });

    it("optimistically sets attended: true in useJoinZoomMeeting onSuccess", () => {
      function Harness() {
        useJoinZoomMeeting();
        return null;
      }
      renderToStaticMarkup(<Harness />);
      const opts = capturedMutations[0];
      expect(opts?.onSuccess).toBeDefined();

      const meeting = makeMeeting({ id: 42, attended: false });
      const fakePopup = { opener: {}, location: { href: "" } } as unknown as Window;
      opts.onSuccess?.({ zoom_link: "https://zoom.us/j/123" }, { meeting, popup: fakePopup });

      expect(mockSetQueriesData).toHaveBeenCalledTimes(1);
      const updater = mockSetQueriesData.mock.calls[0][1] as (old: ZoomMeeting[]) => ZoomMeeting[];
      const updated = updater([meeting]);
      expect(updated[0].attended).toBe(true);
    });
  });

  describe("2. ProfilePage role label, BiDi email, and decorative icons", () => {
    it("renders 'محاضر' for instructor, 'مدير' for admin, and 'طالب' for student", () => {
      mockUseCurrentUser.mockReturnValue({
        user: { id: 1, name: "سارة", email: "sara@example.com", role: "instructor" },
        isLoading: false,
      });
      expect(renderToStaticMarkup(<ProfilePage />)).toContain("محاضر");

      mockUseCurrentUser.mockReturnValue({
        user: { id: 2, name: "علي", email: "ali@example.com", role: "admin" },
        isLoading: false,
      });
      expect(renderToStaticMarkup(<ProfilePage />)).toContain("مدير");

      mockUseCurrentUser.mockReturnValue({
        user: { id: 3, name: "منى", email: "mona@example.com", role: "student" },
        isLoading: false,
      });
      expect(renderToStaticMarkup(<ProfilePage />)).toContain("طالب");
    });

    it("adds dir='ltr' on user email elements and avoids heavy shadow-lg", () => {
      const html = renderToStaticMarkup(<ProfilePage />);
      const matches = html.match(/dir="ltr"[^>]*>ahmed@example\.com</g);
      expect(matches?.length).toBe(2);
      expect(html).not.toContain("shadow-lg");
    });
  });

  describe("3. DashboardSidebar & StudentLayoutClient RTL, touch targets, and tokens", () => {
    it("DashboardSidebar uses logical RTL classes, semantic tokens, reduced motion, and 44px close button", () => {
      const html = renderToStaticMarkup(<DashboardSidebar open={true} onClose={vi.fn()} />);
      expect(html).toContain("start-0");
      expect(html).toContain("border-e");
      expect(html).toContain("ms-1");
      expect(html).toContain("motion-reduce:transition-none");
      expect(html).toContain("min-h-[44px]");
      expect(html).toContain("min-w-[44px]");
      expect(html).not.toContain("right-0");
      expect(html).not.toContain("border-l");
      expect(html).not.toContain("mr-1");
      expect(html).not.toContain("dark:text-white");
      expect(html).not.toContain("shadow-xl");
    });

    it("StudentLayoutClient uses logical RTL classes, bg-card, and 44px touch targets", () => {
      const html = renderToStaticMarkup(
        <StudentLayoutClient
          user={{ id: 1, name: "مدرب", email: "inst@example.com", role: "instructor" }}
        >
          <div>content</div>
        </StudentLayoutClient>,
      );
      expect(html).toContain("start-0");
      expect(html).toContain("bg-card");
      expect(html).not.toContain("right-0");
      expect(html).not.toContain("bg-white");
      expect(html).not.toContain("min-h-[36px]");
    });
  });

  describe("4. Touch target fixes (PasswordField & InstallButton)", () => {
    it("PasswordField toggle button meets 44x44px minimum touch target", () => {
      const html = renderToStaticMarkup(
        <PasswordField id="pw" label="كلمة المرور" value="" onChange={vi.fn()} />,
      );
      expect(html).toContain("min-h-[44px]");
      expect(html).toContain("min-w-[44px]");
    });

    it("InstallButton close button uses 44x44px minimum touch target", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/InstallButton.tsx"),
        "utf-8",
      );
      const closeBtnIdx = src.indexOf('aria-label="إغلاق إشعار تثبيت التطبيق"');
      expect(closeBtnIdx).toBeGreaterThan(-1);
      const snippet = src.slice(Math.max(0, closeBtnIdx - 120), closeBtnIdx + 120);
      expect(snippet).not.toContain('size="iconSm"');
    });
  });

  describe("5. Polish: skeletons, reduced-motion, calendar touch targets, NotificationBell onError", () => {
    it("HomeHeader loading skeleton includes motion-reduce:animate-none", () => {
      mockUseCurrentUser.mockReturnValue({ user: null, isLoading: true, logout: vi.fn() });
      const html = renderToStaticMarkup(<HomeHeader />);
      expect(html).toContain("motion-reduce:animate-none");
    });

    it("MiniCalendar day buttons meet min-h-[44px]", () => {
      const html = renderToStaticMarkup(
        <MiniCalendar
          cursor={new Date("2026-12-12T10:00:00Z")}
          meetingsByDay={new Map()}
          onPick={vi.fn()}
          onShiftMonth={vi.fn()}
        />,
      );
      expect(html).toContain("min-h-[44px]");
    });

    it("MonthView day and more buttons meet min-h-[44px] and have no TODO translate", () => {
      const day = new Date("2026-12-12T10:00:00Z");
      const meetings = [makeMeeting({ id: 1 }), makeMeeting({ id: 2 }), makeMeeting({ id: 3 })];
      const map = new Map([["2026-12-12", meetings]]);
      const html = renderToStaticMarkup(
        <MonthView
          days={[day]}
          month={day}
          meetingsByDay={map}
          now={day.getTime()}
          onSelect={vi.fn()}
          onOpenDay={vi.fn()}
        />,
      );
      expect(html).toContain("min-h-[44px]");
      const src = fs.readFileSync(
        path.resolve(
          process.cwd(),
          "src/features/student-home/components/zoom-calendar/Monthview.tsx",
        ),
        "utf-8",
      );
      expect(src).not.toContain("TODO translate");
    });

    it("NotificationBell markOneMutation and markAllMutation have onError handlers", () => {
      renderToStaticMarkup(<NotificationBell />);
      expect(capturedMutations.length).toBeGreaterThanOrEqual(2);
      const [markOne, markAll] = capturedMutations;
      expect(markOne.onError).toBeDefined();
      expect(markAll.onError).toBeDefined();

      markOne.onError?.(new Error("فشل التحديث"));
      markAll.onError?.(new Error("فشل تحديد الكل"));
      expect(mockNotifyError).toHaveBeenCalledTimes(2);
    });

    it("StatsCards, ExamResults, and ZoomCalendar skeletons & badges meet polish requirements", () => {
      const statsSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/features/student-home/components/StatsCards.tsx"),
        "utf-8",
      );
      expect(statsSrc).toContain("motion-reduce:animate-none");
      expect(statsSrc).toContain("rounded-2xl");

      const examsSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/features/student-home/components/ExamResults.tsx"),
        "utf-8",
      );
      expect(examsSrc).toContain("motion-reduce:animate-none");
      expect(examsSrc).toContain("font-mono tabular-nums");

      const calSrc = fs.readFileSync(
        path.resolve(
          process.cwd(),
          "src/features/student-home/components/zoom-calendar/ZoomCalendar.tsx",
        ),
        "utf-8",
      );
      expect(calSrc).toContain("motion-reduce:animate-none");
      expect(calSrc).toContain("rounded-2xl");
    });
  });
});
