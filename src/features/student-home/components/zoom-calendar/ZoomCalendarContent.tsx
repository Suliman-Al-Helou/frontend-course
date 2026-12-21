import { useMemo } from "react";
import type { ZoomMeeting } from "../../types";
import { DayDetailsPanel } from "./Daydetailspanel";
import { MonthView } from "./Monthview";
import { TimeGrid } from "./Timegrid";
import { addMonths, dayKey } from "./date-utils";
import type { View } from "./types";

interface Props {
  meetings: ZoomMeeting[];
  view: View;
  cursor: Date;
  month: Date;
  calendarDays: Date[];
  weekDays: Date[];
  now: number;
  title: string;
  selectedMeetingId: number | null;
  joiningId: number | null;
  onJoin: (meeting: ZoomMeeting) => void;
  onSelect: (meeting: ZoomMeeting) => void;
  onOpenDay: (day: Date) => void;
  onPick: (day: Date) => void;
  onShiftMonth: (direction: 1 | -1) => void;
}

// Hooks live here (not in the QueryState render-prop) so they run unconditionally.
export function ZoomCalendarContent({
  meetings,
  view,
  cursor,
  month,
  calendarDays,
  weekDays,
  now,
  selectedMeetingId,
  joiningId,
  onJoin,
  onSelect,
  onOpenDay,
  onPick,
  onShiftMonth,
}: Props) {
  const meetingsByDay = useMemo(() => {
    const map = new Map<string, ZoomMeeting[]>();
    for (const meeting of meetings) {
      const key = dayKey(new Date(meeting.starts_at));
      map.set(key, [...(map.get(key) ?? []), meeting]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
    }
    return map;
  }, [meetings]);

  const dayMeetings = meetingsByDay.get(dayKey(cursor)) ?? [];

  return (
    <>
      {view === "month" && (
        <MonthView
          days={calendarDays}
          month={month}
          meetingsByDay={meetingsByDay}
          now={now}
          onSelect={onSelect}
          onOpenDay={onOpenDay}
        />
      )}
      {view === "week" && (
        <TimeGrid
          days={weekDays}
          meetingsByDay={meetingsByDay}
          now={now}
          onSelect={onSelect}
          onDayClick={onOpenDay}
        />
      )}
      {view === "day" && (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_300px]">
          <TimeGrid days={[cursor]} meetingsByDay={meetingsByDay} now={now} onSelect={onSelect} />
          <DayDetailsPanel
            cursor={cursor}
            meetingsByDay={meetingsByDay}
            dayMeetings={dayMeetings}
            now={now}
            joiningId={joiningId}
            selectedMeetingId={selectedMeetingId}
            onJoin={onJoin}
            onPick={onPick}
            onShiftMonth={(direction) => onShiftMonth(direction)}
          />
        </div>
      )}
    </>
  );
}

export { addMonths }; // re-exported for the parent's month navigation
