import { useMemo } from "react";
import HeatmapChart from "./HeatmapChart";
import { buildCalendar } from "./calendarModel";

/**
 * Daily activity as a calendar of dots: one column per week, one row per
 * weekday, month names above. For logins, submissions, absences, payments…
 *
 *   <CalendarHeatmap data={[{ date: "2026-03-04", value: 3 }, …]} thresholds={[1, 2, 5]} valueLabel="activities" />
 *
 *   // raw records: each one counts 1
 *   <CalendarHeatmap data={absences.map((a) => ({ date: a.date }))} days={[1, 2, 3, 4, 5]} colors="reds" />
 *
 * Range:  startDate, endDate, weeks (default 26 weeks up to the latest date)
 * Layout: weekStartsOn (1 = Monday), days (weekdays to show), showWeekdays
 * Every other prop goes to HeatmapChart (colors, levels, thresholds,
 * selected / onSelect, onCellClick, tooltip, loading…). Days outside the
 * range are left blank; days with no records show as empty grey dots.
 */
export default function CalendarHeatmap({
  data,
  startDate,
  endDate,
  weeks = 26,
  weekStartsOn = 1,
  days,
  showWeekdays = false,
  locale,
  valueLabel = (v) => (v === 1 ? "activity" : "activities"),
  ...heatmapProps
}) {
  const calendar = useMemo(
    () => buildCalendar({ data, startDate, endDate, weeks, weekStartsOn, days, locale }),
    [data, startDate, endDate, weeks, weekStartsOn, days, locale]
  );
  const dateFmt = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" }),
    [locale]
  );

  return (
    <HeatmapChart
      cellShape="circle"
      maxCellSize={18}
      cellGap={5}
      levels={4}
      min={0}
      columnLabelPosition="top"
      legendVariant="ranges"
      emptyText="No activity"
      showShare={false}
      ariaLabel="Activity calendar"
      rowLabelEvery={calendar.rows.length > 5 ? 2 : 1}
      {...heatmapProps}
      rows={showWeekdays ? calendar.rows : calendar.rows.map((r) => ({ key: r.key, label: "" }))}
      columns={calendar.columns}
      columnGroups={calendar.groups}
      data={calendar.cells}
      valueLabel={valueLabel}
      cellLabel={(cell) => dateFmt.format(cell.datum.date)}
    />
  );
}
