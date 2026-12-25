import { Section } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { CourseRequestedPlayground, HallRequestedPlayground, InvigilatorRequestedPlayground, RequestedAssignmentPlayground } from "./ExamPlaygrounds";
import { toMinutes } from "../../utils/examTimetable/buildRequest";
import { makeExamConstraintEditor } from "./ExamConstraintWizard";
import { formatExamDate, SetupNotice } from "./fields";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { DateCalendar, DateTile } from "./DateCalendar";
import { makeCourseSlotSteps } from "./CourseSlotSteps";
import { makeResourceSlotSteps } from "./ResourceSlotSteps";
const NO_DATE = "none";
const nameFor = (config, setup) =>
  ({
    course_id: (id) => setup.courses.find((item) => item.course_id === id)?.course_title,
    hall_id: (id) => setup.halls.find((item) => item.hall_id === id)?.hall_name,
    invigilator_id: (id) => setup.invigilators.find((item) => item.invigilator_id === id)?.name,
  })[config.field];

/** A date's requests in the review: the time, then who or what, then any halls and invigilators. */
function ReviewRows({ rows, config, setup, name }) {
  const hall = (id) => setup.halls.find((item) => item.hall_id === id)?.hall_name;
  const person = (id) => setup.invigilators.find((item) => item.invigilator_id === id)?.name;
  return (
    <ul className="list-unstyled m-0 rounded-3 border d-flex flex-column" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
      {rows.map((row, index) => {
        const halls = (row.hall_ids ?? []).map(hall).filter(Boolean);
        const people = (row.invigilator_ids ?? []).map(person).filter(Boolean);
        return (
          <li key={row.id} className={`d-flex align-items-start gap-2 px-2 py-2 ${index ? "border-top" : ""}`} style={{ minWidth: 0 }}>
            <span className="fw-semibold font-size-xs tabular-nums flex-shrink-0 pt-1" style={{ width: "6.5rem" }}>
              {row.start_time} – {row.end_time}
            </span>
            <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
              <span className="fw-medium text-truncate font-size-sm" title={name(row[config.field])}>{name(row[config.field]) ?? "—"}</span>
              {config.assignment && (
                <span className="font-size-xs text-iron-500 text-truncate" title={[...halls, ...people].join(", ") || undefined}>
                  {[halls.length ? halls.join(", ") : tr("Halls by the scheduler"), people.length ? people.join(", ") : tr("Invigilators by the scheduler")].join(" · ")}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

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

  const slotSteps = config.optionFlow ? makeCourseSlotSteps(rowsOf, config.key) : null;
  const resourceSteps = config.optionFlow ? null : makeResourceSlotSteps(config, rowsOf);

  const complete = (row) => row[config.field] && row.date && toMinutes(row.start_time) !== null && toMinutes(row.end_time) !== null && toMinutes(row.end_time) > toMinutes(row.start_time);

  return makeExamConstraintEditor({
    intro: {
      title: config.question,
      description: config.description,
      Playground: config.Playground,
      points: config.points,
      example: config.example,
    },
    initialState: (constraints) => ({
      dates: [...new Set(rowsOf(constraints).map((row) => row.date).filter(Boolean))].sort(),
      ...(config.optionFlow
        ? { courses: [...new Set(rowsOf(constraints).map((row) => row.course_id).filter(Boolean))] }
        : { subjects: [...new Set(rowsOf(constraints).map((row) => row[config.field]).filter(Boolean))] }),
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
              description: config.coursesDescription,
              get outline() { return tr("The courses to place yourself."); },
              Component: slotSteps.CoursesStep,
              valid: ({ constraints, state }) => (state.courses ?? []).length > 0 || rowsOf(constraints).length > 0,
            },
            {
              step: "REQUESTS",
              get label() { return tr("Times"); },
              get title() { return tr("Pick each exam's time"); },
              get description() { return tr("Choose one time for each course."); },
              outline: config.outline,
              Component: slotSteps.TimesStep,
              valid: ({ constraints, state }) =>
                rowsOf(constraints).every(complete) && (state.courses ?? []).every((id) => rowsOf(constraints).some((row) => row.course_id === id && row.date)),
            },
            ...(config.assignment
              ? [
                  {
                    step: "HALLS",
                    get label() { return tr("Halls"); },
                    get title() { return tr("Where is each exam?"); },
                    get description() { return tr("Pick a group of halls that seats everyone, or choose halls yourself."); },
                    get outline() { return tr("The halls of each exam."); },
                    Component: slotSteps.HallsStep,
                  },
                  {
                    step: "INVIGILATORS",
                    get label() { return tr("Invigilators"); },
                    get title() { return tr("Who invigilates each exam?"); },
                    get description() { return tr("Pick from those free at the exam's time."); },
                    get outline() { return tr("The invigilators of each exam."); },
                    Component: slotSteps.InvigilatorsStep,
                  },
                ]
              : []),
          ]
        : [
            {
              step: "SUBJECTS",
              label: config.subjectsLabel,
              title: config.subjectsTitle,
              description: config.subjectsDescription,
              outline: config.subjectsOutline,
              Component: resourceSteps.SubjectsStep,
              valid: ({ constraints, state }) => (state.subjects ?? []).length > 0 || rowsOf(constraints).length > 0,
            },
            {
              step: "REQUESTS",
              get label() { return tr("Times"); },
              title: config.timesTitle,
              description: config.timesDescription,
              outline: config.outline,
              Component: resourceSteps.TimesStep,
              valid: ({ constraints }) => rowsOf(constraints).length > 0 && rowsOf(constraints).every(complete),
            },
          ]),
    ],
    review: {
      sections: ({ constraints, setup }) => {
        const rows = rowsOf(constraints);
        const name = nameFor(config, setup);
        const dates = [...new Set(rows.map((row) => row.date ?? NO_DATE))].sort();
        if (!dates.length) return [{ label: config.title, step: "DATES", rows: [], empty: config.emptyText }];
        return dates.map((date) => {
          const onDate = rows
            .filter((row) => (row.date ?? NO_DATE) === date)
            .sort((a, b) => String(a.start_time).localeCompare(String(b.start_time)));
          return {
            label: date === NO_DATE ? tr("Without a date") : formatExamDate(date, "EEEE d MMMM"),
            hint: onDate.length === 1 ? tr("1 request") : tr("{{count}} requests", { count: onDate.length }),
            step: "REQUESTS",
            rows: onDate.map((row) => ({ label: name(row[config.field]) ?? "—", value: `${row.start_time} – ${row.end_time}` })),
            render: () => <ReviewRows rows={onDate} config={config} setup={setup} name={name} />,
          };
        });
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
  Playground: CourseRequestedPlayground,
  // Dates, then courses, then each course's time picked from generated options.
  optionFlow: true,
  get coursesDescription() { return tr("Choose the courses whose exam should be at a time you pick."); },
  get question() { return tr("Should some exams be at a fixed time?"); },
  get example() { return tr("Mathematics on Monday 18 January at 08:00, before the other exams are placed."); },
  get datesDescription() { return tr("Choose the dates with an exam at a fixed time."); },
  get outline() { return tr("Each course and when its exam starts."); },
  get saveLabel() { return tr("Save requested times"); },
  get savedTitle() { return tr("Requested Exam Times Saved"); },
  field: "course_id",
  get title() { return tr("Requested exam times"); },
  get description() { return tr("Put a course's exam at a date and time you choose."); },
  get emptyText() { return tr("Every course's exam is placed by the scheduler."); },
  points: [
    { get title() { return tr("Placed first"); }, get text() { return tr("Requested times are placed before the other exams."); } },
    { get title() { return tr("Checked"); }, get text() { return tr("A request that clashes or has no free hall or invigilator is reported with solutions."); } },
  ],
});

export const RequestedAssignmentEditor = makeRequestEditor({
  key: "requested_assignment",
  Playground: RequestedAssignmentPlayground,
  // Dates, courses, each course's checked time, then its halls and invigilators.
  optionFlow: true,
  get coursesDescription() { return tr("Choose the courses whose time, halls and invigilators you set."); },
  get question() { return tr("Should some exams have their time, halls and invigilators set?"); },
  get example() { return tr("Physics at 10:00 on Tuesday in the Main Hall, with two named invigilators."); },
  get datesDescription() { return tr("Choose the dates with an exam you want to assign."); },
  get outline() { return tr("Each course with its time and, if you like, its halls and invigilators."); },
  get saveLabel() { return tr("Save assignments"); },
  get savedTitle() { return tr("Requested Assignments Saved"); },
  field: "course_id",
  assignment: true,
  get title() { return tr("Requested assignments"); },
  get description() { return tr("Choose the time, and optionally the halls and invigilators, of a course's exam."); },
  get emptyText() { return tr("No exam has a fixed assignment."); },
  points: [
    { get title() { return tr("Exact assignment"); }, get text() { return tr("The exam uses the halls and invigilators you name; missing seats or invigilators are added."); } },
    { get title() { return tr("No own-course invigilation"); }, get text() { return tr("Teachers of the course can't be picked as its invigilators."); } },
  ],
});

export const HallRequestedSlotEditor = makeRequestEditor({
  key: "hall_requested_slot",
  Playground: HallRequestedPlayground,
  get question() { return tr("Should some halls be used at a certain time?"); },
  get example() { return tr("use the Main Hall on Wednesday from 08:00 to 10:00 for the exam taking place then."); },
  get datesDescription() { return tr("Choose the dates you want a hall used on."); },
  get outline() { return tr("Each hall and when to use it."); },
  get saveLabel() { return tr("Save hall requests"); },
  get savedTitle() { return tr("Hall Requests Saved"); },
  field: "hall_id",
  get subjectsLabel() { return tr("Halls"); },
  get subjectsTitle() { return tr("Which halls?"); },
  get subjectsDescription() { return tr("Choose the halls to use at certain times."); },
  get subjectsOutline() { return tr("The halls to request."); },
  get timesTitle() { return tr("When should each hall be used?"); },
  get timesDescription() { return tr("Pick each hall's times date by date. Times of exams already fixed show the exam."); },
  get title() { return tr("Hall requests"); },
  get description() { return tr("Ask for a hall to be used by the exam taking place at a time."); },
  get emptyText() { return tr("Halls are chosen by the scheduler."); },
  points: [
    { get title() { return tr("A preference"); }, get text() { return tr("The exam at that time uses the hall first, when it is free."); } },
    { get title() { return tr("Needs an exam then"); }, get text() { return tr("If no exam takes place at that time, the request is reported."); } },
  ],
});

export const InvigilatorRequestedSlotEditor = makeRequestEditor({
  key: "invigilator_requested_slot",
  Playground: InvigilatorRequestedPlayground,
  get question() { return tr("Should some people invigilate at a certain time?"); },
  get example() { return tr("Mr Tabi invigilates the exam on Thursday from 13:00 to 15:00."); },
  get datesDescription() { return tr("Choose the dates you want someone to invigilate on."); },
  get outline() { return tr("Each invigilator and when they invigilate."); },
  get saveLabel() { return tr("Save invigilator requests"); },
  get savedTitle() { return tr("Invigilator Requests Saved"); },
  field: "invigilator_id",
  get subjectsLabel() { return tr("Invigilators"); },
  get subjectsTitle() { return tr("Which invigilators?"); },
  get subjectsDescription() { return tr("Choose the people to invigilate at certain times."); },
  get subjectsOutline() { return tr("The invigilators to request."); },
  get timesTitle() { return tr("When should each invigilate?"); },
  get timesDescription() { return tr("Pick each person's times date by date. An exam of a course they teach can't be picked."); },
  get title() { return tr("Invigilator requests"); },
  get description() { return tr("Ask for someone to invigilate the exam taking place at a time."); },
  get emptyText() { return tr("Invigilators are chosen by the scheduler."); },
  points: [
    { get title() { return tr("A preference"); }, get text() { return tr("They are picked first for the exam at that time."); } },
    { get title() { return tr("Never their own course"); }, get text() { return tr("A teacher is never given the exam of a course they teach."); } },
  ],
});

