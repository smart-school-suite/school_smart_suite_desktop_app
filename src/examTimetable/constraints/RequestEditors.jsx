import { useState } from "react";
import { useDispatch } from "react-redux";
import { EmptyState, Note, Section, SegmentedTabs, TabPanel } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { fromMinutes, toMinutes } from "../../utils/examTimetable/buildRequest";
import { makeExamConstraintEditor } from "./ExamConstraintWizard";
import { EntitySelect, ExamDateSelect, formatExamDate, MultiPicker, SetupNotice, TimeInput, TimeRange } from "./fields";
import { useTimetableKind } from "../TimetableKindContext";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { DateCalendar, DateTile } from "./DateCalendar";
import { makeCourseSlotSteps } from "./CourseSlotSteps";
/** Exam length of a course from the session duration constraint. */
const courseDuration = (constraints, courseId) => {
  const duration = constraints.session_duration;
  const exception = (duration.course_exceptions ?? []).find((item) => item.course_id === courseId);
  return Number(exception?.duration ?? duration.duration) || 120;
};

const endFor = (start, minutes) => (toMinutes(start) === null ? null : fromMinutes(toMinutes(start) + minutes));

const NO_DATE = "none";
const nameFor = (config, setup) =>
  ({
    course_id: (id) => setup.courses.find((item) => item.course_id === id)?.course_title,
    hall_id: (id) => setup.halls.find((item) => item.hall_id === id)?.hall_name,
    invigilator_id: (id) => setup.invigilators.find((item) => item.invigilator_id === id)?.name,
  })[config.field];

/**
 * One editor for every request list, in the semester request drawers' order: which dates, then the requests
 * date by date, then a review grouped by date. `config` says which resource a row is about (course, hall or
 * invigilator) and whether it names halls and invigilators (a requested assignment).
 */
function makeRequestEditor(config) {
  const rowsOf = (constraints) => constraints[config.key] ?? [];

  /** Step 1: the dates to add requests on. A date that already has requests stays chosen. */
  function DatesStep({ setup, constraints, state, setState }) {
    const rows = rowsOf(constraints);
    const excluded = constraints.operational_period?.date_exclusions ?? [];
    const used = new Set(rows.map((row) => row.date).filter(Boolean));
    const chosen = state.dates ?? [];
    const toggle = (date) =>
      setState((current) => ({
        ...current,
        dates: chosen.includes(date) ? chosen.filter((item) => item !== date) : [...chosen, date].sort(),
      }));

    const open = setup.dates.filter((date) => !excluded.includes(date));
    const perDate = rows.reduce((counts, row) => (row.date ? { ...counts, [row.date]: (counts[row.date] ?? 0) + 1 } : counts), {});
    // "Clear" keeps the dates that already have requests: they are unselected by removing those.
    const action =
      chosen.length < open.length ? (
        <Button variant="link" onClick={() => setState((current) => ({ ...current, dates: [...open] }))}>
          <T>Select every exam date</T>
        </Button>
      ) : chosen.some((date) => !used.has(date)) ? (
        <Button variant="link" onClick={() => setState((current) => ({ ...current, dates: chosen.filter((date) => used.has(date)) }))}>
          <T>Clear</T>
        </Button>
      ) : null;

    return (
      <Section
        label={tr("Exam dates")}
        hint={
          chosen.length
            ? config.optionFlow
              ? tr("{{count}} of {{total}} exam dates chosen. The times offered later are on these dates.", { count: chosen.length, total: open.length })
              : tr("{{count}} of {{total}} exam dates chosen. You add the requests date by date next.", { count: chosen.length, total: open.length })
            : tr("Select the dates to add requests on. Dates without exams can't be chosen.")
        }
        action={setup.dates.length ? action : null}
      >
        <SetupNotice {...setup} />
        <DateCalendar
          dates={setup.dates}
          renderTile={(date) => {
            if (excluded.includes(date)) return <DateTile date={date} tone="off" caption={tr("Off")} label={tr("no exams")} disabled />;
            const isChosen = chosen.includes(date);
            const count = perDate[date] ?? 0;
            const locked = isChosen && used.has(date);
            return (
              <DateTile
                date={date}
                tone={isChosen ? "on" : "neutral"}
                caption={count ? (count === 1 ? tr("1 request") : tr("{{count}} requests", { count })) : undefined}
                pressed={isChosen}
                label={locked ? tr("has requests; remove them to unselect it") : isChosen ? tr("chosen") : tr("not chosen")}
                disabled={locked}
                onClick={() => toggle(date)}
              />
            );
          }}
        />
      </Section>
    );
  }

  /** One request: what it is about, its time and, for an assignment, its halls and invigilators. */
  function RequestRow({ row, setup, constraints, showDate }) {
    const kind = useTimetableKind();
    const dispatch = useDispatch();
    const update = (patch) => dispatch(kind.actions.updateRequest({ key: config.key, id: row.id, patch }));
    const isCourse = config.field === "course_id";
    const minutes = isCourse && row.course_id ? courseDuration(constraints, row.course_id) : null;
    const teachers = new Set(
      setup.invigilators.filter((person) => (person.courses_taught ?? []).includes(row.course_id)).map((person) => person.invigilator_id),
    );
    const options = {
      course_id: setup.courses.filter((course) => !course.is_joint).map((course) => ({ value: course.course_id, label: course.course_title })),
      hall_id: setup.halls.map((hall) => ({ value: hall.hall_id, label: `${hall.hall_name} (${hall.capacity} seats)` })),
      invigilator_id: setup.invigilators.map((person) => ({ value: person.invigilator_id, label: person.name ?? tr("Invigilator") })),
    }[config.field];

    return (
      <div className="cw-panel d-flex flex-column gap-2 mb-2">
        <div className="d-flex flex-row align-items-center gap-2">
          <div className="flex-grow-1" style={{ minWidth: 0 }}>
            <EntitySelect
              value={row[config.field]}
              placeholder={config.placeholder}
              options={options}
              onChange={(value) => {
                const patch = { [config.field]: value };
                if (isCourse && value) patch.end_time = endFor(row.start_time, courseDuration(constraints, value));
                if (config.assignment) patch.invigilator_ids = (row.invigilator_ids ?? []).filter((id) => !setup.invigilators.find((p) => p.invigilator_id === id)?.courses_taught?.includes(value));
                update(patch);
              }}
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            danger
            icon="lucide:trash-2"
            onClick={() => dispatch(kind.actions.removeRequest({ key: config.key, id: row.id }))}
            aria-label={tr("Remove request")}
            title={tr("Remove request")}
          />
        </div>
        {showDate && <ExamDateSelect value={row.date} dates={setup.dates} onChange={(date) => update({ date })} />}
        {isCourse ? (
          <div className="d-flex flex-row align-items-start gap-3">
            <div style={{ width: "10rem" }}>
              <span className="font-size-xs text-iron-500"><T>Starts at</T></span>
              <TimeInput
                value={row.start_time}
                onChange={(value) => update({ start_time: value, end_time: endFor(value, minutes ?? (Number(constraints.session_duration.duration) || 120)) })}
              />
            </div>
            <div className="d-flex flex-column">
              <span className="font-size-xs text-iron-500"><T>Ends at</T></span>
              <span className="fw-semibold tabular-nums" style={{ lineHeight: "2.4rem" }}>{row.end_time ?? "—"}</span>
            </div>
            {minutes && <span className="font-size-xs text-iron-500 mt-4">This exam lasts {minutes} minutes.</span>}
          </div>
        ) : (
          <TimeRange start={row.start_time} end={row.end_time} onStart={(value) => update({ start_time: value })} onEnd={(value) => update({ end_time: value })} />
        )}
        {config.assignment && (
          <>
            <div className="d-flex flex-column gap-1">
              <span className="font-size-xs fw-medium"><T>Halls (optional)</T></span>
              <MultiPicker
                placeholder={tr("The scheduler chooses")}
                options={setup.halls.map((hall) => ({ value: hall.hall_id, label: `${hall.hall_name} · ${hall.capacity} seats` }))}
                values={row.hall_ids ?? []}
                onChange={(hallIds) => update({ hall_ids: hallIds })}
              />
            </div>
            <div className="d-flex flex-column gap-1">
              <span className="font-size-xs fw-medium"><T>Invigilators (optional)</T></span>
              <MultiPicker
                key={`${row.id}-${row.course_id}`}
                placeholder={tr("The scheduler chooses")}
                // A course's own teachers are never offered as its invigilators.
                options={setup.invigilators
                  .filter((person) => !teachers.has(person.invigilator_id))
                  .map((person) => ({ value: person.invigilator_id, label: person.name ?? tr("Invigilator") }))}
                values={row.invigilator_ids ?? []}
                onChange={(invigilatorIds) => update({ invigilator_ids: invigilatorIds })}
              />
              {teachers.size > 0 && (
                <span className="font-size-xs text-iron-500">
                  Not offered because they teach this course:{" "}
                  {setup.invigilators.filter((person) => teachers.has(person.invigilator_id)).map((person) => person.name).join(", ")}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  /** Step 2: the requests of each chosen date, one date at a time. */
  function RequestsStep({ setup, constraints, state }) {
    const kind = useTimetableKind();
    const dispatch = useDispatch();
    const rows = rowsOf(constraints);
    const undated = rows.filter((row) => !row.date);
    const dates = state.dates ?? [];
    const keys = [...dates, ...(undated.length ? [NO_DATE] : [])];
    const [tab, setTab] = useState(keys[0]);
    const active = keys.includes(tab) ? tab : keys[0];
    const shown = active === NO_DATE ? undated : rows.filter((row) => row.date === active);

    const addRow = () =>
      dispatch(
        kind.actions.addRequest({
          key: config.key,
          entry: {
            [config.field]: null,
            date: active === NO_DATE ? null : active,
            start_time: "08:00",
            end_time: config.field === "course_id" ? endFor("08:00", Number(constraints.session_duration.duration) || 120) : "10:00",
            ...(config.assignment && { hall_ids: [], invigilator_ids: [] }),
          },
        }),
      );

    if (!keys.length) {
      return <EmptyState icon="lucide:calendar-plus" title={tr("No dates chosen")} text={tr("Go back and choose the dates to add requests on.")} />;
    }

    return (
      <>
        {config.field === "course_id" && setup.courses.some((course) => course.is_joint) && (
          <Section>
            <Note>{kind.joint.requestNote}</Note>
          </Section>
        )}
        <SegmentedTabs
          ariaLabel={tr("Dates")}
          tabs={keys.map((key) => ({
            key,
            label: key === NO_DATE ? tr("No date") : formatExamDate(key, "EEE d"),
            fullLabel: key === NO_DATE ? tr("Requests without a date") : formatExamDate(key, "EEEE d MMMM"),
            count: key === NO_DATE ? undated.length : rows.filter((row) => row.date === key).length,
          }))}
          activeKey={active}
          onChange={setTab}
        />
        <TabPanel panelKey={active}>
          <Section
            label={active === NO_DATE ? tr("Requests without a date") : formatExamDate(active, "EEEE d MMMM")}
            hint={active === NO_DATE ? tr("Choose a date for each, or remove it.") : config.listLabel}
            action={
              <Button variant="link" icon="lucide:plus" onClick={addRow}>
                <T>Add request</T>
              </Button>
            }
          >
            {shown.length === 0 ? (
              <span className="cw-muted font-size-xs">{tr("No requests on this date yet.")}</span>
            ) : (
              shown.map((row) => <RequestRow key={row.id} row={row} setup={setup} constraints={constraints} showDate={active === NO_DATE} />)
            )}
          </Section>
        </TabPanel>
      </>
    );
  }

  const slotSteps = config.optionFlow ? makeCourseSlotSteps(rowsOf) : null;

  const complete = (row) => row[config.field] && row.date && toMinutes(row.start_time) !== null && toMinutes(row.end_time) !== null && toMinutes(row.end_time) > toMinutes(row.start_time);

  return makeExamConstraintEditor({
    intro: {
      title: config.question,
      description: config.description,
      points: config.points,
      example: config.example,
    },
    initialState: (constraints) => ({
      dates: [...new Set(rowsOf(constraints).map((row) => row.date).filter(Boolean))].sort(),
      ...(config.optionFlow && { courses: [...new Set(rowsOf(constraints).map((row) => row.course_id).filter(Boolean))] }),
    }),
    steps: [
      {
        step: "DATES",
        get label() { return tr("Dates"); },
        get title() { return tr("Which dates?"); },
        description: config.datesDescription,
        get outline() { return tr("The exam dates the requests are on."); },
        Component: DatesStep,
        valid: ({ constraints, state }) => (state.dates ?? []).length > 0 || rowsOf(constraints).length > 0,
      },
      ...(config.optionFlow
        ? [
            {
              step: "COURSES",
              get label() { return tr("Courses"); },
              get title() { return tr("Which courses?"); },
              get description() { return tr("Choose the courses whose exam should be at a time you pick."); },
              get outline() { return tr("The courses with a requested time."); },
              Component: slotSteps.CoursesStep,
              valid: ({ constraints, state }) => (state.courses ?? []).length > 0 || rowsOf(constraints).length > 0,
            },
            {
              step: "REQUESTS",
              get label() { return tr("Times"); },
              get title() { return tr("Pick each exam's time"); },
              get description() { return tr("Only times that fit the exam hours and don't clash with another exam are offered."); },
              outline: config.outline,
              Component: slotSteps.TimesStep,
              valid: ({ constraints, state }) =>
                rowsOf(constraints).every(complete) && (state.courses ?? []).every((id) => rowsOf(constraints).some((row) => row.course_id === id && row.date)),
            },
          ]
        : [
            {
              step: "REQUESTS",
              label: config.title,
              title: config.title,
              description: config.description,
              outline: config.outline,
              Component: RequestsStep,
              valid: ({ constraints }) => rowsOf(constraints).every(complete),
            },
          ]),
    ],
    review: {
      sections: ({ constraints, setup }) => {
        const rows = rowsOf(constraints);
        const name = nameFor(config, setup);
        const hall = (id) => setup.halls.find((item) => item.hall_id === id)?.hall_name;
        const person = (id) => setup.invigilators.find((item) => item.invigilator_id === id)?.name;
        const dates = [...new Set(rows.map((row) => row.date ?? NO_DATE))].sort();
        if (!dates.length) return [{ label: config.title, step: "DATES", rows: [], empty: config.emptyText }];
        return dates.map((date) => ({
          label: date === NO_DATE ? tr("Without a date") : formatExamDate(date, "EEEE d MMMM"),
          step: "REQUESTS",
          rows: rows
            .filter((row) => (row.date ?? NO_DATE) === date)
            .sort((a, b) => String(a.start_time).localeCompare(String(b.start_time)))
            .map((row) => ({
              label: name(row[config.field]) ?? `No ${config.placeholder.toLowerCase()} chosen`,
              value: [
                `${row.start_time} – ${row.end_time}`,
                (row.hall_ids ?? []).map(hall).filter(Boolean).join(", "),
                (row.invigilator_ids ?? []).map(person).filter(Boolean).join(", "),
              ]
                .filter(Boolean)
                .join(" · "),
            })),
        }));
      },
    },
    turnOff: {
      get label() { return tr("Remove every request"); },
      isOn: (constraints) => rowsOf(constraints).length > 0,
      apply: (dispatch, kind) => {
        // The rows are read when the drawer closes; remove each through the same action as its bin button.
        dispatch((innerDispatch, getState) => {
          const rows = getState()[kind.stateKey]?.constraints?.[config.key] ?? [];
          rows.forEach((row) => innerDispatch(kind.actions.removeRequest({ key: config.key, id: row.id })));
        });
      },
    },
    saveLabel: config.saveLabel,
    savedTitle: config.savedTitle,
    emptyText: config.emptyText,
  });
}

export const CourseRequestedSlotEditor = makeRequestEditor({
  key: "course_requested_slot",
  // Dates, then courses, then each course's time picked from generated options.
  optionFlow: true,
  get question() { return tr("Should some exams be at a fixed time?"); },
  get example() { return tr("Mathematics on Monday 18 January at 08:00, before the other exams are placed."); },
  get datesDescription() { return tr("Choose the dates with an exam at a fixed time."); },
  get outline() { return tr("Each course and when its exam starts."); },
  get saveLabel() { return tr("Save requested times"); },
  get savedTitle() { return tr("Requested Exam Times Saved"); },
  field: "course_id",
  get placeholder() { return tr("Course"); },
  get title() { return tr("Requested exam times"); },
  get listLabel() { return tr("Courses at a fixed time"); },
  get description() { return tr("Put a course's exam at a date and time you choose."); },
  get emptyText() { return tr("Every course's exam is placed by the scheduler."); },
  points: [
    { get title() { return tr("Placed first"); }, get text() { return tr("Requested times are placed before the other exams."); } },
    { get title() { return tr("Checked"); }, get text() { return tr("A request that clashes or has no free hall or invigilator is reported with solutions."); } },
  ],
});

export const RequestedAssignmentEditor = makeRequestEditor({
  key: "requested_assignment",
  get question() { return tr("Should some exams have their time, halls and invigilators set?"); },
  get example() { return tr("Physics at 10:00 on Tuesday in the Main Hall, with two named invigilators."); },
  get datesDescription() { return tr("Choose the dates with an exam you want to assign."); },
  get outline() { return tr("Each course with its time and, if you like, its halls and invigilators."); },
  get saveLabel() { return tr("Save assignments"); },
  get savedTitle() { return tr("Requested Assignments Saved"); },
  field: "course_id",
  assignment: true,
  get placeholder() { return tr("Course"); },
  get title() { return tr("Requested assignments"); },
  get listLabel() { return tr("Courses with a fixed time, halls and invigilators"); },
  get description() { return tr("Choose the time, and optionally the halls and invigilators, of a course's exam."); },
  get emptyText() { return tr("No exam has a fixed assignment."); },
  points: [
    { get title() { return tr("Exact assignment"); }, get text() { return tr("The exam uses the halls and invigilators you name; missing seats or invigilators are added."); } },
    { get title() { return tr("No own-course invigilation"); }, get text() { return tr("Teachers of the course can't be picked as its invigilators."); } },
  ],
});

export const HallRequestedSlotEditor = makeRequestEditor({
  key: "hall_requested_slot",
  get question() { return tr("Should some halls be used at a certain time?"); },
  get example() { return tr("use the Main Hall on Wednesday from 08:00 to 10:00 for the exam taking place then."); },
  get datesDescription() { return tr("Choose the dates you want a hall used on."); },
  get outline() { return tr("Each hall and when to use it."); },
  get saveLabel() { return tr("Save hall requests"); },
  get savedTitle() { return tr("Hall Requests Saved"); },
  field: "hall_id",
  get placeholder() { return tr("Hall"); },
  get title() { return tr("Hall requests"); },
  get listLabel() { return tr("Halls to use at a time"); },
  get description() { return tr("Ask for a hall to be used by the exam taking place at a time."); },
  get emptyText() { return tr("Halls are chosen by the scheduler."); },
  points: [
    { get title() { return tr("A preference"); }, get text() { return tr("The exam at that time uses the hall first, when it is free."); } },
    { get title() { return tr("Needs an exam then"); }, get text() { return tr("If no exam takes place at that time, the request is reported."); } },
  ],
});

export const InvigilatorRequestedSlotEditor = makeRequestEditor({
  key: "invigilator_requested_slot",
  get question() { return tr("Should some people invigilate at a certain time?"); },
  get example() { return tr("Mr Tabi invigilates the exam on Thursday from 13:00 to 15:00."); },
  get datesDescription() { return tr("Choose the dates you want someone to invigilate on."); },
  get outline() { return tr("Each invigilator and when they invigilate."); },
  get saveLabel() { return tr("Save invigilator requests"); },
  get savedTitle() { return tr("Invigilator Requests Saved"); },
  field: "invigilator_id",
  get placeholder() { return tr("Invigilator"); },
  get title() { return tr("Invigilator requests"); },
  get listLabel() { return tr("Invigilators to use at a time"); },
  get description() { return tr("Ask for someone to invigilate the exam taking place at a time."); },
  get emptyText() { return tr("Invigilators are chosen by the scheduler."); },
  points: [
    { get title() { return tr("A preference"); }, get text() { return tr("They are picked first for the exam at that time."); } },
    { get title() { return tr("Never their own course"); }, get text() { return tr("A teacher is never given the exam of a course they teach."); } },
  ],
});

