import { Check, CircleCheck, Lock } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { EmptyState, Note, Section, SegmentedTabs, TabPanel } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import HallCard from "../../components/Card/HallCard";
import TeacherAvatar from "../../components/Card/TeacherAvatar";
import Button from "../../components/Buttons/Button";
import { fromMinutes, isRange, toMinutes } from "../../utils/examTimetable/buildRequest";
import { formatExamDate, SetupNotice } from "./fields";
import { useTimetableKind } from "../TimetableKindContext";
import T, { tr } from "../../i18n/T";

/*
 * The hall and invigilator request drawers, in the semester time window
 * drawers' order: the dates, then the halls (or invigilators) as cards, then
 * each one's times date by date, picked from the date's exam sessions. A
 * request only acts on an exam taking place then, so the times of exams
 * already fixed on a date (requested, assigned or joint) come first.
 */

/** The exam hours of a date: its own hours, else the daily hours. */
const hoursOf = (constraints, date) => {
  const op = constraints.operational_period ?? {};
  const own = (op.date_exceptions ?? []).find((item) => item.date === date);
  const start = own?.start_time ?? op.start_time;
  const end = own?.end_time ?? op.end_time;
  return isRange(start, end) ? { start: toMinutes(start), end: toMinutes(end) } : null;
};

const overlaps = (a, b) => a.start < b.end && b.start < a.end;
const initialsOf = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

/** Exams already fixed on a date: requested times, requested assignments and joint courses. */
export function fixedExamsOn(setup, constraints, date) {
  const title = (id) => setup.courses.find((course) => course.course_id === id)?.course_title ?? tr("An exam");
  const fromRows = (rows) =>
    (rows ?? [])
      .filter((row) => row.date === date && row.course_id && isRange(row.start_time, row.end_time))
      .map((row) => ({ start: toMinutes(row.start_time), end: toMinutes(row.end_time), courseId: row.course_id, name: title(row.course_id) }));
  return [
    ...fromRows(constraints.course_requested_slot),
    ...fromRows(constraints.requested_assignment),
    ...setup.courses
      .filter((course) => course.joint?.slot?.date === date)
      .map((course) => ({
        start: toMinutes(course.joint.slot.start_time),
        end: toMinutes(course.joint.slot.end_time),
        courseId: course.course_id,
        name: course.course_title,
      })),
  ].sort((a, b) => a.start - b.start);
}

// Time pills: as wide as their text, wrapping onto more rows as needed.
const PILL_ROW = { display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "0.375rem" };

/**
 * The windows offered on a date: every fixed exam's time, then sessions of the
 * default exam length in the gaps between them. A window carries the exam it
 * acts on, when one is fixed then.
 */
function windowsOn(setup, constraints, date) {
  const exams = fixedExamsOn(setup, constraints, date);
  const windows = new Map();
  exams.forEach((exam) => windows.set(`${exam.start}-${exam.end}`, { start: exam.start, end: exam.end, exams: [exam] }));
  const hours = hoursOf(constraints, date);
  const length = Number(constraints.session_duration?.duration) || 120;
  if (hours) {
    // Sessions fill the gaps between the fixed exams, back to back from each gap's start.
    let from = hours.start;
    [...exams, { start: hours.end, end: hours.end }].forEach((exam) => {
      for (let start = from; start + length <= Math.min(exam.start, hours.end); start += length) {
        windows.set(`${start}-${start + length}`, { start, end: start + length, exams: [] });
      }
      from = Math.max(from, exam.end);
    });
  }
  return [...windows.values()].sort((a, b) => a.start - b.start || a.end - b.end);
}

/** A selectable invigilator card in the teacher card frame, like HallCard. */
function InvigilatorChoice({ person, taught, selected, locked, onSelect }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-disabled={locked || undefined}
      title={locked ? tr("They have requests: remove them on the next step to unselect them.") : undefined}
      onClick={locked ? undefined : onSelect}
      onKeyDown={(event) => {
        if (!locked && event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onSelect();
        }
      }}
      className={`teacher-card ${locked ? "" : "teacher-card--selectable"} ${selected ? "teacher-card--selected" : ""}`}
    >
      <div className="d-flex align-items-center gap-2">
        <TeacherAvatar teacher={person} size="2.25rem" />
        <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
          <span className="fw-semibold text-truncate" title={person.name}>{person.name ?? tr("Invigilator")}</span>
          <span className="font-size-xs text-iron-500 text-capitalize">{person.type === "school_admin" ? tr("School admin") : tr("Teacher")}</span>
        </div>
        {selected ? (
          locked ? <Lock size={16} className="text-iron-500 flex-shrink-0" /> : <CircleCheck size={18} className="text-primary-500 flex-shrink-0" />
        ) : null}
      </div>
      <div className="teacher-card__divider" />
      <span className="font-size-xs text-iron-500 text-truncate" title={taught.join(", ") || undefined}>
        {taught.length ? tr("Teaches {{courses}}", { courses: taught.join(", ") }) : tr("Teaches none of this exam's courses")}
      </span>
    </div>
  );
}

/**
 * `config.field` is "hall_id" or "invigilator_id". Returns the step that picks
 * the halls or invigilators, and the step that picks their times.
 */
export function makeResourceSlotSteps(config, rowsOf) {
  const isHall = config.field === "hall_id";
  const idOf = (item) => (isHall ? item.hall_id : item.invigilator_id);
  const listOf = (setup) => (isHall ? setup.halls : setup.invigilators);
  const nameOf = (item) => (isHall ? item.hall_name : item.name) ?? (isHall ? tr("Hall") : tr("Invigilator"));
  const taughtBy = (setup, person) =>
    (person.courses_taught ?? []).map((id) => setup.courses.find((course) => course.course_id === id)?.course_title).filter(Boolean);

  /** Step 2: the halls or invigilators to request. One that already has requests stays chosen. */
  function SubjectsStep({ setup, constraints, state, setState }) {
    const [query, setQuery] = useState("");
    const used = new Set(rowsOf(constraints).map((row) => row[config.field]).filter(Boolean));
    const chosen = state.subjects ?? [];
    const all = listOf(setup);
    const needle = query.trim().toLowerCase();
    const shown = [...all]
      .sort((a, b) => nameOf(a).localeCompare(nameOf(b)))
      .filter((item) => !needle || [nameOf(item), item.location].filter(Boolean).join(" ").toLowerCase().includes(needle));
    const toggle = (id) =>
      setState((current) => {
        const list = current.subjects ?? [];
        return { ...current, subjects: list.includes(id) ? list.filter((item) => item !== id) : [...list, id] };
      });

    return (
      <Section
        label={isHall ? tr("Halls") : tr("Invigilators")}
        hint={
          chosen.length
            ? tr("{{count}} chosen. Next you pick their times on each date.", { count: chosen.length })
            : isHall
              ? tr("Select the halls to use at certain times.")
              : tr("Select the people to invigilate at certain times.")
        }
        action={
          chosen.some((id) => !used.has(id)) && (
            <Button variant="link" onClick={() => setState((current) => ({ ...current, subjects: chosen.filter((id) => used.has(id)) }))}>
              <T>Clear</T>
            </Button>
          )
        }
      >
        <SetupNotice {...setup} />
        {all.length > 0 && (
          <div className="d-flex flex-column gap-2">
            {all.length > 6 && (
              <SearchInput
                placeholder={isHall ? tr("Find a hall by name or location") : tr("Find an invigilator by name")}
                value={query}
                onChange={(value) => setQuery(value ?? "")}
                enableShortcut={false}
              />
            )}
            {shown.length === 0 ? (
              <span className="cw-muted font-size-xs">{tr("Nothing matches “{{query}}”.", { query: query.trim() })}</span>
            ) : (
              <div className="teacher-card-grid">
                {shown.map((item) => {
                  const id = idOf(item);
                  const selected = chosen.includes(id);
                  const locked = selected && used.has(id);
                  return isHall ? (
                    <HallCard
                      key={id}
                      hall={{ id, name: item.hall_name, capacity: item.capacity, location: item.location, status: "available", types: [{ name: tr("Exam hall") }] }}
                      selected={selected}
                      onSelect={() => !locked && toggle(id)}
                      note={locked ? tr("Has requests: remove them on the next step to unselect it.") : null}
                    />
                  ) : (
                    <InvigilatorChoice key={id} person={item} taught={taughtBy(setup, item)} selected={selected} locked={locked} onSelect={() => toggle(id)} />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Section>
    );
  }

  /** Step 3: each chosen hall's (or invigilator's) times, one date at a time. */
  function TimesStep({ setup, constraints, state }) {
    const kind = useTimetableKind();
    const dispatch = useDispatch();
    const rows = rowsOf(constraints);
    const dates = state.dates ?? [];
    const subjects = (state.subjects ?? []).map((id) => listOf(setup).find((item) => idOf(item) === id)).filter(Boolean);
    const [tab, setTab] = useState(dates[0]);
    const date = dates.includes(tab) ? tab : dates[0];
    // Times that may conflict stay hidden until asked for; the scheduler decides whether they work.
    const [showAll, setShowAll] = useState(false);

    if (!dates.length || !subjects.length) {
      return (
        <EmptyState
          icon="lucide:calendar-plus"
          title={!dates.length ? tr("No dates chosen") : isHall ? tr("No halls chosen") : tr("No invigilators chosen")}
          text={!dates.length ? tr("Go back and choose the dates.") : isHall ? tr("Go back and choose the halls.") : tr("Go back and choose the invigilators.")}
        />
      );
    }

    const windows = windowsOn(setup, constraints, date);
    const onDate = rows.filter((row) => row.date === date);
    const toggle = (subjectId, window, request) => {
      if (request) dispatch(kind.actions.removeRequest({ key: config.key, id: request.id }));
      else
        dispatch(
          kind.actions.addRequest({
            key: config.key,
            entry: { [config.field]: subjectId, date, start_time: fromMinutes(window.start), end_time: fromMinutes(window.end) },
          }),
        );
    };
    const noExam = windows.every((window) => window.exams.length === 0);

    return (
      <>
        <SegmentedTabs
          ariaLabel={tr("Dates")}
          tabs={dates.map((key) => ({
            key,
            label: formatExamDate(key, "EEE d"),
            fullLabel: formatExamDate(key, "EEEE d MMMM"),
            count: rows.filter((row) => row.date === key && state.subjects.includes(row[config.field])).length,
          }))}
          activeKey={date}
          onChange={setTab}
        />
        <TabPanel panelKey={date}>
          <div className="d-flex flex-column gap-3">
            {windows.length > 0 && (
              <label className="d-flex align-items-center gap-2 font-size-xs text-iron-600 align-self-start pointer-cursor">
                <input type="checkbox" className="form-check-input m-0" checked={showAll} onChange={(event) => setShowAll(event.target.checked)} />
                <span><T>Also show times that may conflict</T></span>
                <span className="text-iron-500">· <T>the scheduler decides and suggests fixes</T></span>
              </label>
            )}
            {windows.length === 0 ? (
              <EmptyState icon="lucide:clock-alert" title={tr("No exam hours on this date")} text={tr("Set the exam hours first.")} />
            ) : (
              noExam && (
                <Note icon="lucide:info">
                  {tr("No exam has a fixed time on this date yet. A request takes effect only if generation places an exam then.")}
                </Note>
              )
            )}
            {windows.length > 0 &&
              subjects.map((subject) => {
                const id = idOf(subject);
                const own = onDate.filter((row) => row[config.field] === id);
                // A saved request whose time is not offered stays visible, so it can be removed.
                const extra = own
                  .filter((row) => !windows.some((window) => fromMinutes(window.start) === row.start_time && fromMinutes(window.end) === row.end_time))
                  .filter((row) => isRange(row.start_time, row.end_time))
                  .map((row) => ({ start: toMinutes(row.start_time), end: toMinutes(row.end_time), exams: [], stale: true }));
                const taught = new Set(subject.courses_taught ?? []);
                const periods = [...windows, ...extra]
                  .sort((a, b) => a.start - b.start)
                  .map((window) => {
                    const request = own.find((row) => row.start_time === fromMinutes(window.start) && row.end_time === fromMinutes(window.end));
                    const clash = own.find(
                      (row) => row !== request && overlaps({ start: toMinutes(row.start_time), end: toMinutes(row.end_time) }, window),
                    );
                    const teaches = !isHall && window.exams.find((exam) => taught.has(exam.courseId));
                    return {
                      ...window,
                      request,
                      blocked: request
                        ? null
                        : teaches
                          ? tr("Teaches {{course}}", { course: teaches.name })
                          : clash
                            ? tr("Overlaps {{time}}", { time: `${clash.start_time}–${clash.end_time}` })
                            : null,
                    };
                  });
                return (
                  <section key={id} className="cw-request cw-tw" aria-label={nameOf(subject)}>
                    <header className="cw-tw__head">
                      <span className="cw-tw__avatar" aria-hidden="true">{initialsOf(nameOf(subject))}</span>
                      <span className="cw-tw__title">
                        <span className="cw-tw__name">{nameOf(subject)}</span>
                        <span className="cw-tw__caption">
                          {isHall
                            ? [tr("{{count}} seats", { count: subject.capacity }), subject.location].filter(Boolean).join(" · ")
                            : subject.type === "school_admin"
                              ? tr("School admin")
                              : tr("Teacher")}
                        </span>
                      </span>
                      {own.length > 0 && <span className="cw-tw__count">{tr("{{count}} picked", { count: own.length })}</span>}
                    </header>
                    {/* The times without a conflict, plus what is picked; every time when asked. */}
                    {periods.some((period) => period.request || showAll || !period.blocked) ? (
                      <ul className="cw-periods" style={PILL_ROW} aria-label={tr("Times for {{name}}", { name: nameOf(subject) })}>
                        {periods
                          .filter((period) => period.request || showAll || !period.blocked)
                          .map((period) => (
                            <li key={`${period.start}-${period.end}`}>
                              <button
                                type="button"
                                aria-pressed={Boolean(period.request)}
                                title={period.stale ? tr("Not an exam session") : period.blocked ? tr("May conflict: {{reason}}", { reason: period.blocked }) : undefined}
                                className={`cw-period cw-period--pick px-2 py-1 position-relative ${period.request ? "is-free" : ""} ${period.stale || period.blocked ? "is-stale" : ""}`}
                                style={{ width: "auto" }}
                                onClick={() => toggle(id, period, period.request)}
                              >
                                <span
                                  className={`cw-period__range text-nowrap ${period.request ? "fw-semibold" : "fw-medium"}`}
                                  style={{ fontSize: "0.8125rem" }}
                                >
                                  {fromMinutes(period.start)} – {fromMinutes(period.end)}
                                </span>
                                {period.request && (
                                  <span className="cw-period__check position-absolute" style={{ top: "-0.375rem", right: "-0.375rem" }} aria-hidden="true">
                                    <Check size={11} strokeWidth={3.5} />
                                  </span>
                                )}
                              </button>
                            </li>
                          ))}
                      </ul>
                    ) : (
                      <span className="cw-muted font-size-xs">{tr("Every time on this date may conflict. Show them to pick one anyway.")}</span>
                    )}
                  </section>
                );
              })}
          </div>
        </TabPanel>
      </>
    );
  }

  return { SubjectsStep, TimesStep };
}
