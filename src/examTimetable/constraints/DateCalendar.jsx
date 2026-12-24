import { format, parseISO, startOfWeek } from "date-fns";
import { CircleCheck } from "lucide-react";
import { tr } from "../../i18n/T";
import { formatExamDate } from "./fields";

/** The exam period's dates in weeks (Monday first), so long periods read as rows of days. */
const weeksOf = (dates) => {
  const weeks = [];
  dates.forEach((date) => {
    const monday = format(startOfWeek(parseISO(date), { weekStartsOn: 1 }), "yyyy-MM-dd");
    const last = weeks[weeks.length - 1];
    if (last?.monday === monday) last.dates.push(date);
    else weeks.push({ monday, dates: [date] });
  });
  return weeks;
};

/** The dates in weeks, one calendar row per week with each date in its weekday's column, so weeks line up. */
export function DateCalendar({ dates, renderTile }) {
  const weeks = weeksOf(dates);
  return (
    <div className="d-flex flex-column gap-3">
      {weeks.map((week, index) => (
        <div key={week.monday} className="d-flex flex-column gap-2">
          {weeks.length > 1 && (
            <div className="d-flex align-items-baseline gap-2 font-size-xs">
              <span className="fw-semibold">{tr("Week {{number}}", { number: index + 1 })}</span>
              <span className="text-iron-500">
                {formatExamDate(week.dates[0], "d MMM")} – {formatExamDate(week.dates[week.dates.length - 1], "d MMM")}
              </span>
            </div>
          )}
          <div className="d-grid gap-1" style={{ gridTemplateColumns: "repeat(7, minmax(0, 1fr))" }}>
            {week.dates.map((date) => (
              <div key={date} style={{ gridColumn: ((parseISO(date).getDay() + 6) % 7) + 1, minWidth: 0 }}>
                {renderTile(date)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * One date: weekday, day number and a caption (the month by default).
 * tone "on": primary border and a check; "off": dashed and struck out;
 * "neutral": soft border that highlights on hover.
 */
export function DateTile({ date, tone = "neutral", caption, pressed, label, onClick, disabled = false }) {
  const off = tone === "off";
  // Without onClick the tile only shows the date (the review).
  const Tag = onClick || disabled ? "button" : "div";
  return (
    <Tag
      // aria-disabled, not disabled: a locked date keeps its colours (browsers grey out disabled buttons).
      {...(Tag === "button" ? { type: "button", onClick: disabled ? undefined : onClick, "aria-disabled": disabled || undefined, "aria-pressed": pressed } : { role: "img" })}
      aria-label={`${formatExamDate(date, "EEEE d MMMM")}${label ? `: ${label}` : ""}`}
      className={`position-relative w-100 d-flex flex-column align-items-center gap-1 rounded-3 px-1 py-2 text-center ${off ? "transparent-bg" : ""} ${tone === "neutral" ? `border ${Tag === "button" ? "semester-choice" : ""}` : ""}`}
      style={{
        ...(tone !== "off" && { backgroundColor: "var(--surface-card, #fff)" }),
        ...(tone === "on" && { border: "1px solid color-mix(in srgb, var(--primary-color-500) 55%, transparent)" }),
        ...(off && { border: "1px dashed var(--line, var(--iron-200))" }),
        ...(disabled && { cursor: "not-allowed" }),
        transition: "border-color 0.12s ease, opacity 0.12s ease",
      }}
    >
      {tone === "on" && (
        <CircleCheck size={12} className="text-primary-500 position-absolute" style={{ top: "0.3rem", right: "0.3rem" }} aria-hidden="true" />
      )}
      <span className={`font-size-xs text-uppercase fw-medium ${off ? "text-iron-400" : "text-iron-500"}`} style={{ letterSpacing: "0.04em" }}>
        {formatExamDate(date, "EEE")}
      </span>
      <span className={`fs-5 fw-semibold lh-1 tabular-nums ${off ? "text-iron-400 text-decoration-line-through" : ""}`}>
        {formatExamDate(date, "d")}
      </span>
      <span className={`font-size-xs text-truncate mw-100 ${off ? "text-iron-400" : tone === "on" ? "text-primary-600 fw-medium" : "text-iron-500"}`}>
        {caption ?? formatExamDate(date, "MMM")}
      </span>
    </Tag>
  );
}
