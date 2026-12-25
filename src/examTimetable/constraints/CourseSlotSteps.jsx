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

// Time pills: as wide as their text, wrapping onto more rows as needed.
const TILE_ROW = { display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "0.375rem" };
const SKELETON = { width: "6.5rem", height: "2rem", padding: 0 };

/** "9", "09", "9:3" or "13:30" as the start of a time ("09", "09:3", "13:30"); null for anything else. */
const asTimeQuery = (text) => {
  const match = /^(\d{1,2})(?::(\d{0,2}))?$/.exec(text.trim());
  if (!match || Number(match[1]) > 23) return null;
  const hour = match[1].padStart(2, "0");
  return match[2] === undefined ? hour : `${hour}:${match[2]}`;
};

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

/**
 * `key` is the list the steps fill: "course_requested_slot", or
 * "requested_assignment", whose picks also take the halls and invigilators
 * generation would use then (adjusted on the next step).
 */
export function makeCourseSlotSteps(rowsOf, key = "course_requested_slot") {
  const KEY = key;
  const assignment = key === "requested_assignment";
  // A course is in one list only: the other list's rows count as busy exams, and their courses can't be chosen.
  const OTHER = assignment ? "course_requested_slot" : "requested_assignment";
  const otherRowsOf = (constraints) => constraints[OTHER] ?? [];
  const nameOf = (setup, id) => setup.courses.find((course) => course.course_id === id)?.course_title ?? tr("Another course");

  /** Step 2: the courses that get a requested time. A course that already has one stays chosen. */
  function CoursesStep({ setup, constraints, state, setState }) {
    const [query, setQuery] = useState("");
    const rows = rowsOf(constraints);
    const used = new Set(rows.map((row) => row.course_id).filter(Boolean));
    const chosen = state.courses ?? [];
    const kind = useTimetableKind();
    const elsewhere = new Set(otherRowsOf(constraints).map((row) => row.course_id).filter(Boolean));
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
                  const taken = elsewhere.has(course.course_id);
                  const isChosen = !taken && chosen.includes(course.course_id);
                  const locked = taken || (isChosen && used.has(course.course_id));
                  return (
                    <li key={course.course_id} className={row ? "border-top" : ""}>
                      <button
                        type="button"
                        onClick={locked ? undefined : () => toggle(course.course_id)}
                        aria-pressed={isChosen}
                        aria-disabled={locked || undefined}
                        title={
                          taken
                            ? assignment
                              ? tr("It has a requested time. Remove that first to assign it here.")
                              : tr("It has a requested assignment. Remove that first to request a time here.")
                            : locked
                              ? tr("It has a time here: remove it on the next step to unselect the course.")
                              : undefined
                        }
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
                        {taken && <span className="font-size-xs text-iron-500 text-nowrap">{assignment ? tr("Has a requested time") : tr("Has an assignment")}</span>}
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
    const [query, setQuery] = useState("");
    const dispatch = useDispatch();
    const rows = rowsOf(constraints);
    const dates = state.dates ?? [];
    const elsewhere = new Set(otherRowsOf(constraints).map((row) => row.course_id));
    const courses = (state.courses ?? []).filter((id) => !elsewhere.has(id) && setup.courses.some((course) => course.course_id === id));
    const rowOf = (courseId) => rows.find((row) => row.course_id === courseId);

    // The exams already on each date: the other requested times and the joint courses' fixed times.
    const busyOn = (date, courseId) => [
      ...[...rows, ...otherRowsOf(constraints)]
        .filter((row) => row.date === date && row.course_id !== courseId && isRange(row.start_time, row.end_time))
        .map((row) => ({ start: toMinutes(row.start_time), end: toMinutes(row.end_time), name: nameOf(setup, row.course_id) })),
      ...setup.courses
        .filter((course) => course.joint?.slot?.date === date)
        .map((course) => ({ start: toMinutes(course.joint.slot.start_time), end: toMinutes(course.joint.slot.end_time), name: course.course_title, fixed: true })),
    ];

    const pick = (courseId, date, option) => {
      const existing = rowOf(courseId);
      const patch = { date, start_time: option.start, end_time: option.end };
      // An assignment starts from the halls and invigilators generation would use then.
      if (assignment) {
        patch.hall_ids = (option.halls ?? []).map((hall) => hall.hall_id);
        patch.invigilator_ids = [...new Set((option.halls ?? []).flatMap((hall) => (hall.invigilators ?? []).map((person) => person.invigilator_id)))];
      }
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
    const loading = server.enabled && !server.data && server.isFetching;
    const timeQuery = asTimeQuery(query);
    const needle = timeQuery ? "" : query.trim().toLowerCase();
    const shownCourses = courses.filter((courseId) => {
      if (!needle) return true;
      const course = setup.courses.find((item) => item.course_id === courseId);
      return `${course?.course_title ?? ""} ${course?.course_code ?? ""}`.toLowerCase().includes(needle);
    });

    return (
      <div className="d-flex flex-column gap-3">
        <div className="d-flex align-items-center gap-2">
          <div className="flex-grow-1" style={{ minWidth: 0 }}>
            <SearchInput placeholder={tr("Find a course, or a time like 09:00")} value={query} onChange={setQuery} />
          </div>
          <span className="font-size-xs text-iron-500 text-nowrap tabular-nums" title={tr("Courses with a time")}>
            {tr("{{picked}}/{{total}} set", { picked, total: courses.length })}
          </span>
        </div>
        {server.enabled && server.isError && (
          <Note icon="lucide:triangle-alert">
            <T>Halls and invigilators could not be checked, so these times only follow the exam hours and the other exams. Generation still checks them.</T>
          </Note>
        )}
        {shownCourses.length === 0 && (
          <span className="cw-muted font-size-xs">{tr("No course matches “{{query}}”.", { query: query.trim() })}</span>
        )}
        {shownCourses.map((courseId) => {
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
                  {/* Only an assignment shows halls and invigilators: its next step edits them. */}
                  {assignment && chosen?.halls?.length > 0 && (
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

              {!loading && !anyFree && (
                <div className="px-2 pt-2">
                  <Note icon="lucide:triangle-alert">
                    {tr("No time on the chosen dates fits this exam. Choose more dates, or change the exam hours or its length.")}
                  </Note>
                </div>
              )}

              <div className="d-flex flex-column">
                {perDate.map(({ date, options, full, max }, index) => {
                  // Only the times that work, plus the picked one if it no longer does.
                  const usable = options.filter((option) => {
                    const selected = current?.date === date && current?.start_time === option.start;
                    return (selected || !option.blocked) && (!timeQuery || option.start.startsWith(timeQuery));
                  });
                  if (timeQuery && usable.length === 0) return null;
                  return (
                    <div key={date} className={`d-flex align-items-start gap-2 p-2 ${index ? "border-top" : ""}`}>
                      <span className="d-flex flex-column flex-shrink-0 pt-1" style={{ width: "3.5rem" }}>
                        <span className="fw-semibold font-size-xs">{formatExamDate(date, "EEE d")}</span>
                        <span className="font-size-xs text-iron-500">{formatExamDate(date, "MMM")}</span>
                      </span>
                      {loading ? (
                        <ul className="cw-periods flex-grow-1" style={TILE_ROW} aria-busy="true">
                          {[0, 1, 2].map((item) => <li key={item} className="cw-period cw-tw__skeleton" style={SKELETON} />)}
                        </ul>
                      ) : usable.length === 0 ? (
                        <span className={`font-size-xs pt-1 ${full ? "text-warning-emphasis" : "text-iron-500"}`}>
                          {full
                            ? tr("Full, {{count}} exams a day at most", { count: max })
                            : options.length === 0
                              ? tr("The exam hours of this date are shorter than the exam.")
                              : tr("No time works on this date.")}
                        </span>
                      ) : (
                        <ul
                          className="cw-periods flex-grow-1"
                          style={TILE_ROW}
                          role="radiogroup"
                          aria-label={tr("Times on {{date}}", { date: formatExamDate(date, "EEEE d MMMM") })}
                        >
                          {usable.map((option) => {
                            const selected = current?.date === date && current?.start_time === option.start;
                            const where = assignment && option.halls?.length ? hallSummary(option.halls) : null;
                            return (
                              <li key={option.start}>
                                <button
                                  type="button"
                                  role="radio"
                                  aria-checked={selected}
                                  title={option.blocked ? tr("This time no longer works: {{reason}}", { reason: option.blocked }) : where ?? undefined}
                                  onClick={() => pick(courseId, date, option)}
                                  className={`cw-period cw-period--pick px-2 py-1 position-relative ${selected ? "is-free" : ""} ${option.blocked ? "is-stale" : ""}`}
                                  style={{ width: "auto" }}
                                >
                                  <span className="cw-period__text" style={{ minWidth: 0 }}>
                                    <span className={`cw-period__range text-nowrap ${selected ? "fw-semibold" : "fw-medium"}`} style={{ fontSize: "0.8125rem" }}>{option.start} – {option.end}</span>
                                    {option.blocked ? (
                                      <span className="cw-period__length text-truncate">{tr("No longer works")}</span>
                                    ) : (
                                      assignment && option.halls?.length > 0 && (
                                        <span className="cw-period__length text-truncate">
                                          {option.halls[0].hall_name ?? tr("Hall")}
                                          {option.halls.length > 1 ? ` +${option.halls.length - 1}` : ""}
                                        </span>
                                      )
                                    )}
                                  </span>
                                  {/* On the corner, so the time keeps its one line. */}
                                  {selected && (
                                    <span className="cw-period__check position-absolute" style={{ top: "-0.375rem", right: "-0.375rem" }} aria-hidden="true">
                                      <Check size={11} strokeWidth={3.5} />
                                    </span>
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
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

  /**
   * Step 4 of a requested assignment: the halls and invigilators of each
   * course with a time. Picking a time filled in what generation would use
   * then; any can be changed, or cleared so the scheduler chooses.
   */
  function AssignStep({ setup, constraints, state }) {
    const kind = useTimetableKind();
    const dispatch = useDispatch();
    const rows = rowsOf(constraints).filter((row) => row.date && (state.courses ?? []).includes(row.course_id));
    const candidates = Number(setup.setup?.exam?.candidate_count ?? setup.exam?.candidate_count) || null;
    const update = (row, patch) => dispatch(kind.actions.updateRequest({ key: KEY, id: row.id, patch }));
    const toggle = (list, id) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);

    if (!rows.length) {
      return <EmptyState icon="lucide:calendar-clock" title={tr("No course has a time yet")} text={tr("Go back and pick each course's time.")} />;
    }

    return (
      <div className="d-flex flex-column gap-3">
        <span className="font-size-xs text-iron-500">
          {tr("Change them, or clear them to let the scheduler choose. Missing seats or invigilators are added when generating.")}
        </span>
        {rows.map((row) => {
          const course = setup.courses.find((item) => item.course_id === row.course_id);
          const hallIds = row.hall_ids ?? [];
          const invigilatorIds = row.invigilator_ids ?? [];
          const seats = setup.halls.filter((hall) => hallIds.includes(hall.hall_id)).reduce((sum, hall) => sum + (Number(hall.capacity) || 0), 0);
          const teachers = setup.invigilators.filter((person) => (person.courses_taught ?? []).includes(row.course_id));
          const offered = setup.invigilators.filter((person) => !teachers.includes(person));
          const pill = (selected) => `rounded-pill px-2 py-1 font-size-xs semester-choice border d-inline-flex align-items-center gap-1 ${selected ? "semester-choice--selected fw-semibold" : ""}`;

          return (
            <section key={row.id} className="rounded-3 border d-flex flex-column" style={card}>
              <div className="d-flex align-items-center gap-2 p-2 border-bottom">
                <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                  <span className="fw-semibold text-truncate" title={course?.course_title}>{course?.course_title}</span>
                  {course?.course_code && <span className="font-size-xs text-iron-500">{course.course_code}</span>}
                </div>
                <span className="rounded-pill px-2 py-1 font-size-xs fw-semibold text-nowrap tabular-nums primary-background-50 color-primary">
                  {formatExamDate(row.date, "EEE d MMM")} · {row.start_time}–{row.end_time}
                </span>
                {(hallIds.length > 0 || invigilatorIds.length > 0) && (
                  <Button variant="link" onClick={() => update(row, { hall_ids: [], invigilator_ids: [] })} title={tr("Let the scheduler choose the halls and invigilators")}>
                    <T>Clear</T>
                  </Button>
                )}
              </div>

              <div className="d-flex flex-column gap-1 px-2 py-2">
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <span className="font-size-xs fw-semibold"><T>Halls</T></span>
                  <span className={`font-size-xs tabular-nums ${candidates && hallIds.length && seats < candidates ? "text-warning-emphasis" : "text-iron-500"}`}>
                    {!hallIds.length
                      ? tr("The scheduler chooses")
                      : candidates
                        ? tr("{{seats}} seats for {{count}} candidates", { seats, count: candidates })
                        : tr("{{seats}} seats", { seats })}
                  </span>
                </div>
                <div className="d-flex flex-wrap gap-1" role="group" aria-label={tr("Halls")}>
                  {setup.halls.map((hall) => {
                    const selected = hallIds.includes(hall.hall_id);
                    return (
                      <button key={hall.hall_id} type="button" aria-pressed={selected} className={pill(selected)} onClick={() => update(row, { hall_ids: toggle(hallIds, hall.hall_id) })}>
                        {selected && <Check size={11} strokeWidth={3} />}
                        {hall.hall_name}
                        <span className="text-iron-500 fw-normal tabular-nums">{hall.capacity}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="d-flex flex-column gap-1 px-2 py-2 border-top">
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <span className="font-size-xs fw-semibold"><T>Invigilators</T></span>
                  <span className="font-size-xs text-iron-500">
                    {invigilatorIds.length ? tr("{{count}} chosen", { count: invigilatorIds.length }) : tr("The scheduler chooses")}
                  </span>
                </div>
                <div className="d-flex flex-wrap gap-1" role="group" aria-label={tr("Invigilators")}>
                  {offered.map((person) => {
                    const selected = invigilatorIds.includes(person.invigilator_id);
                    return (
                      <button
                        key={person.invigilator_id}
                        type="button"
                        aria-pressed={selected}
                        className={pill(selected)}
                        onClick={() => update(row, { invigilator_ids: toggle(invigilatorIds, person.invigilator_id) })}
                      >
                        {selected && <Check size={11} strokeWidth={3} />}
                        {person.name ?? tr("Invigilator")}
                      </button>
                    );
                  })}
                </div>
                {teachers.length > 0 && (
                  <span className="font-size-xs text-iron-500">
                    {tr("Not offered, they teach this course: {{names}}", { names: teachers.map((person) => person.name).join(", ") })}
                  </span>
                )}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  return { CoursesStep, TimesStep, AssignStep };
}
