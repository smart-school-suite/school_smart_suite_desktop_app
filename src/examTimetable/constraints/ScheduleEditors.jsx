import { format, parseISO, startOfWeek } from "date-fns";
import { CalendarRange, Check, CircleCheck, Clock } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import LimitInput from "../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/LimitInput";
import { Note, OptionTile, Section, Stats } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { isRange, toMinutes } from "../../utils/examTimetable/buildRequest";
import { formatDuration } from "../../utils/semesterTimetable/timeUtils";
import { makeExamConstraintEditor } from "./ExamConstraintWizard";
import { ExamDateSelect, formatExamDate, SetupNotice, TimeRange } from "./fields";
import { useKindState, useTimetableKind } from "../TimetableKindContext";
import Button from "../../components/Buttons/Button";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import T, { tr } from "../../i18n/T";

const useConstraint = (key) => useKindState((state) => state.constraints?.[key]);
const usePatch = (key) => {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  return (changes) => dispatch(kind.actions.patchConstraint({ key, patch: changes }));
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const examLength = (constraints) => Number(constraints.session_duration?.duration) || 0;
const dailyMinutes = (op) => (isRange(op.start_time, op.end_time) ? toMinutes(op.end_time) - toMinutes(op.start_time) : null);

/** The rows of a per-date list, each with an add and a remove button, as in the semester exceptions steps. */
function DateRows({ label, hint, addLabel, rows, onAdd, renderRow, onRemove, empty }) {
  return (
    <Section
      label={label}
      hint={hint}
      action={
        <Button variant="link" icon="lucide:plus" onClick={onAdd}>
          {addLabel}
        </Button>
      }
    >
      {rows.length === 0 ? (
        <span className="cw-muted font-size-xs">{empty}</span>
      ) : (
        rows.map((row, index) => {
          const { head, body } = renderRow(row, index);
          return (
            <div key={index} className="cw-panel d-flex flex-column gap-2 mb-2">
              <div className="d-flex flex-row align-items-center gap-2">
                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                  {head}
                </div>
                <Button variant="ghost" size="sm" danger icon="lucide:trash-2" onClick={() => onRemove(index)} aria-label={tr("Remove")} title={tr("Remove")} />
              </div>
              {body}
            </div>
          );
        })
      )}
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/* Exam hours (operational period)                                            */
/* -------------------------------------------------------------------------- */

function DailyHoursStep({ constraints }) {
  const op = useConstraint("operational_period");
  const patch = usePatch("operational_period");
  const minutes = dailyMinutes(op);
  const length = examLength(constraints);

  return (
    <Section label={tr("Every exam date")} hint={tr("No exam starts before or ends after these times.")}>
      <TimeRange start={op.start_time} end={op.end_time} onStart={(value) => patch({ start_time: value })} onEnd={(value) => patch({ end_time: value })} />
      {minutes !== null ? (
        <Stats
          items={[
            { label: tr("Exam hours a day"), value: formatDuration(minutes) },
            ...(length ? [{ label: tr("Exams that fit one after another"), value: Math.floor(minutes / length) }] : []),
          ]}
        />
      ) : (
        <Note icon="lucide:triangle-alert"><T>The end time must be after the start time.</T></Note>
      )}
    </Section>
  );
}

const isWeekend = (date) => [0, 6].includes(parseISO(date).getDay());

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

function ExcludedDatesStep({ setup }) {
  const op = useConstraint("operational_period");
  const patch = usePatch("operational_period");
  const exclusions = op.date_exclusions ?? [];
  const open = setup.dates.filter((date) => !exclusions.includes(date)).length;
  const openWeekends = setup.dates.filter((date) => isWeekend(date) && !exclusions.includes(date));
  const toggle = (date) =>
    patch({ date_exclusions: exclusions.includes(date) ? exclusions.filter((item) => item !== date) : [...exclusions, date] });

  const action = openWeekends.length ? (
    <Button variant="link" onClick={() => patch({ date_exclusions: [...exclusions, ...openWeekends] })}>
      <T>Exclude weekends</T>
    </Button>
  ) : exclusions.length ? (
    <Button variant="link" onClick={() => patch({ date_exclusions: [] })}>
      <T>Include every date</T>
    </Button>
  ) : null;

  return (
    <Section
      label={tr("Exam dates")}
      hint={
        setup.dates.length
          ? tr("{{open}} of {{total}} dates have exams. Select a date to exclude it.", { open, total: setup.dates.length })
          : undefined
      }
      action={setup.dates.length ? action : null}
    >
      <SetupNotice {...setup} />
      <DateCalendar
        dates={setup.dates}
        renderTile={(date) => {
          const excluded = exclusions.includes(date);
          return (
            <DateTile
              date={date}
              tone={excluded ? "off" : "on"}
              caption={excluded ? tr("Off") : undefined}
              pressed={!excluded}
              label={excluded ? tr("no exams") : tr("exams can take place")}
              onClick={() => toggle(date)}
            />
          );
        }}
      />
    </Section>
  );
}

/** The dates in weeks, one calendar row per week with each date in its weekday's column, so weeks line up. */
function DateCalendar({ dates, renderTile }) {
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
function DateTile({ date, tone = "neutral", caption, pressed, label, onClick, disabled = false }) {
  const off = tone === "off";
  // Without onClick the tile only shows the date (the review).
  const Tag = onClick || disabled ? "button" : "div";
  return (
    <Tag
      {...(Tag === "button" ? { type: "button", onClick, disabled, "aria-pressed": pressed } : { role: "img" })}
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

/** Morning and afternoon halves of the daily hours, split at the half hour nearest the middle. */
const halves = (start, end) => {
  if (!isRange(start, end)) return null;
  const middle = Math.round((toMinutes(start) + toMinutes(end)) / 2 / 30) * 30;
  const clock = (value) => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
  return { morning: [start, clock(middle)], afternoon: [clock(middle), end] };
};

const same = (item, range) => Boolean(range) && item.start_time === range[0] && item.end_time === range[1];

/** A tile is narrow: "Morning" or "Afternoon" for the presets, else the start time. */
const ownHoursCaption = (item, split) =>
  same(item, split?.morning) ? tr("Morning") : same(item, split?.afternoon) ? tr("Afternoon") : isRange(item.start_time, item.end_time) ? `${item.start_time}–` : tr("Own hours");

function DifferentHoursStep({ setup }) {
  const op = useConstraint("operational_period");
  const patch = usePatch("operational_period");
  const exceptions = op.date_exceptions ?? [];
  const exclusions = op.date_exclusions ?? [];
  const daily = isRange(op.start_time, op.end_time) ? `${op.start_time} – ${op.end_time}` : null;
  const split = halves(op.start_time, op.end_time);
  // Bumped by a preset, so that row's time inputs (which keep their own text) show the new times.
  const [presetRuns, setPresetRuns] = useState({});
  const indexOf = (date) => exceptions.findIndex((item) => item.date === date);
  const update = (index, changes) => patch({ date_exceptions: exceptions.map((item, i) => (i === index ? { ...item, ...changes } : item)) });
  const remove = (index) => patch({ date_exceptions: exceptions.filter((_, i) => i !== index) });
  const toggle = (date) => {
    const index = indexOf(date);
    if (index >= 0) remove(index);
    else patch({ date_exceptions: [...exceptions, { date, start_time: split?.morning[0] ?? op.start_time, end_time: split?.morning[1] ?? op.end_time }] });
  };
  const hoursCaption = (item) => ownHoursCaption(item, split);
  // In date order; rows from before dates were picked here may still have no date.
  const rows = exceptions
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (a.item.date ?? "9999").localeCompare(b.item.date ?? "9999"));

  return (
    <div className="d-flex flex-column gap-4">
      <Section
        label={tr("Pick the dates")}
        hint={
          daily
            ? tr("Every other date uses the daily hours, {{hours}}. A new date starts as a morning, which you can change below.", { hours: daily })
            : tr("Every other date uses the daily hours.")
        }
      >
        <SetupNotice {...setup} />
        <DateCalendar
          dates={setup.dates}
          renderTile={(date) => {
            if (exclusions.includes(date)) {
              return <DateTile date={date} tone="off" caption={tr("Off")} label={tr("no exams")} disabled />;
            }
            const own = exceptions[indexOf(date)];
            return (
              <DateTile
                date={date}
                tone={own ? "on" : "neutral"}
                caption={own ? hoursCaption(own) : undefined}
                pressed={Boolean(own)}
                label={own ? tr("its own hours") : tr("daily hours")}
                onClick={() => toggle(date)}
              />
            );
          }}
        />
      </Section>

      <Section
        label={tr("Their hours")}
        hint={rows.length ? tr("{{count}} dates with their own hours.", { count: rows.length }) : undefined}
      >
        {rows.length === 0 ? (
          <div className="d-flex align-items-center gap-2 rounded-3 p-2 font-size-xs text-iron-500" style={{ border: "1px dashed var(--line, var(--iron-200))" }}>
            <Clock size={14} className="flex-shrink-0" />
            {daily ? tr("No date has its own hours: every exam date runs {{hours}}.", { hours: daily }) : tr("No date has its own hours.")}
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {rows.map(({ item, index }) => {
              const minutes = isRange(item.start_time, item.end_time) ? toMinutes(item.end_time) - toMinutes(item.start_time) : null;
              const preset = (range) => {
                update(index, { start_time: range[0], end_time: range[1] });
                setPresetRuns((runs) => ({ ...runs, [item.date ?? index]: (runs[item.date ?? index] ?? 0) + 1 }));
              };
              const is = (range) => same(item, range);
              return (
                <div key={item.date ?? `row-${index}`} className="rounded-3 border p-2 d-flex flex-column gap-2" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
                  <div className="d-flex align-items-center gap-2">
                    <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                      {item.date ? (
                        <span className="fw-semibold">{formatExamDate(item.date, "EEEE d MMMM")}</span>
                      ) : (
                        <ExamDateSelect
                          value={item.date}
                          dates={setup.dates.filter((date) => !exclusions.includes(date))}
                          exclude={exceptions.map((other) => other.date)}
                          onChange={(date) => update(index, { date })}
                        />
                      )}
                      <span className="font-size-xs text-iron-500">
                        {minutes !== null ? tr("{{hours}} of exams", { hours: formatDuration(minutes) }) : tr("The end time must be after the start time.")}
                      </span>
                    </div>
                    {split && (
                      <div className="d-flex gap-1 flex-shrink-0">
                        {[["morning", tr("Morning")], ["afternoon", tr("Afternoon")]].map(([key, text]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => preset(split[key])}
                            aria-pressed={is(split[key])}
                            className={`semester-choice border rounded-pill px-2 py-1 font-size-xs ${is(split[key]) ? "semester-choice--selected" : ""}`}
                          >
                            {text}
                          </button>
                        ))}
                      </div>
                    )}
                    <Button variant="ghost" size="sm" danger icon="lucide:trash-2" onClick={() => remove(index)} aria-label={tr("Remove")} title={tr("Remove")} />
                  </div>
                  <TimeRange
                    key={presetRuns[item.date ?? index] ?? 0}
                    start={item.start_time}
                    end={item.end_time}
                    onStart={(value) => update(index, { start_time: value })}
                    onEnd={(value) => update(index, { end_time: value })}
                  />
                </div>
              );
            })}
          </div>
        )}
      </Section>
    </div>
  );
}

export const OperationalPeriodEditor = makeExamConstraintEditor({
  intro: {
    get title() { return tr("When can exams take place?"); },
    get description() { return tr("The hours of each exam date. The scheduler never places an exam outside them."); },
    points: [
      tr("Every exam starts and ends between the daily start and end time."),
      tr("No exam is placed on a date you exclude, such as a holiday."),
      tr("Some dates can have their own hours, such as a half day."),
    ],
    get example() { return tr("with exam hours 08:00 – 17:00 and 2-hour exams, up to four exams fit one after another on a date."); },
  },
  steps: [
    {
      step: "HOURS",
      get label() { return tr("Daily hours"); },
      get title() { return tr("Daily exam hours"); },
      get description() { return tr("The hours used on every exam date."); },
      get outline() { return tr("When exams can start and must end each day."); },
      Component: DailyHoursStep,
      valid: ({ constraints }) => isRange(constraints.operational_period.start_time, constraints.operational_period.end_time),
    },
    {
      step: "DATES",
      get label() { return tr("Exam dates"); },
      get title() { return tr("Which dates have exams?"); },
      get description() { return tr("Every date of the exam period can have exams unless you exclude it."); },
      get outline() { return tr("Dates without exams, such as holidays."); },
      Component: ExcludedDatesStep,
    },
    {
      step: "EXCEPTIONS",
      get label() { return tr("Different hours"); },
      get title() { return tr("Dates with their own hours"); },
      get description() { return tr("Only for dates that don't use the daily hours."); },
      get outline() { return tr("Dates that start later or end earlier."); },
      Component: DifferentHoursStep,
      valid: ({ constraints }) => (constraints.operational_period.date_exceptions ?? []).every((item) => item.date && isRange(item.start_time, item.end_time)),
    },
  ],
  review: {
    sections: ({ constraints, setup }) => {
      const op = constraints.operational_period;
      const exclusions = op.date_exclusions ?? [];
      const own = Object.fromEntries((op.date_exceptions ?? []).filter((item) => item.date).map((item) => [item.date, item]));
      const daily = dailyMinutes(op);
      const examDates = setup.dates.filter((date) => !exclusions.includes(date));
      const total = examDates.reduce((sum, date) => sum + ((own[date] ? dailyMinutes(own[date]) : daily) ?? 0), 0);
      const split = halves(op.start_time, op.end_time);
      const ownRows = Object.values(own).sort((x, y) => x.date.localeCompare(y.date));
      return [
        {
          label: tr("Daily hours"),
          step: "HOURS",
          rows: [op],
          render: () => (
            <Stats
              items={[
                { label: tr("Every exam date"), value: isRange(op.start_time, op.end_time) ? `${op.start_time} – ${op.end_time}` : "—" },
                { label: tr("Exam dates"), value: examDates.length, unit: ` / ${setup.dates.length}` },
                { label: tr("Exam time in all"), value: total ? formatDuration(total) : "—" },
              ]}
            />
          ),
        },
        {
          label: tr("Your exam period"),
          hint: setup.dates.length
            ? tr("{{open}} of {{total}} dates have exams.", { open: examDates.length, total: setup.dates.length })
            : undefined,
          step: "DATES",
          rows: setup.dates,
          empty: tr("Select an exam to see its dates."),
          render: () => (
            <div className="d-flex flex-column gap-2">
              <DateCalendar
                dates={setup.dates}
                renderTile={(date) =>
                  exclusions.includes(date) ? (
                    <DateTile date={date} tone="off" caption={tr("Off")} label={tr("no exams")} />
                  ) : own[date] ? (
                    <DateTile date={date} tone="on" caption={ownHoursCaption(own[date], split)} label={`${own[date].start_time} – ${own[date].end_time}`} />
                  ) : (
                    <DateTile date={date} label={`${op.start_time} – ${op.end_time}`} />
                  )
                }
              />
              <div className="d-flex flex-wrap align-items-center gap-3 font-size-xs text-iron-500">
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="rounded-1 border" style={{ width: 10, height: 10, backgroundColor: "var(--surface-card, #fff)" }} />
                  <T>Daily hours</T>
                </span>
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="rounded-1" style={{ width: 10, height: 10, border: "1px solid var(--primary-color-500)" }} />
                  <T>Own hours</T>
                </span>
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="rounded-1" style={{ width: 10, height: 10, border: "1px dashed var(--line, var(--iron-200))" }} />
                  <T>No exams</T>
                </span>
              </div>
            </div>
          ),
        },
        {
          label: tr("Different hours"),
          step: "EXCEPTIONS",
          rows: ownRows.map((item) => {
            const minutes = dailyMinutes(item);
            return {
              label: formatExamDate(item.date, "EEE d MMM"),
              value: `${item.start_time} – ${item.end_time}${minutes ? ` · ${formatDuration(minutes)}` : ""}`,
            };
          }),
          empty: tr("Every date uses the daily hours."),
        },
      ];
    },
  },
  get saveLabel() { return tr("Save exam hours"); },
  get savedTitle() { return tr("Exam Hours Saved"); },
});

/* -------------------------------------------------------------------------- */
/* Exam length (session duration)                                             */
/* -------------------------------------------------------------------------- */

const DURATIONS = [60, 90, 120, 150, 180, 240];
const lengthsWith = (value) => (DURATIONS.includes(value) || !value ? DURATIONS : [...DURATIONS, value].sort((a, b) => a - b));

function DefaultLengthStep({ constraints }) {
  const duration = useConstraint("session_duration");
  const patch = usePatch("session_duration");
  const minutes = Number(duration.duration);
  const day = dailyMinutes(constraints.operational_period);

  return (
    <Section label={tr("Every exam lasts")} hint={day ? tr("A length longer than the daily exam hours won't fit on a date.") : undefined}>
      <div className="cw-options" role="radiogroup" aria-label={tr("Exam length")}>
        {lengthsWith(minutes).map((length) => (
          <OptionTile
            key={length}
            selected={minutes === length}
            onClick={() => patch({ duration: length })}
            title={formatDuration(length)}
            meta={day ? (length > day ? tr("Longer than the exam hours") : plural(Math.floor(day / length), "exam a day", "exams a day")) : `${length} min`}
          />
        ))}
      </div>
    </Section>
  );
}

/** The next preset after the default (a practical exam usually runs longer), else the one before. */
const firstOwnLength = (base) => DURATIONS.find((length) => length > base) ?? [...DURATIONS].reverse().find((length) => length < base) ?? base;

function CourseLengthsStep({ setup }) {
  const duration = useConstraint("session_duration");
  const patch = usePatch("session_duration");
  const exceptions = duration.course_exceptions ?? [];
  const base = Number(duration.duration) || 0;
  const [query, setQuery] = useState("");
  const indexOf = (courseId) => exceptions.findIndex((item) => item.course_id === courseId);
  const update = (index, changes) => patch({ course_exceptions: exceptions.map((item, i) => (i === index ? { ...item, ...changes } : item)) });
  const toggle = (courseId) => {
    const index = indexOf(courseId);
    if (index >= 0) patch({ course_exceptions: exceptions.filter((_, i) => i !== index) });
    else patch({ course_exceptions: [...exceptions, { course_id: courseId, duration: firstOwnLength(base) }] });
  };

  const needle = query.trim().toLowerCase();
  // By title, and kept in place when selected so the list doesn't jump.
  const courses = [...setup.courses]
    .sort((x, y) => (x.course_title ?? "").localeCompare(y.course_title ?? ""))
    .filter((course) => !needle || `${course.course_title ?? ""} ${course.course_code ?? ""}`.toLowerCase().includes(needle));
  // Rows saved for a course that is no longer on the exam.
  const orphans = exceptions.filter((item) => item.course_id && !setup.courses.some((course) => course.course_id === item.course_id)).length;

  return (
    <Section
      label={tr("Courses")}
      hint={
        base
          ? tr("Select a course to give its exam its own length. Every other course's exam lasts {{length}}.", { length: formatDuration(base) })
          : tr("Select a course to give its exam its own length.")
      }
      action={
        exceptions.length > 0 && (
          <Button variant="link" onClick={() => patch({ course_exceptions: [] })}>
            <T>Clear all</T>
          </Button>
        )
      }
    >
      <SetupNotice {...setup} />
      {setup.courses.length > 0 && (
        <div className="d-flex flex-column gap-2">
          <div className="d-flex align-items-center gap-2">
            <div className="flex-grow-1">
              <SearchInput placeholder={tr("Find a course by title or code")} value={query} onChange={setQuery} />
            </div>
            <span className="font-size-xs text-iron-500 text-nowrap">
              {tr("{{count}} of {{total}} with their own length", { count: exceptions.length, total: setup.courses.length })}
            </span>
          </div>

          {courses.length === 0 ? (
            <span className="cw-muted font-size-xs">{tr("No course matches “{{query}}”.", { query: query.trim() })}</span>
          ) : (
            <ul className="list-unstyled m-0 rounded-3 border d-flex flex-column" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
              {courses.map((course, row) => {
                const index = indexOf(course.course_id);
                const own = index >= 0 ? exceptions[index] : null;
                const length = Number(own?.duration);
                return (
                  <li key={course.course_id} className={`d-flex flex-column ${row ? "border-top" : ""}`}>
                    <button
                      type="button"
                      onClick={() => toggle(course.course_id)}
                      aria-pressed={Boolean(own)}
                      className="transparent-bg border-0 w-100 d-flex align-items-center gap-2 px-2 py-2 text-start hover-bg-iron-50"
                    >
                      <span
                        className={`d-grid place-items-center rounded-1 flex-shrink-0 ${own ? "primary-background text-white" : "border"}`}
                        style={{ width: "1rem", height: "1rem" }}
                        aria-hidden="true"
                      >
                        {own && <Check size={11} strokeWidth={3} />}
                      </span>
                      <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                        <span className="fw-medium text-truncate" title={course.course_title}>{course.course_title}</span>
                        {course.course_code && <span className="font-size-xs text-iron-500">{course.course_code}</span>}
                      </span>
                      <span className={`font-size-xs text-nowrap tabular-nums ${own ? "text-primary-600 fw-semibold" : "text-iron-500"}`}>
                        {own ? formatDuration(length) : base ? tr("{{length}} · default", { length: formatDuration(base) }) : null}
                      </span>
                    </button>
                    {own && (
                      <div className="d-flex flex-wrap gap-1 pe-2 pb-2" role="radiogroup" aria-label={tr("Exam length of {{course}}", { course: course.course_title })} style={{ paddingLeft: "2rem" }}>
                        {lengthsWith(length).map((option) => (
                          <button
                            key={option}
                            type="button"
                            role="radio"
                            aria-checked={length === option}
                            onClick={() => update(index, { duration: option })}
                            className={`semester-choice border rounded-pill px-2 py-1 font-size-xs tabular-nums ${length === option ? "semester-choice--selected fw-semibold" : ""}`}
                          >
                            {formatDuration(option)}
                            {option === base && <span className="text-iron-500 fw-normal"> · {tr("default")}</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {orphans > 0 && (
            <Note icon="lucide:triangle-alert">
              {tr("{{count}} saved course lengths are for courses no longer on this exam. They are ignored; Clear all removes them.", { count: orphans })}
            </Note>
          )}
        </div>
      )}
    </Section>
  );
}

export const SessionDurationEditor = makeExamConstraintEditor({
  intro: {
    get title() { return tr("How long does an exam last?"); },
    get description() { return tr("One length for every exam, with courses that need more or less time."); },
    points: [
      tr("Each course's exam is placed as one sitting of this length."),
      tr("A course with its own length uses that length instead."),
      tr("An exam always fits inside the exam hours of its date."),
    ],
    get example() { return tr("2-hour exams, with a 3-hour practical exam for one course."); },
  },
  steps: [
    {
      step: "DEFAULT",
      get label() { return tr("Exam length"); },
      get title() { return tr("How long is an exam?"); },
      get description() { return tr("Used for every course without its own length."); },
      get outline() { return tr("The length of every exam."); },
      Component: DefaultLengthStep,
      valid: ({ constraints }) => examLength(constraints) > 0,
    },
    {
      step: "COURSES",
      get label() { return tr("Course lengths"); },
      get title() { return tr("Courses with their own length"); },
      get description() { return tr("Only for courses whose exam is longer or shorter."); },
      get outline() { return tr("Courses whose exam is longer or shorter."); },
      Component: CourseLengthsStep,
      valid: ({ constraints }) => (constraints.session_duration.course_exceptions ?? []).every((item) => item.course_id && Number(item.duration) > 0),
    },
  ],
  review: {
    sections: ({ constraints, setup }) => {
      const duration = constraints.session_duration;
      const base = Number(duration.duration) || 0;
      const day = dailyMinutes(constraints.operational_period);
      const byId = Object.fromEntries(setup.courses.map((course) => [course.course_id, course]));
      // Longest first; lengths saved for courses no longer on the exam last.
      const own = (duration.course_exceptions ?? [])
        .filter((item) => item.course_id)
        .map((item) => ({ ...item, minutes: Number(item.duration) || 0, course: byId[item.course_id] }))
        .sort((x, y) => Number(!x.course) - Number(!y.course) || y.minutes - x.minutes);
      const onExam = own.filter((item) => item.course).length;
      const signed = (minutes) => `${minutes > 0 ? "+" : "−"}${formatDuration(Math.abs(minutes))}`;

      return [
        {
          label: tr("Exam length"),
          step: "DEFAULT",
          rows: [duration],
          render: () => (
            <Stats
              items={[
                { label: tr("Every exam"), value: base ? formatDuration(base) : tr("Not set") },
                ...(day && base ? [{ label: tr("Exams a day"), value: Math.floor(day / base) }] : []),
                ...(setup.courses.length ? [{ label: tr("Courses on this length"), value: setup.courses.length - onExam, unit: ` / ${setup.courses.length}` }] : []),
              ]}
            />
          ),
        },
        {
          label: tr("Courses with their own length"),
          hint: own.length ? tr("{{count}} courses, longest first.", { count: own.length }) : undefined,
          step: "COURSES",
          rows: own,
          empty: tr("Every course's exam lasts the exam length."),
          render: () => (
            <ul className="list-unstyled m-0 rounded-3 border d-flex flex-column" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
              {own.map((item, row) => {
                const delta = base ? item.minutes - base : 0;
                const tooLong = Boolean(day) && item.minutes > day;
                return (
                  <li key={item.course_id} className={`d-flex align-items-center gap-2 px-2 py-2 ${row ? "border-top" : ""} ${item.course ? "" : "opacity-50"}`}>
                    <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                      <span className="fw-medium text-truncate" title={item.course?.course_title}>
                        {item.course?.course_title ?? tr("A course no longer on this exam")}
                      </span>
                      <span className={`font-size-xs ${tooLong ? "text-red-700" : "text-iron-500"}`}>
                        {tooLong
                          ? tr("Longer than the exam hours of a date ({{hours}}): it can't be placed.", { hours: formatDuration(day) })
                          : item.course
                            ? item.course.course_code ?? "—"
                            : tr("Ignored")}
                      </span>
                    </span>
                    {delta !== 0 && (
                      <span className={`font-size-xs tabular-nums text-nowrap ${delta > 0 ? "text-primary-600" : "text-iron-500"}`}>
                        {tr("{{delta}} vs default", { delta: signed(delta) })}
                      </span>
                    )}
                    <span
                      className={`rounded-pill border px-2 py-1 font-size-xs fw-semibold tabular-nums text-nowrap ${delta > 0 ? "primary-background-50 color-primary" : ""}`}
                      style={{ minWidth: "3.5rem", textAlign: "center" }}
                    >
                      {formatDuration(item.minutes)}
                    </span>
                  </li>
                );
              })}
            </ul>
          ),
        },
      ];
    },
  },
  get saveLabel() { return tr("Save exam length"); },
  get savedTitle() { return tr("Exam Length Saved"); },
});

/* -------------------------------------------------------------------------- */
/* Exams per day (student daily load)                                         */
/* -------------------------------------------------------------------------- */

function DailyLimitsStep() {
  const load = useConstraint("student_daily_load_range");
  const patch = usePatch("student_daily_load_range");

  return (
    <>
      <Section>
        <div className="cw-limit-pair">
          <LimitInput
            label={tr("Fewest")}
            unit={tr("exams on a day with exams")}
            hint={null}
            value={load.min_sessions}
            max={Number.isInteger(load.max_sessions) ? load.max_sessions : 10}
            onChange={(value) => patch({ min_sessions: value })}
          />
          <LimitInput
            label={tr("Most")}
            unit={tr("exams a day")}
            hint={null}
            value={load.max_sessions}
            min={Math.max(1, Number.isInteger(load.min_sessions) ? load.min_sessions : 1)}
            max={10}
            onChange={(value) => patch({ max_sessions: value })}
          />
        </div>
      </Section>
      <Section>
        <Note>
          <T>The scheduler keeps every date within this range when it can. A date that has to go over it is reported as a request not honoured.</T>
        </Note>
      </Section>
    </>
  );
}

const examsLabel = (count) => (count === 1 ? tr("1 exam") : tr("{{count}} exams", { count }));

function DailyLimitDatesStep({ setup, constraints }) {
  const load = useConstraint("student_daily_load_range");
  const patch = usePatch("student_daily_load_range");
  const exceptions = load.date_exceptions ?? [];
  const excluded = constraints.operational_period?.date_exclusions ?? [];
  const most = Number.isInteger(load.max_sessions) ? load.max_sessions : 1;
  const fewest = Number(load.min_sessions) || 0;
  // A different date is usually a lighter one: start one below the default maximum.
  const startAt = Math.max(1, most - 1);
  const choices = Array.from({ length: Math.max(4, most + 1) }, (_, i) => i + 1);
  const indexOf = (date) => exceptions.findIndex((item) => item.date === date);
  const update = (index, changes) => patch({ date_exceptions: exceptions.map((item, i) => (i === index ? { ...item, ...changes } : item)) });
  const remove = (index) => patch({ date_exceptions: exceptions.filter((_, i) => i !== index) });
  const toggle = (date) => {
    const index = indexOf(date);
    if (index >= 0) remove(index);
    else patch({ date_exceptions: [...exceptions, { date, max_sessions: startAt, min_sessions: 0 }] });
  };
  // In date order; rows saved before dates were picked here may still have no date.
  const rows = exceptions
    .map((item, index) => ({ item, index }))
    .sort((x, y) => (x.item.date ?? "9999").localeCompare(y.item.date ?? "9999"));
  const range = fewest && fewest !== most ? tr("{{fewest}} to {{most}} exams", { fewest, most }) : tr("at most {{most}}", { most: examsLabel(most) });

  return (
    <div className="d-flex flex-column gap-4">
      <Section
        label={tr("Pick the dates")}
        hint={tr("Every other date allows {{range}} a student. A new date starts one exam lower.", { range })}
      >
        <SetupNotice {...setup} />
        <DateCalendar
          dates={setup.dates}
          renderTile={(date) => {
            if (excluded.includes(date)) return <DateTile date={date} tone="off" caption={tr("Off")} label={tr("no exams")} disabled />;
            const own = exceptions[indexOf(date)];
            return (
              <DateTile
                date={date}
                tone={own ? "on" : "neutral"}
                caption={own ? tr("Max {{count}}", { count: own.max_sessions }) : undefined}
                pressed={Boolean(own)}
                label={own ? tr("at most {{count}}", { count: examsLabel(own.max_sessions) }) : tr("default limit")}
                onClick={() => toggle(date)}
              />
            );
          }}
        />
      </Section>

      <Section label={tr("Their limit")} hint={rows.length ? tr("{{count}} dates with their own limit.", { count: rows.length }) : undefined}>
        {rows.length === 0 ? (
          <div className="d-flex align-items-center gap-2 rounded-3 p-2 font-size-xs text-iron-500" style={{ border: "1px dashed var(--line, var(--iron-200))" }}>
            <CalendarRange size={14} className="flex-shrink-0" />
            {tr("No date has its own limit: every date allows {{range}}.", { range })}
          </div>
        ) : (
          <ul className="list-unstyled m-0 rounded-3 border d-flex flex-column" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
            {rows.map(({ item, index }, row) => (
              <li key={item.date ?? `row-${index}`} className={`d-flex flex-column gap-2 p-2 ${row ? "border-top" : ""}`}>
                <div className="d-flex align-items-center gap-2">
                  <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                    {item.date ? (
                      <span className="fw-semibold">{formatExamDate(item.date, "EEEE d MMMM")}</span>
                    ) : (
                      <ExamDateSelect
                        value={item.date}
                        dates={setup.dates.filter((date) => !excluded.includes(date))}
                        exclude={exceptions.map((other) => other.date)}
                        onChange={(date) => update(index, { date })}
                      />
                    )}
                    <span className="font-size-xs text-iron-500">
                      {tr("At most {{count}} for a student on this date", { count: examsLabel(item.max_sessions) })}
                    </span>
                  </div>
                  <Button variant="ghost" size="sm" danger icon="lucide:trash-2" onClick={() => remove(index)} aria-label={tr("Remove")} title={tr("Remove")} />
                </div>
                <div className="d-flex flex-wrap gap-1" role="radiogroup" aria-label={tr("Most exams on this date")}>
                  {(choices.includes(item.max_sessions) ? choices : [...choices, item.max_sessions].sort((x, y) => x - y)).map((count) => (
                    <button
                      key={count}
                      type="button"
                      role="radio"
                      aria-checked={item.max_sessions === count}
                      onClick={() => update(index, { max_sessions: count })}
                      className={`semester-choice border rounded-pill px-2 py-1 font-size-xs tabular-nums ${item.max_sessions === count ? "semester-choice--selected fw-semibold" : ""}`}
                    >
                      {examsLabel(count)}
                      {count === most && <span className="text-iron-500 fw-normal"> · {tr("default")}</span>}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

const validLoad = (load) => Number.isInteger(load.max_sessions) && load.max_sessions >= 1 && Number(load.min_sessions) <= load.max_sessions;

export const DailyLoadEditor = makeExamConstraintEditor({
  intro: {
    get title() { return tr("How many exams a day?"); },
    get description() { return tr("Set the fewest and most exams the students sit in one day. Any date can have its own limit."); },
    points: [
      tr("Dates are filled up to the most before more exams go on another date."),
      tr("Days that have exams get at least the fewest, grouping exams together."),
      tr("Without a limit, exams are spread over the whole exam period."),
    ],
    get example() { return tr("1 to 2 exams a day: no student sits three exams on one date."); },
  },
  steps: [
    {
      step: "LIMITS",
      get label() { return tr("Default limits"); },
      get title() { return tr("Default limits"); },
      get description() { return tr("For a normal exam date."); },
      get outline() { return tr("The fewest and most exams a day."); },
      Component: DailyLimitsStep,
      valid: ({ constraints }) => validLoad(constraints.student_daily_load_range),
    },
    {
      step: "DATES",
      get label() { return tr("Different dates"); },
      get title() { return tr("Dates with their own limit"); },
      get description() { return tr("Only for dates that need a different maximum."); },
      get outline() { return tr("Dates with a different maximum."); },
      Component: DailyLimitDatesStep,
      valid: ({ constraints }) => (constraints.student_daily_load_range.date_exceptions ?? []).every((item) => item.date && item.max_sessions >= 1),
    },
  ],
  review: {
    sections: ({ constraints, setup }) => {
      const load = constraints.student_daily_load_range;
      const own = Object.fromEntries((load.date_exceptions ?? []).filter((item) => item.date).map((item) => [item.date, item]));
      const excluded = constraints.operational_period?.date_exclusions ?? [];
      const most = Number.isInteger(load.max_sessions) ? load.max_sessions : 0;
      const fewest = Number(load.min_sessions) || 0;
      const examDates = setup.dates.filter((date) => !excluded.includes(date));
      // The most exams a student can sit over the period, with each date at its maximum.
      const capacity = examDates.reduce((sum, date) => sum + (own[date]?.max_sessions ?? most), 0);
      const ownRows = Object.values(own).sort((x, y) => x.date.localeCompare(y.date));
      const range = fewest && fewest !== most ? `${fewest} – ${most}` : `${most}`;

      return [
        {
          label: tr("Default limits"),
          step: "LIMITS",
          rows: [load],
          render: () => (
            <Stats
              items={[
                { label: fewest && fewest !== most ? tr("Exams a day") : tr("Most exams a day"), value: most ? range : "—" },
                { label: tr("Exam dates"), value: examDates.length, unit: ` / ${setup.dates.length}` },
                { label: tr("Most exams in all"), value: capacity || "—" },
              ]}
            />
          ),
        },
        {
          label: tr("Your exam period"),
          hint: ownRows.length
            ? tr("{{count}} dates with their own limit.", { count: ownRows.length })
            : tr("Every exam date uses the default limits."),
          step: "DATES",
          rows: setup.dates,
          empty: tr("Select an exam to see its dates."),
          render: () => (
            <div className="d-flex flex-column gap-2">
              <DateCalendar
                dates={setup.dates}
                renderTile={(date) =>
                  excluded.includes(date) ? (
                    <DateTile date={date} tone="off" caption={tr("Off")} label={tr("no exams")} />
                  ) : own[date] ? (
                    <DateTile date={date} tone="on" caption={tr("Max {{count}}", { count: own[date].max_sessions })} label={tr("at most {{count}}", { count: examsLabel(own[date].max_sessions) })} />
                  ) : (
                    <DateTile date={date} caption={range} label={tr("default limit")} />
                  )
                }
              />
              <div className="d-flex flex-wrap align-items-center gap-3 font-size-xs text-iron-500">
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="rounded-1 border" style={{ width: 10, height: 10, backgroundColor: "var(--surface-card, #fff)" }} />
                  {tr("Default ({{range}} exams)", { range })}
                </span>
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="rounded-1" style={{ width: 10, height: 10, border: "1px solid var(--primary-color-500)" }} />
                  <T>Own limit</T>
                </span>
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="rounded-1" style={{ width: 10, height: 10, border: "1px dashed var(--line, var(--iron-200))" }} />
                  <T>No exams</T>
                </span>
              </div>
            </div>
          ),
        },
        {
          label: tr("Dates with their own limit"),
          step: "DATES",
          rows: ownRows.map((item) => {
            const delta = item.max_sessions - most;
            return {
              label: formatExamDate(item.date, "EEE d MMM"),
              value: `${tr("At most {{count}}", { count: examsLabel(item.max_sessions) })}${most && delta ? ` · ${delta > 0 ? "+" : "−"}${Math.abs(delta)} ${tr("vs default")}` : ""}`,
              muted: excluded.includes(item.date),
            };
          }),
          empty: tr("No date has its own limit."),
        },
      ];
    },
  },
  // Saving turns the limit on, as in the semester classes-per-day drawer.
  onSave: (dispatch, kind) => dispatch(kind.actions.patchConstraint({ key: "student_daily_load_range", patch: { enabled: true } })),
  turnOff: {
    get label() { return tr("Stop limiting exams per day"); },
    isOn: (constraints) => Boolean(constraints.student_daily_load_range?.enabled),
    apply: (dispatch, kind) => dispatch(kind.actions.patchConstraint({ key: "student_daily_load_range", patch: { enabled: false } })),
  },
  get saveLabel() { return tr("Save exam limits"); },
  get savedTitle() { return tr("Exams Per Day Saved"); },
});

/* -------------------------------------------------------------------------- */
/* Candidates per invigilator                                                 */
/* -------------------------------------------------------------------------- */

const RATIOS = [null, 20, 30, 40, 50];

function InvigilationStep({ setup }) {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const ratio = useConstraint("candidates_per_invigilator");
  const candidates = setup.setup?.exam?.candidate_count ?? 0;

  return (
    <>
      <Section label={tr("One invigilator for every")} hint={tr("Each hall always gets at least one invigilator.")}>
        <div className="cw-options" role="radiogroup" aria-label={tr("Invigilators per hall")}>
          {RATIOS.map((value) => (
            <OptionTile
              key={value ?? "hall"}
              selected={(ratio ?? null) === value}
              onClick={() => dispatch(kind.actions.setConstraint({ key: "candidates_per_invigilator", value }))}
              title={value ? `${value} candidates` : tr("Each hall")}
              meta={value ? (candidates ? `${Math.ceil(candidates / value)} for ${candidates} candidates` : undefined) : tr("One per hall")}
            />
          ))}
        </div>
      </Section>
      {candidates > 0 && (
        <Section>
          <Stats
            items={[
              { label: tr("Candidates"), value: candidates },
              { label: tr("Invigilators available"), value: setup.invigilators.length },
            ]}
          />
        </Section>
      )}
      <Section>
        <Note><T>Nobody invigilates an exam for a course they teach. That rule is always applied.</T></Note>
      </Section>
    </>
  );
}

export const InvigilationEditor = makeExamConstraintEditor({
  intro: {
    get title() { return tr("How many invigilators per hall?"); },
    get description() { return tr("How many candidates one invigilator watches over."); },
    points: [
      tr("Every hall used by an exam gets its own invigilators, at least one."),
      tr("Teachers are never given the exam of a course they teach."),
      tr("Whoever has invigilated least is picked first."),
    ],
    get example() { return tr("one per 30 candidates: a hall seating 70 gets 3 invigilators."); },
  },
  steps: [
    {
      step: "RATIO",
      get label() { return tr("Invigilators"); },
      get title() { return tr("Invigilators per hall"); },
      get description() { return tr("One per hall, or one for a number of candidates."); },
      get outline() { return tr("How many candidates one invigilator watches."); },
      Component: InvigilationStep,
    },
  ],
  review: {
    sections: ({ constraints }) => [
      {
        label: tr("Invigilators"),
        step: "RATIO",
        rows: [
          {
            label: tr("Each hall"),
            value: Number(constraints.candidates_per_invigilator) > 0
              ? tr("One per {{count}} candidates", { count: constraints.candidates_per_invigilator })
              : tr("One per hall"),
          },
        ],
      },
    ],
  },
  get saveLabel() { return tr("Save invigilation"); },
  get savedTitle() { return tr("Invigilation Saved"); },
});
