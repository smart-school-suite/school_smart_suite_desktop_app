import { useDispatch } from "react-redux";
import Switch from "../../components/FormComponents/InputComponents/Switch";
import { Note, OptionTile, Section, Stats } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { isRange, toMinutes } from "../../utils/examTimetable/buildRequest";
import { makeExamConstraintEditor } from "./ExamConstraintWizard";
import { EntitySelect, ExamDateSelect, formatExamDate, MinutesInput, SetupNotice, TimeRange } from "./fields";
import { useKindState, useTimetableKind } from "../TimetableKindContext";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
const useConstraint = (key) => useKindState((state) => state.constraints?.[key]);

/* -------------------------------------------------------------------------- */
/* Exam hours (operational period)                                            */
/* -------------------------------------------------------------------------- */

function OperationalPeriodConfigure({ setup }) {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const op = useConstraint("operational_period");
  const patch = (changes) => dispatch(kind.actions.patchConstraint({ key: "operational_period", patch: changes }));
  const exceptions = op.date_exceptions ?? [];
  const exclusions = op.date_exclusions ?? [];
  const hours = isRange(op.start_time, op.end_time) ? toMinutes(op.end_time) - toMinutes(op.start_time) : null;

  return (
    <>
      <Section label={tr("Daily exam hours")} hint={tr("No exam starts before or ends after these times.")}>
        <TimeRange
          start={op.start_time}
          end={op.end_time}
          onStart={(value) => patch({ start_time: value })}
          onEnd={(value) => patch({ end_time: value })}
        />
        {hours !== null && <Stats items={[{ label: tr("Exam hours a day"), value: (hours / 60).toFixed(hours % 60 ? 1 : 0), unit: "h" }]} />}
      </Section>

      <Section
        label={tr("Dates without exams")}
        hint={tr("Holidays or days the halls are not available. Tap a date to exclude it.")}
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
                onClick={() =>
                  patch({ date_exclusions: excluded ? exclusions.filter((item) => item !== date) : [...exclusions, date] })
                }
              >
                <span className="cw-day__short">{formatExamDate(date)}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section
        label={tr("Different hours on some dates")}
        hint={tr("For example a half day.")}
        action={
          <Button
            variant="link"
            icon="lucide:plus"
            onClick={() => patch({ date_exceptions: [...exceptions, { date: null, start_time: op.start_time, end_time: op.end_time }] })}
          >
            <T>Add date</T>
          </Button>
        }
      >
        {exceptions.length === 0 ? (
          <span className="text-iron-500 font-size-xs"><T>Every date uses the daily exam hours.</T></span>
        ) : (
          exceptions.map((exception, index) => {
            const update = (changes) =>
              patch({ date_exceptions: exceptions.map((item, i) => (i === index ? { ...item, ...changes } : item)) });
            return (
              <div key={index} className="cw-panel d-flex flex-column gap-2 mb-2">
                <div className="d-flex flex-row align-items-center gap-2">
                  <ExamDateSelect
                    value={exception.date}
                    dates={setup.dates.filter((date) => !exclusions.includes(date))}
                    exclude={exceptions.map((item) => item.date)}
                    onChange={(date) => update({ date })}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    danger
                    icon="lucide:trash-2"
                    onClick={() => patch({ date_exceptions: exceptions.filter((_, i) => i !== index) })}
                    aria-label={tr("Remove")}
                    title={tr("Remove")}
                  />
                </div>
                <TimeRange
                  start={exception.start_time}
                  end={exception.end_time}
                  onStart={(value) => update({ start_time: value })}
                  onEnd={(value) => update({ end_time: value })}
                />
              </div>
            );
          })
        )}
      </Section>
    </>
  );
}

export const OperationalPeriodEditor = makeExamConstraintEditor({
  get configureTitle() { return tr("Exam hours"); },
  get configureDescription() { return tr("Set when exams can take place each day of the exam period."); },
  points: [
    { get title() { return tr("Daily hours"); }, get text() { return tr("Every exam is placed between the start and end time."); } },
    { get title() { return tr("Excluded dates"); }, get text() { return tr("No exam is placed on a date you exclude."); } },
    { get title() { return tr("Date exceptions"); }, get text() { return tr("Some dates can have shorter or longer hours."); } },
  ],
  Configure: OperationalPeriodConfigure,
  summary: (constraints) => {
    const op = constraints.operational_period;
    return [
      { label: tr("Every date"), value: `${op.start_time} – ${op.end_time}` },
      ...(op.date_exceptions ?? []).filter((item) => item.date).map((item) => ({
        label: formatExamDate(item.date),
        value: `${item.start_time} – ${item.end_time}`,
      })),
      ...(op.date_exclusions ?? []).map((date) => ({ label: formatExamDate(date), value: "No exams" })),
    ];
  },
});

/* -------------------------------------------------------------------------- */
/* Exam length (session duration)                                             */
/* -------------------------------------------------------------------------- */

const DURATIONS = [60, 90, 120, 150, 180, 240];
const durationLabel = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} h` : null, rest ? `${rest} min` : null].filter(Boolean).join(" ");
};

function SessionDurationConfigure({ setup }) {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const duration = useConstraint("session_duration");
  const patch = (changes) => dispatch(kind.actions.patchConstraint({ key: "session_duration", patch: changes }));
  const exceptions = duration.course_exceptions ?? [];
  const courseName = (id) => setup.courses.find((course) => course.course_id === id)?.course_title ?? "Course";

  return (
    <>
      <Section label={tr("Every exam lasts")}>
        <div className="row g-2">
          {DURATIONS.map((minutes) => (
            <div key={minutes} className="col-4">
              <OptionTile
                selected={Number(duration.duration) === minutes}
                onClick={() => patch({ duration: minutes })}
                title={durationLabel(minutes)}
              />
            </div>
          ))}
        </div>
        <div className="d-flex flex-column gap-1 mt-2" style={{ width: "12rem" }}>
          <span className="text-iron-500 font-size-xs"><T>Or another length, in minutes</T></span>
          <MinutesInput value={duration.duration} onChange={(value) => patch({ duration: value })} />
        </div>
      </Section>

      <Section
        label={tr("Courses with a different length")}
        hint={tr("For example a practical exam.")}
        action={
          <Button
            variant="link"
            icon="lucide:plus"
            onClick={() => patch({ course_exceptions: [...exceptions, { course_id: null, duration: duration.duration }] })}
          >
            <T>Add course</T>
          </Button>
        }
      >
        <SetupNotice {...setup} />
        {exceptions.map((exception, index) => {
          const update = (changes) =>
            patch({ course_exceptions: exceptions.map((item, i) => (i === index ? { ...item, ...changes } : item)) });
          return (
            <div key={index} className="d-flex flex-row align-items-center gap-2 mb-2">
              <EntitySelect
                value={exception.course_id}
                placeholder={tr("Course")}
                onChange={(courseId) => update({ course_id: courseId })}
                options={setup.courses.map((course) => ({
                  value: course.course_id,
                  label: course.course_title,
                  disabled: exceptions.some((item, i) => i !== index && item.course_id === course.course_id),
                }))}
              />
              <div style={{ width: "8rem", flexShrink: 0 }} title={`Length of ${courseName(exception.course_id)} in minutes`}>
                <MinutesInput value={exception.duration} onChange={(value) => update({ duration: value })} />
              </div>
              <Button
                variant="ghost"
                size="sm"
                danger
                icon="lucide:trash-2"
                onClick={() => patch({ course_exceptions: exceptions.filter((_, i) => i !== index) })}
                aria-label={tr("Remove")}
                title={tr("Remove")}
              />
            </div>
          );
        })}
      </Section>
    </>
  );
}

export const SessionDurationEditor = makeExamConstraintEditor({
  get configureTitle() { return tr("Exam length"); },
  get configureDescription() { return tr("Choose how long an exam lasts, with exceptions for some courses."); },
  points: [
    { get title() { return tr("One length for every exam"); }, get text() { return tr("Each course's exam session lasts this long."); } },
    { get title() { return tr("Course exceptions"); }, get text() { return tr("Longer or shorter exams for specific courses."); } },
  ],
  Configure: SessionDurationConfigure,
  summary: (constraints, setup) => {
    const duration = constraints.session_duration;
    const name = (id) => setup.courses.find((course) => course.course_id === id)?.course_title ?? "Course";
    return [
      { label: tr("Every exam"), value: duration.duration ? durationLabel(Number(duration.duration)) : tr("Not set") },
      ...(duration.course_exceptions ?? [])
        .filter((item) => item.course_id)
        .map((item) => ({ label: name(item.course_id), value: durationLabel(Number(item.duration) || 0) })),
    ];
  },
});

/* -------------------------------------------------------------------------- */
/* Student daily load                                                         */
/* -------------------------------------------------------------------------- */

function Stepper({ value, onChange, min = 0, max = 10, label }) {
  return (
    <div className="d-flex flex-row align-items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        icon="lucide:minus"
        onClick={() => onChange(Math.max(min, Number(value) - 1))}
        aria-label={tr("Fewer {{label}}", { label })}
        title={tr("Fewer {{label}}", { label })}
      />
      <span className="fw-semibold tabular-nums" style={{ minWidth: "1.5rem", textAlign: "center" }}>{value}</span>
      <Button
        variant="ghost"
        size="sm"
        icon="lucide:plus"
        onClick={() => onChange(Math.min(max, Number(value) + 1))}
        aria-label={tr("More {{label}}", { label })}
        title={tr("More {{label}}", { label })}
      />
    </div>
  );
}

function DailyLoadConfigure({ setup }) {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const load = useConstraint("student_daily_load_range");
  const patch = (changes) => dispatch(kind.actions.patchConstraint({ key: "student_daily_load_range", patch: changes }));
  const exceptions = load.date_exceptions ?? [];

  return (
    <>
      <Section label={tr("Limit exams per day")}>
        <label className="d-flex flex-row align-items-center gap-2 mb-0">
          <Switch checked={!!load.enabled} onChange={(checked) => patch({ enabled: checked })} aria-label={tr("Limit exams per day")} />
          <span>{load.enabled ? tr("Students sit a limited number of exams a day") : tr("No limit")}</span>
        </label>
      </Section>

      {load.enabled && (
        <>
          <Section label={tr("Every date")}>
            <div className="d-flex flex-row gap-4">
              <div className="d-flex flex-column gap-1">
                <span className="text-iron-500 font-size-xs"><T>At most</T></span>
                <Stepper label="exams" value={load.max_sessions} min={1} onChange={(value) => patch({ max_sessions: value, min_sessions: Math.min(load.min_sessions, value) })} />
              </div>
              <div className="d-flex flex-column gap-1">
                <span className="text-iron-500 font-size-xs"><T>At least (on days with exams)</T></span>
                <Stepper label="exams" value={load.min_sessions} max={load.max_sessions} onChange={(value) => patch({ min_sessions: value })} />
              </div>
            </div>
            <Note>
              <T>The scheduler keeps every date within this range when it can. A date that has to go over it is reported as a request not honoured.</T>
            </Note>
          </Section>

          <Section
            label={tr("Different limits on some dates")}
            action={
              <Button
                variant="link"
                icon="lucide:plus"
                onClick={() =>
                  patch({ date_exceptions: [...exceptions, { date: null, max_sessions: load.max_sessions, min_sessions: 0 }] })
                }
              >
                <T>Add date</T>
              </Button>
            }
          >
            {exceptions.map((exception, index) => {
              const update = (changes) =>
                patch({ date_exceptions: exceptions.map((item, i) => (i === index ? { ...item, ...changes } : item)) });
              return (
                <div key={index} className="d-flex flex-row align-items-center gap-3 mb-2">
                  <ExamDateSelect value={exception.date} dates={setup.dates} exclude={exceptions.map((item) => item.date)} onChange={(date) => update({ date })} />
                  <span className="text-iron-500 font-size-xs text-nowrap">at most</span>
                  <Stepper label="exams" value={exception.max_sessions} min={1} onChange={(value) => update({ max_sessions: value })} />
                  <Button
                    variant="ghost"
                    size="sm"
                    danger
                    icon="lucide:trash-2"
                    onClick={() => patch({ date_exceptions: exceptions.filter((_, i) => i !== index) })}
                    aria-label={tr("Remove")}
                    title={tr("Remove")}
                  />
                </div>
              );
            })}
          </Section>
        </>
      )}
    </>
  );
}

export const DailyLoadEditor = makeExamConstraintEditor({
  get configureTitle() { return tr("Exams per day"); },
  get configureDescription() { return tr("Limit how many exams the students sit in one day."); },
  points: [
    { get title() { return tr("Maximum"); }, get text() { return tr("Dates are filled up to the maximum before more exams go on a date."); } },
    { get title() { return tr("Minimum"); }, get text() { return tr("Days that have exams get at least this many, grouping exams together."); } },
    { get title() { return tr("Spreading"); }, get text() { return tr("Without a limit, exams are spread over the whole exam period."); } },
  ],
  get emptyText() { return tr("No daily limit: exams are spread over the exam period."); },
  Configure: DailyLoadConfigure,
  summary: (constraints) => {
    const load = constraints.student_daily_load_range;
    if (!load?.enabled) return [];
    return [
      { label: tr("Every date"), value: `${load.min_sessions} to ${load.max_sessions} exam(s)` },
      ...(load.date_exceptions ?? []).filter((item) => item.date).map((item) => ({
        label: formatExamDate(item.date),
        value: `at most ${item.max_sessions}`,
      })),
    ];
  },
});

/* -------------------------------------------------------------------------- */
/* Candidates per invigilator                                                 */
/* -------------------------------------------------------------------------- */

const RATIOS = [null, 20, 30, 40, 50];

function InvigilationConfigure({ setup }) {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const ratio = useConstraint("candidates_per_invigilator");
  const candidates = setup.setup?.exam?.candidate_count ?? 0;

  return (
    <Section label={tr("One invigilator for every")} hint={tr("Each hall always gets at least one invigilator.")}>
      <div className="row g-2">
        {RATIOS.map((value) => (
          <div key={value ?? "hall"} className="col-6">
            <OptionTile
              selected={(ratio ?? null) === value}
              onClick={() => dispatch(kind.actions.setConstraint({ key: "candidates_per_invigilator", value }))}
              title={value ? `${value} candidates` : tr("Hall (one per hall)")}
              meta={value && candidates ? `${Math.ceil(candidates / value)} for ${candidates} candidates` : undefined}
            />
          </div>
        ))}
      </div>
      <Note><T>Nobody invigilates an exam for a course they teach. That rule is always applied.</T></Note>
    </Section>
  );
}

export const InvigilationEditor = makeExamConstraintEditor({
  get configureTitle() { return tr("Invigilators per hall"); },
  points: [
    { get title() { return tr("Per hall"); }, get text() { return tr("Every hall used by an exam gets its own invigilators."); } },
    { get title() { return tr("Never their own course"); }, get text() { return tr("Teachers are never given the exam of a course they teach."); } },
    { get title() { return tr("Fair load"); }, get text() { return tr("Whoever has invigilated least is picked first."); } },
  ],
  Configure: InvigilationConfigure,
  summary: (constraints) => [
    {
      label: tr("Invigilators"),
      value: Number(constraints.candidates_per_invigilator) > 0
        ? tr("One per {{count}} candidates", { count: constraints.candidates_per_invigilator })
        : tr("One per hall"),
    },
  ],
});
