import { useDispatch } from "react-redux";
import LimitInput from "../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/LimitInput";
import { Note, OptionTile, Section, Stats } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { isRange, toMinutes } from "../../utils/examTimetable/buildRequest";
import { formatDuration } from "../../utils/semesterTimetable/timeUtils";
import { makeExamConstraintEditor } from "./ExamConstraintWizard";
import { EntitySelect, ExamDateSelect, formatExamDate, SetupNotice, TimeRange } from "./fields";
import { useKindState, useTimetableKind } from "../TimetableKindContext";
import Button from "../../components/Buttons/Button";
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

function ExcludedDatesStep({ setup }) {
  const op = useConstraint("operational_period");
  const patch = usePatch("operational_period");
  const exclusions = op.date_exclusions ?? [];
  const open = setup.dates.filter((date) => !exclusions.includes(date)).length;

  return (
    <Section
      label={tr("Exam dates")}
      hint={setup.dates.length ? `${open} of ${setup.dates.length} dates have exams. Tap a date to exclude it.` : undefined}
    >
      <SetupNotice {...setup} />
      <div className="d-flex flex-row flex-wrap gap-1">
        {setup.dates.map((date) => {
          const excluded = exclusions.includes(date);
          return (
            <button
              key={date}
              type="button"
              className={`cw-day ${excluded ? "" : "is-selected"}`}
              style={{ width: "auto", padding: "0.25rem 0.5rem" }}
              aria-pressed={!excluded}
              title={excluded ? tr("No exams on this date") : tr("Exams can take place")}
              onClick={() => patch({ date_exclusions: excluded ? exclusions.filter((item) => item !== date) : [...exclusions, date] })}
            >
              <span className="cw-day__short">{formatExamDate(date)}</span>
            </button>
          );
        })}
      </div>
    </Section>
  );
}

function DifferentHoursStep({ setup }) {
  const op = useConstraint("operational_period");
  const patch = usePatch("operational_period");
  const exceptions = op.date_exceptions ?? [];
  const exclusions = op.date_exclusions ?? [];
  const update = (index, changes) => patch({ date_exceptions: exceptions.map((item, i) => (i === index ? { ...item, ...changes } : item)) });

  return (
    <DateRows
      label={tr("Dates with their own hours")}
      hint={tr("For example a half day.")}
      addLabel={<T>Add date</T>}
      rows={exceptions}
      empty={tr("Every date uses the daily exam hours.")}
      onAdd={() => patch({ date_exceptions: [...exceptions, { date: null, start_time: op.start_time, end_time: op.end_time }] })}
      onRemove={(index) => patch({ date_exceptions: exceptions.filter((_, i) => i !== index) })}
      renderRow={(exception, index) => ({
        head: (
          <ExamDateSelect
            value={exception.date}
            dates={setup.dates.filter((date) => !exclusions.includes(date))}
            exclude={exceptions.map((item) => item.date)}
            onChange={(date) => update(index, { date })}
          />
        ),
        body: (
          <TimeRange
            start={exception.start_time}
            end={exception.end_time}
            onStart={(value) => update(index, { start_time: value })}
            onEnd={(value) => update(index, { end_time: value })}
          />
        ),
      })}
    />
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
      return [
        { label: tr("Daily hours"), step: "HOURS", rows: [{ label: tr("Every date"), value: `${op.start_time} – ${op.end_time}` }] },
        {
          label: tr("Your exam period"),
          hint: `${setup.dates.length - exclusions.length} of ${setup.dates.length} dates have exams`,
          step: "DATES",
          rows: setup.dates.map((date) =>
            exclusions.includes(date)
              ? { label: formatExamDate(date), value: tr("No exams"), muted: true }
              : { label: formatExamDate(date), value: own[date] ? `${own[date].start_time} – ${own[date].end_time} · own hours` : `${op.start_time} – ${op.end_time}` },
          ),
          empty: tr("Select an exam to see its dates."),
        },
        {
          label: tr("Different hours"),
          step: "EXCEPTIONS",
          rows: Object.values(own).map((item) => ({ label: formatExamDate(item.date), value: `${item.start_time} – ${item.end_time}` })),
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

function CourseLengthsStep({ setup }) {
  const duration = useConstraint("session_duration");
  const patch = usePatch("session_duration");
  const exceptions = duration.course_exceptions ?? [];
  const update = (index, changes) => patch({ course_exceptions: exceptions.map((item, i) => (i === index ? { ...item, ...changes } : item)) });

  return (
    <>
      <SetupNotice {...setup} />
      <DateRows
        label={tr("Courses with their own length")}
        hint={tr("For example a practical exam.")}
        addLabel={<T>Add course</T>}
        rows={exceptions}
        empty={tr("Every course's exam lasts the same length.")}
        onAdd={() => patch({ course_exceptions: [...exceptions, { course_id: null, duration: duration.duration }] })}
        onRemove={(index) => patch({ course_exceptions: exceptions.filter((_, i) => i !== index) })}
        renderRow={(exception, index) => ({
          head: (
            <EntitySelect
              value={exception.course_id}
              placeholder={tr("Course")}
              onChange={(courseId) => update(index, { course_id: courseId })}
              options={setup.courses.map((course) => ({
                value: course.course_id,
                label: course.course_title,
                disabled: exceptions.some((item, i) => i !== index && item.course_id === course.course_id),
              }))}
            />
          ),
          body: (
            <div className="cw-options cw-options--compact" role="radiogroup" aria-label={tr("Exam length")}>
              {lengthsWith(Number(exception.duration)).map((length) => (
                <OptionTile key={length} selected={Number(exception.duration) === length} onClick={() => update(index, { duration: length })} title={formatDuration(length)} />
              ))}
            </div>
          ),
        })}
      />
    </>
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
      const name = (id) => setup.courses.find((course) => course.course_id === id)?.course_title ?? tr("Course");
      return [
        { label: tr("Exam length"), step: "DEFAULT", rows: [{ label: tr("Every exam"), value: duration.duration ? formatDuration(Number(duration.duration)) : tr("Not set") }] },
        {
          label: tr("Course lengths"),
          step: "COURSES",
          rows: (duration.course_exceptions ?? []).filter((item) => item.course_id).map((item) => ({ label: name(item.course_id), value: formatDuration(Number(item.duration) || 0) })),
          empty: tr("Every course uses the exam length."),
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

function DailyLimitDatesStep({ setup }) {
  const load = useConstraint("student_daily_load_range");
  const patch = usePatch("student_daily_load_range");
  const exceptions = load.date_exceptions ?? [];
  const update = (index, changes) => patch({ date_exceptions: exceptions.map((item, i) => (i === index ? { ...item, ...changes } : item)) });

  return (
    <DateRows
      label={tr("Dates with their own limit")}
      hint={tr("For example fewer exams on a short day.")}
      addLabel={<T>Add date</T>}
      rows={exceptions}
      empty={tr("Every date uses the same limits.")}
      onAdd={() => patch({ date_exceptions: [...exceptions, { date: null, max_sessions: load.max_sessions, min_sessions: 0 }] })}
      onRemove={(index) => patch({ date_exceptions: exceptions.filter((_, i) => i !== index) })}
      renderRow={(exception, index) => ({
        head: <ExamDateSelect value={exception.date} dates={setup.dates} exclude={exceptions.map((item) => item.date)} onChange={(date) => update(index, { date })} />,
        body: (
          <LimitInput
            label={tr("Most")}
            unit={tr("exams on this date")}
            hint={null}
            value={exception.max_sessions}
            min={1}
            max={10}
            onChange={(value) => update(index, { max_sessions: value })}
          />
        ),
      })}
    />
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
      return [
        { label: tr("Default limits"), step: "LIMITS", rows: [{ label: tr("Every date"), value: `${load.min_sessions} to ${load.max_sessions} exam(s)` }] },
        {
          label: tr("Your exam period"),
          step: "DATES",
          rows: setup.dates.map((date) =>
            excluded.includes(date)
              ? { label: formatExamDate(date), value: tr("No exams"), muted: true }
              : { label: formatExamDate(date), value: own[date] ? `At most ${own[date].max_sessions} · own limit` : `${load.min_sessions} to ${load.max_sessions}` },
          ),
          empty: tr("Select an exam to see its dates."),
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
