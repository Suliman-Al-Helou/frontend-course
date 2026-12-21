"use client";

import { useEffect, useMemo, useState } from "react";
import { useZoomMeetings } from "../queries/useZoomMeetings";
import { getAttendanceStats } from "./zoom-calendar/attendance-stats";

const TICKS = Array.from({ length: 41 }, (_, index) => {
  const angle = Math.PI - (Math.PI * index) / 40;
  const x = 120 + Math.cos(angle) * 94;
  const y = 112 - Math.sin(angle) * 94;
  const outerX = 120 + Math.cos(angle) * 108;
  const outerY = 112 - Math.sin(angle) * 108;
  return { x, y, outerX, outerY };
});

export default function AttendanceCard() {
  const month = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }, []);
  const { data, isLoading, isError } = useZoomMeetings(month);
  const stats = useMemo(() => getAttendanceStats(data ?? [], Date.now()), [data]);
  const [selected, setSelected] = useState<"attended" | "missed">("attended");
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const displayedPercent =
    stats.percent === null ? null : selected === "attended" ? stats.percent : 100 - stats.percent;

  useEffect(() => {
    const target = isLoading || isError ? 0 : (displayedPercent ?? 0);
    const frame = requestAnimationFrame(() => setAnimatedPercent(target));
    return () => cancelAnimationFrame(frame);
  }, [isLoading, isError, displayedPercent]);

  const hasAttendance = !isLoading && !isError && stats.percent !== null;
  const activeTicks = Math.round((animatedPercent / 100) * TICKS.length);

  return (
    <section
      aria-labelledby="attendance-heading"
      className="flex flex-col rounded-[24px] border border-border bg-card p-5 shadow-none sm:p-6"
    >
      <div>
        <h2
          id="attendance-heading"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          الحضور والغياب
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">اللقاءات المنتهية هذا الشهر</p>
      </div>

      {isError ? (
        <p className="my-auto py-8 text-sm text-muted-foreground">تعذر تحميل بيانات الحضور.</p>
      ) : (
        <>
          <div
            className="relative mx-auto mt-5 w-full max-w-[300px]"
            role="meter"
            aria-label={selected === "attended" ? "نسبة الحضور" : "نسبة الغياب"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={hasAttendance ? (displayedPercent ?? undefined) : undefined}
          >
            <svg viewBox="0 0 240 132" className="w-full" aria-hidden="true">
              {TICKS.map((tick, index) => (
                <line
                  key={index}
                  x1={tick.x}
                  y1={tick.y}
                  x2={tick.outerX}
                  y2={tick.outerY}
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className={`transition-colors duration-700 motion-reduce:transition-none ${index < activeTicks ? (selected === "attended" ? "text-success" : "text-destructive") : "text-muted-foreground/20"}`}
                />
              ))}
            </svg>
            <div className="absolute inset-x-0 bottom-0 text-center">
              <span className="font-mono text-4xl font-semibold tabular-nums text-foreground">
                {hasAttendance ? `${displayedPercent}%` : "—"}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {selected === "attended" ? "نسبة الحضور" : "نسبة الغياب"}
              </span>
            </div>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-3 pt-6">
            <button
              type="button"
              onClick={() => setSelected("attended")}
              aria-pressed={selected === "attended"}
              className={`min-h-20 rounded-xl border p-3 text-start transition-colors motion-reduce:transition-none ${selected === "attended" ? "border-success/50 bg-success/10" : "border-border bg-muted/30 hover:bg-success/5"}`}
            >
              <span className="block text-xs text-success">حضور مؤكّد</span>
              <strong className="mt-2 block font-mono text-xl tabular-nums text-foreground">
                {isLoading ? "—" : stats.attended}
              </strong>
            </button>
            <button
              type="button"
              onClick={() => setSelected("missed")}
              aria-pressed={selected === "missed"}
              className={`min-h-20 rounded-xl border p-3 text-start transition-colors motion-reduce:transition-none ${selected === "missed" ? "border-destructive/50 bg-destructive/10" : "border-border bg-muted/30 hover:bg-destructive/5"}`}
            >
              <span className="block text-xs text-destructive">غياب</span>
              <strong className="mt-2 block font-mono text-xl tabular-nums text-destructive">
                {isLoading ? "—" : stats.missed}
              </strong>
            </button>
          </div>
          {!hasAttendance && !isLoading && (
            <p className="mt-3 text-xs text-muted-foreground">
              لا توجد لقاءات منتهية هذا الشهر لاحتساب نسبة الحضور.
            </p>
          )}
        </>
      )}
    </section>
  );
}
