"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { studentHomeQueries } from "../queries/studentHome.queries";

const roundCoord = (n: number) => Number(n.toFixed(2));

const TICKS = Array.from({ length: 41 }, (_, index) => {
  const angle = Math.PI - (Math.PI * index) / 40;
  const x = roundCoord(120 + Math.cos(angle) * 94);
  const y = roundCoord(112 - Math.sin(angle) * 94);
  const outerX = roundCoord(120 + Math.cos(angle) * 108);
  const outerY = roundCoord(112 - Math.sin(angle) * 108);
  return { x, y, outerX, outerY };
});

export default function AttendanceCard() {
  const { data, isLoading, isError } = useQuery(studentHomeQueries.attendanceSummary());
  const stats = useMemo(() => {
    const rows = data ?? [];
    let attended = 0;
    let missed = 0;
    let totalEnded = 0;
    for (const row of rows) {
      attended += row.attended;
      missed += row.missed;
      totalEnded += row.total_ended;
    }
    const percent = totalEnded > 0 ? Math.round((attended * 100) / totalEnded) : null;
    return { attended, missed, totalEnded, percent };
  }, [data]);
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
        <p className="mt-1 text-xs text-muted-foreground">إجمالي اللقاءات المنتهية</p>
      </div>

      {isError ? (
        <p className="my-auto py-8 text-sm text-muted-foreground">تعذر تحميل بيانات الحضور.</p>
      ) : (
        <>
          <div
            className="relative mx-auto mt-5 w-full max-w-[300px]"
            {...(hasAttendance
              ? {
                  role: "meter",
                  "aria-label": selected === "attended" ? "نسبة الحضور" : "نسبة الغياب",
                  "aria-valuemin": 0,
                  "aria-valuemax": 100,
                  "aria-valuenow": displayedPercent ?? 0,
                }
              : {})}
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
              لا توجد لقاءات منتهية بعد لاحتساب نسبة الحضور.
            </p>
          )}
        </>
      )}
    </section>
  );
}
