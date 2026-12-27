import { Check, CircleCheck, CircleSlash, Lock } from "lucide-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { EmptyState, Note, Section } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import TeacherAvatar from "../../components/Card/TeacherAvatar";
import Button from "../../components/Buttons/Button";
import { fromMinutes, isRange, toMinutes } from "../../utils/examTimetable/buildRequest";
import { formatDuration } from "../../utils/semesterTimetable/timeUtils";
import { formatExamDate, SetupNotice } from "./fields";
import { buildGenerateRequest } from "../../utils/examTimetable/buildRequest";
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
 * included, for exams and resits alike. Asked again whenever the
 * constraints change, so a pick for one course updates the others' options.
 */
function useServerOptions({ courses, dates, constraints }) {
  const kind = useTimetableKind();
  const exam = useKindState((state) => state.exam);
  const enabled = Boolean(kind.getSlotOptions) && Boolean(exam?.id) && courses.length > 0 && dates.length > 0;
  const request = enabled ? buildGenerateRequest(exam, null, constraints, kind.ownerKey) : null;
  if (request) {
    delete request[kind.ownerKey];
    delete request.version_id;
  }
  const body = request && { ...request, course_ids: courses, dates };
  const query = useQuery({
    queryKey: ["course-slot-options", kind.id, exam?.id, body],
    queryFn: () => kind.getSlotOptions(exam.id, body),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  return { enabled, ...query, data: query.data?.data };
}

const sameSet = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

/**
 * Invigilators the halls need: the candidates fill the halls in order, each
 * hall gets one per `ratio` candidates (at least one), or one without a ratio.
 */
const invigilatorsFor = (halls, candidates, ratio) => {
  let left = candidates;
  return halls.reduce((sum, hall) => {
    const seated = Math.min(left, Number(hall.capacity) || 0);
    left -= seated;
    return seated > 0 ? sum + (ratio ? Math.max(1, Math.ceil(seated / ratio)) : 1) : sum;
  }, 0);
};

/**
 * Hall groups from capacities alone, for when the server's check of the time
 * is not there (it failed, or is still loading): one to three halls seating
 * everyone, none it could do without, fewest halls and fewest empty seats first.
 */
const localGroups = (halls, candidates) => {
  if (!candidates) return [];
  const usable = halls.filter((hall) => Number(hall.capacity) > 0).sort((a, b) => b.capacity - a.capacity);
  const pool = usable.slice(0, 12);
  const sets = usable.filter((hall) => hall.capacity >= candidates).map((hall) => [hall]);
  pool.forEach((a, i) => pool.slice(i + 1).forEach((b, j) => {
    sets.push([a, b]);
    pool.slice(i + j + 2).forEach((c) => sets.push([a, b, c]));
  }));
  return sets
    .map((set) => ({ set, seats: set.reduce((sum, hall) => sum + Number(hall.capacity), 0) }))
    .filter(({ set, seats }) => seats >= candidates && (set.length === 1 || seats - Math.min(...set.map((hall) => Number(hall.capacity))) < candidates))
    .sort((a, b) => a.set.length - b.set.length || a.seats - b.seats)
    .slice(0, 4)
    .map(({ set, seats }) => ({ hall_ids: set.map((hall) => hall.hall_id), seats, spare: seats - candidates, shared: false, invigilators_needed: 0 }));
};

/** A radio row of the halls step. */
function HallOption({ selected, title, caption, tag, onClick }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`rounded-3 border w-100 d-flex align-items-center gap-2 px-2 py-2 text-start semester-choice ${selected ? "semester-choice--selected" : ""}`}
    >
      <span
        className={`d-grid place-items-center rounded-circle flex-shrink-0 ${selected ? "primary-background text-white" : "border"}`}
        style={{ width: "1rem", height: "1rem" }}
        aria-hidden="true"
      >
        {selected && <Check size={10} strokeWidth={3.5} />}
      </span>
      <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
        <span className={`text-truncate ${selected ? "fw-semibold" : "fw-medium"}`} title={title}>{title}</span>
        <span className="font-size-xs text-iron-500 text-truncate" title={caption}>{caption}</span>
      </span>
      {tag && <span className="rounded-pill px-2 font-size-xs border text-iron-500 text-nowrap">{tag}</span>}
    </button>
  );
}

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
    // Times that may conflict stay hidden until asked for; the scheduler decides whether they work.
    const [showAll, setShowAll] = useState(false);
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
    const hasHidden = !loading && !showAll;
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
        <label className="d-flex align-items-center gap-2 font-size-xs text-iron-600 align-self-start pointer-cursor">
          <input type="checkbox" className="form-check-input m-0" checked={showAll} onChange={(event) => setShowAll(event.target.checked)} />
          <span><T>Also show times that may conflict</T></span>
          <span className="text-iron-500">· <T>the scheduler decides and suggests fixes</T></span>
        </label>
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
                  {chosen?.blocked && (
                    <span className="font-size-xs text-warning-emphasis">{tr("May conflict: {{reason}}. The scheduler will tell you if it can't be met.", { reason: chosen.blocked })}</span>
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
                    {hasHidden
                      ? tr("Every time on the chosen dates may conflict. Show them to pick one anyway, and the scheduler will suggest fixes.")
                      : tr("Every time on the chosen dates may conflict. You can still pick one: the scheduler will suggest fixes.")}
                  </Note>
                </div>
              )}

              <div className="d-flex flex-column">
                {perDate.map(({ date, options, full, max }, index) => {
                  // The times likely to work, plus the picked one; every time when asked.
                  const usable = options.filter((option) => {
                    const selected = current?.date === date && current?.start_time === option.start;
                    return (selected || showAll || !option.blocked) && (!timeQuery || option.start.startsWith(timeQuery));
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
                              : tr("Every time on this date may conflict.")}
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
                            return (
                              <li key={option.start}>
                                <button
                                  type="button"
                                  role="radio"
                                  aria-checked={selected}
                                  title={option.blocked ? tr("May conflict: {{reason}}", { reason: option.blocked }) : undefined}
                                  onClick={() => pick(courseId, date, option)}
                                  className={`cw-period cw-period--pick px-2 py-1 position-relative ${selected ? "is-free" : ""} ${option.blocked ? "is-stale" : ""}`}
                                  style={{ width: "auto" }}
                                >
                                  <span className="cw-period__text" style={{ minWidth: 0 }}>
                                    <span className={`cw-period__range text-nowrap ${selected ? "fw-semibold" : "fw-medium"}`} style={{ fontSize: "0.8125rem" }}>{option.start} – {option.end}</span>
                                    {option.blocked && <span className="cw-period__length text-truncate">{tr("May conflict")}</span>}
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

  /** The rows of the chosen courses that have a time, with the server's check of that time. */
  function useTimedRows(setup, constraints, state) {
    const rows = rowsOf(constraints).filter((row) => row.date && row.start_time && (state.courses ?? []).includes(row.course_id));
    const server = useServerOptions({
      courses: [...new Set(rows.map((row) => row.course_id))],
      dates: [...new Set(rows.map((row) => row.date))].sort(),
      constraints,
    });
    const fallback = Number(setup.setup?.exam?.candidate_count ?? setup.exam?.candidate_count) || 0;
    const entries = rows.map((row) => {
      const course = server.data?.courses?.find((item) => item.course_id === row.course_id);
      const option = course?.dates?.find((item) => item.date === row.date)?.options?.find((item) => item.start_time === row.start_time) ?? null;
      return {
        row,
        course: setup.courses.find((item) => item.course_id === row.course_id),
        candidates: Number(course?.candidate_count) || fallback,
        option,
      };
    });
    return { entries, loading: server.enabled && !server.data && server.isFetching };
  }

  /** One course card that opens to show its picker; the others stay folded with a summary. */
  function CourseFold({ entry, open, onToggle, summary, action, children }) {
    const { row, course } = entry;
    return (
      <section className="rounded-3 border d-flex flex-column" style={card}>
        <div className="d-flex align-items-center gap-2 p-2">
          <button
            type="button"
            className="transparent-bg border-0 p-0 d-flex flex-column flex-grow-1 text-start"
            style={{ minWidth: 0 }}
            aria-expanded={open}
            onClick={onToggle}
          >
            <span className="fw-semibold text-truncate" title={course?.course_title}>{course?.course_title}</span>
            <span className="font-size-xs text-iron-500 text-truncate">{summary}</span>
          </button>
          <span className="rounded-pill px-2 py-1 font-size-xs fw-semibold text-nowrap tabular-nums primary-background-50 color-primary">
            {formatExamDate(row.date, "EEE d MMM")} · {row.start_time}
          </span>
          {action}
        </div>
        {open && <div className="d-flex flex-column gap-2 px-2 pb-2">{children}</div>}
      </section>
    );
  }

  /** The course card that is open: the one picked, else the first. */
  function useOpenCourse(entries) {
    const [openId, setOpenId] = useState(null);
    // null: nothing picked yet, so the first opens; "": the open one was folded.
    const current = openId === "" ? null : entries.some((entry) => entry.row.id === openId) ? openId : entries[0]?.row.id;
    return [current, (id) => setOpenId(id === current ? "" : id)];
  }

  const noTimes = () => <EmptyState icon="lucide:calendar-clock" title={tr("No course has a time yet")} text={tr("Go back and pick each course's time.")} />;

  /**
   * Step 4 of a requested assignment: each exam's halls. Ready-made groups of
   * halls that seat every candidate come first; halls can also be picked one
   * by one. Clicking the picked group again unpicks it.
   */
  function HallsStep({ setup, constraints, state }) {
    const kind = useTimetableKind();
    const dispatch = useDispatch();
    const { entries, loading } = useTimedRows(setup, constraints, state);
    const [openId, toggleOpen] = useOpenCourse(entries);
    const [ownPick, setOwnPick] = useState({});

    if (!entries.length) return noTimes();

    const hallById = (id) => setup.halls.find((hall) => hall.hall_id === id);
    const namesOf = (ids) => ids.map((id) => hallById(id)?.hall_name ?? tr("Hall")).join(" + ");
    const setHalls = (row, hallIds) => dispatch(kind.actions.updateRequest({ key: KEY, id: row.id, patch: { hall_ids: hallIds } }));

    return (
      <div className="d-flex flex-column gap-2">
        {entries.map((entry) => {
          const { row, candidates, option } = entry;
          const hallIds = row.hall_ids ?? [];
          const seatsOf = (id) => {
            const live = option?.hall_seats?.find((hall) => hall.hall_id === id);
            return live ? live.seats_free : Number(hallById(id)?.capacity) || 0;
          };
          const groups = option?.hall_groups ?? localGroups(setup.halls, candidates);
          const matches = groups.find((group) => sameSet(group.hall_ids, hallIds));
          const showOwn = ownPick[row.id] ?? (hallIds.length > 0 && !matches);
          const seats = hallIds.reduce((sum, id) => sum + seatsOf(id), 0);
          const short = hallIds.length > 0 && candidates > 0 && seats < candidates;
          const choose = (ids) => setHalls(row, ids);

          return (
            <CourseFold
              key={row.id}
              entry={entry}
              open={openId === row.id}
              onToggle={() => toggleOpen(row.id)}
              summary={
                hallIds.length
                  ? `${namesOf(hallIds)} · ${tr("{{seats}} seats", { seats })}`
                  : tr("{{count}} candidates · no halls picked yet", { count: candidates })
              }
            >
              <span className="font-size-xs text-iron-500">{tr("{{count}} candidates to seat.", { count: candidates })}</span>

              <div className="d-flex flex-column gap-1" role="radiogroup" aria-label={tr("Halls")}>
                {loading && !groups.length && <span className="cw-tw__skeleton rounded-3" style={{ height: "3rem" }} />}
                {groups.map((group) => (
                  <HallOption
                    key={group.hall_ids.join("+")}
                    selected={Boolean(matches) && matches === group}
                    title={namesOf(group.hall_ids)}
                    caption={[
                      group.hall_ids.length === 1 ? tr("Fits in one hall") : tr("{{count}} halls", { count: group.hall_ids.length }),
                      tr("{{seats}} seats", { seats: group.seats }),
                      group.spare ? tr("{{count}} spare", { count: group.spare }) : null,
                      group.invigilators_needed ? (group.invigilators_needed === 1 ? tr("1 invigilator") : tr("{{count}} invigilators", { count: group.invigilators_needed })) : null,
                    ].filter(Boolean).join(" · ")}
                    tag={group.shared ? tr("Shared") : null}
                    onClick={() => choose(matches === group ? [] : group.hall_ids)}
                  />
                ))}
                {!loading && groups.length === 0 && (
                  <span className="font-size-xs text-warning-emphasis">{tr("No group of free halls seats every candidate at this time.")}</span>
                )}
              </div>

              <Button variant="link" className="align-self-start p-0" onClick={() => setOwnPick((current) => ({ ...current, [row.id]: !showOwn }))}>
                {showOwn ? <T>Hide the hall list</T> : <T>Pick halls yourself</T>}
              </Button>

              {showOwn && (
                <>
                  <ul className="list-unstyled m-0 rounded-3 border d-flex flex-column" style={card} aria-label={tr("Halls")}>
                    {[...setup.halls]
                      .sort((a, b) => Number(b.capacity) - Number(a.capacity))
                      .map((hall, index) => {
                        const selected = hallIds.includes(hall.hall_id);
                        const free = seatsOf(hall.hall_id);
                        const live = option?.hall_seats?.find((item) => item.hall_id === hall.hall_id);
                        const inUse = Boolean(live) && free === 0;
                        return (
                          <li key={hall.hall_id} className={index ? "border-top" : ""}>
                            <button
                              type="button"
                              aria-pressed={selected}
                              title={inUse && !selected ? tr("In use then. You can still request it: the scheduler will say if it can't be met.") : undefined}
                              onClick={() => choose(selected ? hallIds.filter((id) => id !== hall.hall_id) : [...hallIds, hall.hall_id])}
                              className="transparent-bg border-0 w-100 d-flex align-items-center gap-2 px-2 py-2 text-start hover-bg-iron-50"
                            >
                              <span
                                className={`d-grid place-items-center rounded-1 flex-shrink-0 ${selected ? "primary-background text-white" : "border"}`}
                                style={{ width: "1rem", height: "1rem" }}
                                aria-hidden="true"
                              >
                                {selected && <Check size={11} strokeWidth={3} />}
                              </span>
                              <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                                <span className="fw-medium text-truncate" title={hall.hall_name}>{hall.hall_name ?? tr("Hall")}</span>
                                {hall.location && <span className="font-size-xs text-iron-500 text-truncate">{hall.location}</span>}
                              </span>
                              <span className="font-size-xs text-iron-500 text-nowrap tabular-nums">
                                {inUse ? <span className="text-warning-emphasis">{tr("In use then")}</span> : live?.shared ? tr("{{count}} free, shared", { count: free }) : tr("{{count}} seats", { count: hall.capacity })}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                  </ul>
                  {hallIds.length > 0 && (
                    <span className={`font-size-xs tabular-nums ${short ? "text-warning-emphasis" : "text-iron-500"}`}>
                      {short
                        ? tr("{{seats}} seats for {{count}} candidates: the scheduler adds halls for the rest.", { seats, count: candidates })
                        : tr("{{seats}} seats for {{count}} candidates.", { seats, count: candidates })}
                    </span>
                  )}
                </>
              )}
            </CourseFold>
          );
        })}
      </div>
    );
  }

  /**
   * Step 5 of a requested assignment: each exam's invigilators, from those
   * free at its time. Teachers of the course are never offered.
   */
  function InvigilatorsStep({ setup, constraints, state }) {
    const kind = useTimetableKind();
    const dispatch = useDispatch();
    const [query, setQuery] = useState("");
    const { entries } = useTimedRows(setup, constraints, state);
    const [openId, toggleOpen] = useOpenCourse(entries);

    if (!entries.length) return noTimes();

    const ratio = Number(constraints.candidates_per_invigilator) || null;
    const needle = query.trim().toLowerCase();
    const setPeople = (row, ids) => dispatch(kind.actions.updateRequest({ key: KEY, id: row.id, patch: { invigilator_ids: ids } }));

    return (
      <div className="d-flex flex-column gap-2">
        {setup.invigilators.length > 8 && <SearchInput placeholder={tr("Find an invigilator")} value={query} onChange={setQuery} />}
        {entries.map((entry) => {
          const { row, candidates, option } = entry;
          const chosen = row.invigilator_ids ?? [];
          const hallIds = row.hall_ids ?? [];
          const halls = hallIds.map((id) => setup.halls.find((hall) => hall.hall_id === id)).filter(Boolean);
          // The server's count knows each hall's free seats then; capacities are the fallback.
          const group = option?.hall_groups?.find((item) => sameSet(item.hall_ids, hallIds));
          const needed = hallIds.length ? group?.invigilators_needed || invigilatorsFor(halls, candidates, ratio) : null;
          const freeIds = option?.free_invigilator_ids ? new Set(option.free_invigilator_ids) : null;
          const teachers = setup.invigilators.filter((person) => (person.courses_taught ?? []).includes(row.course_id));
          // Everyone can be requested; those likely to conflict come last, labelled.
          const offered = setup.invigilators
            .filter((person) => !needle || (person.name ?? "").toLowerCase().includes(needle))
            .map((person) => ({ person, teaches: teachers.includes(person), busy: Boolean(freeIds) && !freeIds.has(person.invigilator_id) }))
            .sort((a, b) => Number(a.teaches) - Number(b.teaches) || Number(a.busy) - Number(b.busy) || (a.person.name ?? "").localeCompare(b.person.name ?? ""));
          const toggle = (id) => setPeople(row, chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen, id]);

          return (
            <CourseFold
              key={row.id}
              entry={entry}
              open={openId === row.id}
              onToggle={() => toggleOpen(row.id)}
              summary={[
                needed ? tr("{{chosen}} of {{needed}} chosen", { chosen: chosen.length, needed }) : chosen.length ? tr("{{count}} chosen", { count: chosen.length }) : tr("Chosen by the scheduler"),
                halls.length ? halls.map((hall) => hall.hall_name).join(" + ") : null,
              ].filter(Boolean).join(" · ")}
              action={
                chosen.length > 0 && (
                  <Button variant="link" onClick={() => setPeople(row, [])} title={tr("Let the scheduler choose the invigilators")}>
                    <T>Clear</T>
                  </Button>
                )
              }
            >
              <span className="font-size-xs text-iron-500">
                {needed
                  ? chosen.length < needed
                    ? tr("Its halls need {{count}}. The scheduler picks the rest.", { count: needed })
                    : tr("Its halls need {{count}}.", { count: needed })
                  : tr("Pick any, or none to let the scheduler choose.")}
              </span>
              {offered.length === 0 ? (
                <span className="cw-muted font-size-xs">{tr("No invigilator matches “{{query}}”.", { query: query.trim() })}</span>
              ) : (
                <ul className="list-unstyled m-0 rounded-3 border d-flex flex-column" style={card} aria-label={tr("Invigilators")}>
                  {offered.map(({ person, busy, teaches }, index) => {
                    const caution = teaches ? tr("Teaches this course") : busy ? tr("Busy then") : null;
                    const selected = chosen.includes(person.invigilator_id);
                    return (
                      <li key={person.invigilator_id} className={index ? "border-top" : ""}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          title={caution ? tr("{{caution}}. You can still request them: the scheduler will say if it can't be met.", { caution }) : undefined}
                          onClick={() => toggle(person.invigilator_id)}
                          className="transparent-bg border-0 w-100 d-flex align-items-center gap-2 px-2 py-2 text-start hover-bg-iron-50"
                        >
                          <TeacherAvatar teacher={person} size="1.75rem" />
                          <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                            <span className="fw-medium text-truncate" title={person.name}>{person.name ?? tr("Invigilator")}</span>
                            <span className={`font-size-xs ${caution ? "text-warning-emphasis" : "text-iron-500"}`}>
                              {caution ?? (person.type === "school_admin" ? tr("School admin") : tr("Teacher"))}
                            </span>
                          </span>
                          {selected && <CircleCheck size={16} className="text-primary-500 flex-shrink-0" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CourseFold>
          );
        })}
      </div>
    );
  }

  return { CoursesStep, TimesStep, HallsStep, InvigilatorsStep };
}
