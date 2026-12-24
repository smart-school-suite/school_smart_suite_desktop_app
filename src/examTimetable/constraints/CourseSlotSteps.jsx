import { Check, CircleSlash, Lock, Users } from "lucide-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { EmptyState, Note, Section } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import Button from "../../components/Buttons/Button";
import { fromMinutes, isRange, toMinutes } from "../../utils/examTimetable/buildRequest";
import { formatDuration } from "../../utils/semesterTimetable/timeUtils";
import { formatExamDate, SetupNotice } from "./fields";
import { buildGenerateRequest } from "../../utils/examTimetable/buildRequest";
import { getExamCourseSlotOptions } from "../../services/examTimetableGeneration";
import { useKindState } from "../TimetableKindContext";
import { useTimetableKind } from "../TimetableKindContext";
import T, { tr } from "../../i18n/T";

/*
 * The steps of the requested exam times drawer after "Which dates?": choose the
 * courses, then pick each course's time from the times that can work. Every
 * course of an exam is sat by the same students, so two of its exams never
 * overlap; the options follow from the exam hours, each course's exam length,
 * the joint course times and the exams-per-day limit.
 */

const KEY = "course_requested_slot";
// Start times are offered on the hour, plus right after each requested or joint exam.
const STEP = 60;

const card = { backgroundColor: "var(--surface-card, #fff)" };

/** Exam length of a course from the session duration constraint. */
export const courseLength = (constraints, courseId) => {
  const duration = constraints.session_duration;
  const exception = (duration.course_exceptions ?? []).find((item) => item.course_id === courseId);
  return Number(exception?.duration ?? duration.duration) || 120;
};

/** The exam hours of a date: its own hours, else the daily hours. */
const hoursOf = (constraints, date) => {
  const op = constraints.operational_period ?? {};
  const own = (op.date_exceptions ?? []).find((item) => item.date === date);
  const start = own?.start_time ?? op.start_time;
  const end = own?.end_time ?? op.end_time;
  return isRange(start, end) ? { start: toMinutes(start), end: toMinutes(end) } : null;
};

/** The most exams a student sits on a date, when the exams-per-day limit is on. */
const dailyMax = (constraints, date) => {
  const load = constraints.student_daily_load_range;
  if (!load?.enabled) return null;
  const own = (load.date_exceptions ?? []).find((item) => item.date === date);
  return Number(own?.max_sessions ?? load.max_sessions) || null;
};

const overlaps = (a, b) => a.start < b.end && b.start < a.end;

/**
 * Every start time for a course on a date, each with why it can't be used, if it can't.
 * `busy` is the date's other exams: [{ start, end, name, fixed }].
 */
const optionsFor = ({ hours, length, busy, full }) => {
  if (!hours || hours.end - hours.start < length) return [];
  const starts = new Set();
  for (let start = Math.ceil(hours.start / STEP) * STEP; start + length <= hours.end; start += STEP) starts.add(start);
  starts.add(hours.start);
  busy.forEach((exam) => exam.end + length <= hours.end && exam.end >= hours.start && starts.add(exam.end));
  return [...starts]
    .sort((a, b) => a - b)
    .map((start) => {
      const range = { start, end: start + length };
      const clash = busy.find((exam) => overlaps(range, exam));
      return {
        start: fromMinutes(start),
        end: fromMinutes(start + length),
        blocked: clash ? tr("Clashes with {{course}}", { course: clash.name }) : full ? full : null,
      };
    });
};

/**
 * The exam timetable checks each time on the server, halls and invigilators
 * included (resit timetables keep the local options). Asked again whenever the
 * constraints change, so a pick for one course updates the others' options.
 */
function useServerOptions({ courses, dates, constraints }) {
  const kind = useTimetableKind();
  const exam = useKindState((state) => state.exam);
  const enabled = kind.id === "exam" && Boolean(exam?.id) && courses.length > 0 && dates.length > 0;
  const request = enabled ? buildGenerateRequest(exam, null, constraints) : null;
  if (request) {
    delete request.exam_id;
    delete request.version_id;
  }
  const body = request && { ...request, course_ids: courses, dates };
  const query = useQuery({
    queryKey: ["exam-course-slot-options", exam?.id, body],
    queryFn: () => getExamCourseSlotOptions(exam.id, body),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  return { enabled, ...query, data: query.data?.data };
}

/** "Main Hall · Annex · 2 invigilators" for the halls generation would use. */
const hallSummary = (halls) => {
  const invigilators = halls.reduce((sum, hall) => sum + (hall.invigilators?.length ?? 0), 0);
  return [
    halls.map((hall) => `${hall.hall_name ?? tr("Hall")} (${hall.candidate_count})`).join(" · "),
    invigilators === 1 ? tr("1 invigilator") : tr("{{count}} invigilators", { count: invigilators }),
  ].join(" · ");
};

export function makeCourseSlotSteps(rowsOf) {
  const nameOf = (setup, id) => setup.courses.find((course) => course.course_id === id)?.course_title ?? tr("Another course");

  /** Step 2: the courses that get a requested time. A course that already has one stays chosen. */
  function CoursesStep({ setup, constraints, state, setState }) {
    const [query, setQuery] = useState("");
    const rows = rowsOf(constraints);
    const used = new Set(rows.map((row) => row.course_id).filter(Boolean));
    const chosen = state.courses ?? [];
    const kind = useTimetableKind();
    const candidates = setup.courses.filter((course) => !course.is_joint);
    const needle = query.trim().toLowerCase();
    const shown = [...candidates]
      .sort((a, b) => (a.course_title ?? "").localeCompare(b.course_title ?? ""))
      .filter((course) => !needle || `${course.course_title ?? ""} ${course.course_code ?? ""}`.toLowerCase().includes(needle));
    const toggle = (id) =>
      setState((current) => {
        const list = current.courses ?? [];
        return { ...current, courses: list.includes(id) ? list.filter((item) => item !== id) : [...list, id] };
      });

    return (
      <Section
        label={tr("Courses")}
        hint={
          chosen.length
            ? tr("{{count}} chosen. Next you pick each one's time from the times that work.", { count: chosen.length })
            : tr("Select the courses whose exam should be at a time you choose.")
        }
        action={
          chosen.some((id) => !used.has(id)) && (
            <Button variant="link" onClick={() => setState((current) => ({ ...current, courses: chosen.filter((id) => used.has(id)) }))}>
              <T>Clear</T>
            </Button>
          )
        }
      >
        <SetupNotice {...setup} />
        {candidates.length > 0 && (
          <div className="d-flex flex-column gap-2">
            {candidates.length > 6 && <SearchInput placeholder={tr("Find a course by title or code")} value={query} onChange={setQuery} />}
            {shown.length === 0 ? (
              <span className="cw-muted font-size-xs">{tr("No course matches “{{query}}”.", { query: query.trim() })}</span>
            ) : (
              <ul className="list-unstyled m-0 rounded-3 border d-flex flex-column" style={card}>
                {shown.map((course, row) => {
                  const isChosen = chosen.includes(course.course_id);
                  const locked = isChosen && used.has(course.course_id);
                  return (
                    <li key={course.course_id} className={row ? "border-top" : ""}>
                      <button
                        type="button"
                        onClick={locked ? undefined : () => toggle(course.course_id)}
                        aria-pressed={isChosen}
                        aria-disabled={locked || undefined}
                        title={locked ? tr("It has a requested time: remove it on the next step to unselect the course.") : undefined}
                        className="transparent-bg border-0 w-100 d-flex align-items-center gap-2 px-2 py-2 text-start hover-bg-iron-50"
                      >
                        <span
                          className={`d-grid place-items-center rounded-1 flex-shrink-0 ${isChosen ? "primary-background text-white" : "border"}`}
                          style={{ width: "1rem", height: "1rem" }}
                          aria-hidden="true"
                        >
                          {isChosen && <Check size={11} strokeWidth={3} />}
                        </span>
                        <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                          <span className="fw-medium text-truncate" title={course.course_title}>{course.course_title}</span>
                          {course.course_code && <span className="font-size-xs text-iron-500">{course.course_code}</span>}
                        </span>
                        {locked && <Lock size={12} className="text-iron-500 flex-shrink-0" aria-hidden="true" />}
                        <span className="font-size-xs text-iron-500 text-nowrap tabular-nums">{formatDuration(courseLength(constraints, course.course_id))}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {setup.courses.some((course) => course.is_joint) && <Note>{kind.joint.requestNote}</Note>}
          </div>
        )}
      </Section>
    );
  }

  /** Step 3: for each chosen course, the times that can work on the chosen dates; one is picked. */
  function TimesStep({ setup, constraints, state }) {
    const kind = useTimetableKind();
    const dispatch = useDispatch();
    const rows = rowsOf(constraints);
    const dates = state.dates ?? [];
    const courses = (state.courses ?? []).filter((id) => setup.courses.some((course) => course.course_id === id));
    const rowOf = (courseId) => rows.find((row) => row.course_id === courseId);

    // The exams already on each date: the other requested times and the joint courses' fixed times.
    const busyOn = (date, courseId) => [
      ...rows
        .filter((row) => row.date === date && row.course_id !== courseId && isRange(row.start_time, row.end_time))
        .map((row) => ({ start: toMinutes(row.start_time), end: toMinutes(row.end_time), name: nameOf(setup, row.course_id) })),
      ...setup.courses
        .filter((course) => course.joint?.slot?.date === date)
        .map((course) => ({ start: toMinutes(course.joint.slot.start_time), end: toMinutes(course.joint.slot.end_time), name: course.course_title, fixed: true })),
    ];

    const pick = (courseId, date, option) => {
      const existing = rowOf(courseId);
      const patch = { date, start_time: option.start, end_time: option.end };
      if (existing) dispatch(kind.actions.updateRequest({ key: KEY, id: existing.id, patch }));
      else dispatch(kind.actions.addRequest({ key: KEY, entry: { course_id: courseId, ...patch } }));
    };
    const clear = (courseId) => {
      const existing = rowOf(courseId);
      if (existing) dispatch(kind.actions.removeRequest({ key: KEY, id: existing.id }));
    };

    const server = useServerOptions({ courses, dates, constraints });
    const checked = server.enabled && Boolean(server.data) && !server.isError;

    if (!dates.length || !courses.length) {
      return (
        <EmptyState
          icon="lucide:calendar-plus"
          title={!dates.length ? tr("No dates chosen") : tr("No courses chosen")}
          text={!dates.length ? tr("Go back and choose the dates.") : tr("Go back and choose the courses.")}
        />
      );
    }

    const picked = courses.filter((id) => rowOf(id)?.date).length;

    return (
      <div className="d-flex flex-column gap-3">
        <div className="d-flex flex-column gap-1">
          <span className="font-size-xs text-iron-500">
            {checked
              ? tr("{{picked}} of {{total}} courses have a time. Every time offered has free halls with enough seats and free invigilators, checked the way generation places it.", { picked, total: courses.length })
              : tr("{{picked}} of {{total}} courses have a time. Times that clash with another exam, or fall on a date that is already full, can't be picked.", { picked, total: courses.length })}
          </span>
          {server.enabled && !server.data && server.isFetching && (
            <span className="font-size-xs text-iron-500"><T>Checking halls and invigilators…</T></span>
          )}
          {server.enabled && server.isError && (
            <Note icon="lucide:triangle-alert">
              <T>Halls and invigilators could not be checked, so these times only follow the exam hours and the other exams. Generation still checks them.</T>
            </Note>
          )}
        </div>
        {courses.map((courseId) => {
          const course = setup.courses.find((item) => item.course_id === courseId);
          const current = rowOf(courseId);
          const fromServer = checked ? server.data.courses?.find((item) => item.course_id === courseId && !item.error) : null;
          const length = fromServer?.duration ?? courseLength(constraints, courseId);
          const perDate = fromServer
            ? fromServer.dates.map((entry) => {
                const options = (entry.options ?? []).map((option) => ({
                  start: option.start_time,
                  end: option.end_time,
                  blocked: option.available ? null : option.reasons?.map((reason) => reason.message).join(" · ") || tr("Generation could not place the exam then"),
                  halls: option.halls ?? [],
                  // Seats or invigilators short at this time: shown under the date, not only on hover.
                  short: (option.reasons ?? []).filter((reason) => reason.key === "halls" || reason.key === "invigilators").map((reason) => reason.message),
                }));
                return {
                  date: entry.date,
                  busy: (entry.busy ?? []).map((exam) => ({
                    start: toMinutes(exam.start_time),
                    end: toMinutes(exam.end_time),
                    name: exam.course_title ?? nameOf(setup, exam.course_id),
                    fixed: String(exam.source ?? "").includes("joint"),
                  })),
                  full: options.length > 0 && (entry.options ?? []).every((option) => option.reasons?.some((reason) => reason.key === "daily_load")),
                  max: dailyMax(constraints, entry.date),
                  options,
                };
              })
            : dates.map((date) => {
                const busy = busyOn(date, courseId);
                const max = dailyMax(constraints, date);
                const full = max !== null && busy.length >= max ? tr("This date already has {{count}} exams, the most a day", { count: max }) : null;
                return { date, busy, full: Boolean(full), max, options: optionsFor({ hours: hoursOf(constraints, date), length, busy, full }) };
              });
          const chosen = current?.date ? perDate.find((entry) => entry.date === current.date)?.options.find((option) => option.start === current.start_time) : null;
          const anyFree = perDate.some(({ options }) => options.some((option) => !option.blocked));

          return (
            <section key={courseId} className="rounded-3 border d-flex flex-column" style={card}>
              <div className="d-flex align-items-center gap-2 p-2 border-bottom">
                <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                  <span className="fw-semibold text-truncate" title={course?.course_title}>{course?.course_title}</span>
                  <span className="font-size-xs text-iron-500">
                    {[course?.course_code, tr("{{length}} exam", { length: formatDuration(length) })].filter(Boolean).join(" · ")}
                  </span>
                  {chosen?.halls?.length > 0 && (
                    <span className="font-size-xs d-flex align-items-center gap-1 text-truncate" style={{ minWidth: 0 }} title={hallSummary(chosen.halls)}>
                      <Users size={12} className="flex-shrink-0 text-primary-500" />
                      <span className="text-truncate">{hallSummary(chosen.halls)}</span>
                    </span>
                  )}
                  {checked && chosen?.blocked && (
                    <span className="font-size-xs text-warning-emphasis">{tr("This time no longer works: {{reason}}", { reason: chosen.blocked })}</span>
                  )}
                </div>
                {current?.date ? (
                  <>
                    <span className="rounded-pill px-2 py-1 font-size-xs fw-semibold text-nowrap tabular-nums primary-background-50 color-primary">
                      {formatExamDate(current.date, "EEE d MMM")} · {current.start_time}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => clear(courseId)} aria-label={tr("Remove its time")} title={tr("Remove its time")}>
                      <CircleSlash size={14} />
                    </Button>
                  </>
                ) : (
                  <span className="font-size-xs text-iron-500 text-nowrap"><T>Pick a time</T></span>
                )}
              </div>

              {!anyFree && (
                <div className="px-2 pt-2">
                  <Note icon="lucide:triangle-alert">
                    {tr("No time on the chosen dates fits this exam. Choose more dates, or change the exam hours or its length.")}
                  </Note>
                </div>
              )}

              <div className="d-flex flex-column">
                {perDate.map(({ date, options, busy, full, max }, index) => {
                  const short = options.filter((option) => option.short?.length);
                  return (
                  <div key={date} className={`d-flex align-items-start gap-2 px-2 py-2 ${index ? "border-top" : ""}`}>
                    <span className="d-flex flex-column flex-shrink-0 pt-1" style={{ width: "4.5rem" }}>
                      <span className="fw-semibold font-size-xs">{formatExamDate(date, "EEE d")}</span>
                      <span className="font-size-xs text-iron-500">{formatExamDate(date, "MMM")}</span>
                    </span>
                    <div className="d-flex flex-column gap-1 flex-grow-1" style={{ minWidth: 0 }}>
                    {options.length === 0 ? (
                      <span className="font-size-xs text-iron-500 pt-1"><T>The exam hours of this date are shorter than the exam.</T></span>
                    ) : (
                      <div className="d-flex flex-wrap gap-1" role="radiogroup" aria-label={tr("Times on {{date}}", { date: formatExamDate(date, "EEEE d MMMM") })}>
                        {options.map((option) => {
                          const selected = current?.date === date && current?.start_time === option.start;
                          const blocked = !selected && option.blocked;
                          return (
                            <button
                              key={option.start}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              aria-disabled={blocked ? true : undefined}
                              title={blocked || (option.halls?.length ? `${option.start} – ${option.end} · ${hallSummary(option.halls)}` : `${option.start} – ${option.end}`)}
                              onClick={blocked ? undefined : () => pick(courseId, date, option)}
                              className={`rounded-pill px-2 py-1 font-size-xs tabular-nums ${
                                blocked ? "transparent-bg text-iron-400 text-decoration-line-through" : `semester-choice border ${selected ? "semester-choice--selected fw-semibold" : ""}`
                              }`}
                              style={blocked ? { border: "1px dashed var(--line, var(--iron-200))", cursor: "not-allowed" } : undefined}
                            >
                              {option.start}–{option.end}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {busy.length > 0 && (
                      <span className={`font-size-xs ${full ? "text-warning-emphasis" : "text-iron-500"}`}>
                        {full ? `${tr("Full, {{count}} exams a day at most", { count: max })} · ` : `${tr("Already on this date")}: `}
                        {[...busy]
                          .sort((a, b) => a.start - b.start)
                          .map((exam) => `${exam.name} ${fromMinutes(exam.start)}–${fromMinutes(exam.end)}${exam.fixed ? ` (${tr("joint")})` : ""}`)
                          .join(", ")}
                      </span>
                    )}
                    {short.length > 0 && (
                      <span className="font-size-xs text-iron-500">
                        {`${tr("No hall or invigilator")}: `}
                        {short.map((option) => `${option.start} (${option.short.join(", ")})`).join(" · ")}
                      </span>
                    )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  return { CoursesStep, TimesStep };
}
