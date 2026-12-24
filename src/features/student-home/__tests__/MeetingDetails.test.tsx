import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";
import { buildMeetingIcs, formatCountdown } from "../components/zoom-calendar/date-utils";
import { MeetingDetails } from "../components/zoom-calendar/Meetingdetails";
import type { ZoomMeeting } from "../types";

const baseMeeting: ZoomMeeting = {
  id: 42,
  course_id: 7,
  course_name: "أساسيات, تطوير الويب; الحديث",
  title: "جلسة مراجعة \\ مباشرة",
  description: "السطر الأول\nالسطر الثاني, مع فاصلة; ونقطة",
  starts_at: "2026-12-25T10:00:00.000Z",
  ends_at: "2026-12-25T11:30:00.000Z",
  can_join: false,
  attended: false,
};

describe("formatCountdown", () => {
  const target = new Date("2026-12-25T10:00:00.000Z").getTime();

  it("returns null for past or current timestamps", () => {
    expect(formatCountdown(target, target)).toBeNull();
    expect(formatCountdown(target, target + 60_000)).toBeNull();
  });

  it("clamps durations under 1 minute to 1 minute minimum", () => {
    expect(formatCountdown(target, target - 15_000)).toBe("يبدأ بعد دقيقة");
  });

  it("formats minutes cleanly with singular, dual, plural, and >10 forms", () => {
    expect(formatCountdown(target, target - 2 * 60_000)).toBe("يبدأ بعد دقيقتين");
    expect(formatCountdown(target, target - 5 * 60_000)).toBe("يبدأ بعد 5 دقائق");
    expect(formatCountdown(target, target - 45 * 60_000)).toBe("يبدأ بعد 45 دقيقة");
  });

  it("formats hours and minutes cleanly", () => {
    expect(formatCountdown(target, target - (1 * 60 + 20) * 60_000)).toBe(
      "يبدأ بعد ساعة و20 دقيقة",
    );
    expect(formatCountdown(target, target - 3 * 60 * 60_000)).toBe("يبدأ بعد 3 ساعات");
  });

  it("formats days and hours cleanly", () => {
    expect(formatCountdown(target, target - (2 * 24 + 5) * 60 * 60_000)).toBe(
      "يبدأ بعد يومين و5 ساعات",
    );
    expect(formatCountdown(target, target - 4 * 24 * 60 * 60_000)).toBe("يبدأ بعد 4 أيام");
  });
});

describe("buildMeetingIcs", () => {
  it("builds valid RFC 5545 VCALENDAR/VEVENT with UTC timestamps and escaped text", () => {
    const ics = buildMeetingIcs(baseMeeting);

    expect(ics).toContain("BEGIN:VCALENDAR\r\n");
    expect(ics).toContain("VERSION:2.0\r\n");
    expect(ics).toContain("BEGIN:VEVENT\r\n");
    expect(ics).toContain("UID:zoom-meeting-42@course-platform\r\n");
    expect(ics).toMatch(/DTSTAMP:\d{8}T\d{6}Z\r\n/);
    expect(ics).toContain("DTSTART:20261225T100000Z\r\n");
    expect(ics).toContain("DTEND:20261225T113000Z\r\n");
    expect(ics).toContain("SUMMARY:جلسة مراجعة \\\\ مباشرة - أساسيات\\, تطوير الويب\\; الحديث\r\n");
    expect(ics).toContain(
      "DESCRIPTION:السطر الأول\\nالسطر الثاني\\, مع فاصلة\\; ونقطة\\nالدخول عبر المنصة عند فتح اللقاء.\r\n",
    );
    expect(ics).toContain("END:VEVENT\r\n");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics.toLowerCase()).not.toContain("zoom.us");
  });
});

describe("MeetingDetails", () => {
  it("renders countdown and add-to-calendar button for upcoming meeting", () => {
    const now = new Date("2026-12-25T08:00:00.000Z").getTime();
    const html = renderToStaticMarkup(
      <MeetingDetails
        meeting={baseMeeting}
        status="upcoming"
        joining={false}
        now={now}
        onJoin={vi.fn()}
      />,
    );

    expect(html).toContain("يبدأ بعد ساعتين");
    expect(html).toContain("إضافة للتقويم");
    expect(html).toContain("min-h-[44px]");
  });

  it("hides countdown and add-to-calendar button for missed meeting", () => {
    const now = new Date("2026-12-25T12:00:00.000Z").getTime();
    const html = renderToStaticMarkup(
      <MeetingDetails
        meeting={baseMeeting}
        status="missed"
        joining={false}
        now={now}
        onJoin={vi.fn()}
      />,
    );

    expect(html).not.toContain("يبدأ بعد");
    expect(html).not.toContain("إضافة للتقويم");
    expect(html).toContain("انتهى اللقاء ولم يتم تسجيل حضورك");
  });
});
