import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleCheck, Clock, Dot, GraduationCap, Info } from "lucide-react";
import { WizardFooter, WizardStep } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { formatExamDate, MinutesInput, TimeRange } from "../../examTimetable/constraints/fields";
import { isRange } from "../../utils/examTimetable/buildRequest";
import { describeError } from "../../utils/jointCourseTimetable/recommendSlot";
import { formatDuration } from "../../utils/semesterTimetable/timeUtils";
import Button from "../../components/Buttons/Button";
import { translateServer } from "../../i18n/serverText";
import { tr } from "../../i18n/T";
const DURATIONS = [60, 90, 120, 150, 180, 240];

const selectedCard = (isSelected) =>
  isSelected
    ? "border-1 border-solid border-primary-500 text-primary-500 bg-primary-50"
    : "border-1 border-solid border-iron-200 bg-white";

function Heading({ number, title, text }) {
  return (
    <div>
      <div className="d-flex flex-row align-items-center gap-1 fw-semibold">
        <span>{number}</span>
        <Dot size={12} />
        <span>{title}</span>
      </div>
      <span className="font-size-sm text-iron-500">{text}</span>
    </div>
  );
}

function CheckBubble({ show }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="bg-primary-500 text-white rounded-circle p-1 d-flex align-items-center justify-content-center"
          style={{ width: "18px", height: "18px" }}
        >
          <Check size={11} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** "CA" for a continuous assessment, "exam" otherwise: the word for what a specialty is still missing. */
export const examNoun = (examType) => (/\bCA\b/i.test(examType?.name ?? "") ? "CA" : "exam");

/** "Networking Engineering · Level One" → name and level. */
const splitLabel = (label = "") => {
  const [name, ...rest] = String(label).split(" · ");
  return { name, level: rest.join(" · ") };
};

function SpecialtyRow({ label, title, pending, noun }) {
  const { name, level } = splitLabel(label);
  return (
    <li className="d-flex flex-row align-items-center gap-2 py-1" title={title}>
      <GraduationCap size={14} strokeWidth={1.75} className="flex-shrink-0" style={{ color: "var(--cw-ink-3)" }} aria-hidden="true" />
      <span className="text-truncate flex-grow-1">
        <span className="fw-medium">{name}</span>
        {level && <span style={{ color: "var(--cw-ink-3)" }}> · {level}</span>}
      </span>
      <span
        className="d-flex flex-row align-items-center gap-1 flex-shrink-0 font-size-xs fw-medium"
        style={{ color: pending ? "var(--cw-warn-ink)" : "var(--cw-success)" }}
      >
        {pending ? <Clock size={13} aria-hidden="true" /> : <CircleCheck size={13} aria-hidden="true" />}
        {pending ? `${noun} pending` : "Eligible"}
      </span>
    </li>
  );
}

/**
 * Every specialty that takes the course: those with the exam are checked
 * when finding times; those still missing it are not, and the line under
 * the list says so (the API only reads the students of the linked exams).
 */
function LinkedSpecialties({ course }) {
  const specialties = course.specialties ?? [];
  const missing = course.specialties_without_exam ?? [];
  const noun = examNoun(course.exam_type);
  const period = (specialty) =>
    `Exam period ${formatExamDate(specialty.exam_period?.start_date, "d MMM yyyy")} – ${formatExamDate(specialty.exam_period?.end_date, "d MMM yyyy")}`;
  return (
    <section className="d-flex flex-column gap-1 font-size-sm" aria-label="Linked specialties">
      <span className="font-size-xs fw-medium" style={{ color: "var(--cw-ink-3)" }}>Linked specialties</span>
      <ul className="list-unstyled m-0 d-flex flex-column">
        {specialties.map((specialty) => (
          <SpecialtyRow key={specialty.exam_id} label={specialty.label} title={period(specialty)} noun={noun} />
        ))}
        {missing.map((item) => (
          <SpecialtyRow key={item.specialty_id} label={item.label} pending noun={noun} />
        ))}
      </ul>
      {missing.length > 0 && (
        <span className="d-flex flex-row align-items-start gap-1 font-size-xs" style={{ color: "var(--cw-ink-2)" }}>
          <Info size={13} className="flex-shrink-0" style={{ marginTop: 2 }} aria-hidden="true" />
          <span>
            Availability excludes students from specialties without an existing {noun}. Find times again once it&apos;s created.
          </span>
        </span>
      )}
    </section>
  );
}

function ChooseDurationStep({ nextStep, drawerData }) {
  const { course, dates, form, updateForm, proposal, generate, runGenerate } = drawerData;
  const minutes = Number(form.duration);
  const hoursValid = isRange(form.start_time, form.end_time);
  const valid = form.dates.length > 0 && minutes >= 15 && hoursValid;
  const lengths = DURATIONS.includes(minutes) || !minutes ? DURATIONS : [...DURATIONS, minutes].sort((a, b) => a - b);

  const toggleDate = (date) =>
    updateForm({ dates: form.dates.includes(date) ? form.dates.filter((item) => item !== date) : [...form.dates, date] });

  const handleNext = () => (proposal ? nextStep() : runGenerate(nextStep));

  return (
    <WizardStep
      title="When can the joint exam take place?"
      description="Choose exam dates. We'll find suitable times across the linked specialties."
      footer={
        <WizardFooter
          onNext={handleNext}
          nextLabel={generate.isPending ? "Finding free times…" : "Find free times"}
          nextDisabled={!valid || generate.isPending}
          nextIcon="lucide:sparkles"
          hint={
            dates.length === 0
              ? "The exam periods share no date"
              : form.dates.length === 0
                ? "Choose at least one date"
                : !hoursValid
                  ? "Exam hours must end after they start"
                  : "Choose an exam length of at least 15 minutes"
          }
        />
      }
    >
      <div className="d-flex flex-column gap-4">
        {generate.error && (
          <div className="jcs-alert jcs-alert--danger" role="alert">
            <Icon icon="lucide:circle-x" width={18} height={18} className="jcs-alert__icon" />
            <div className="d-flex flex-column gap-1">
              <span className="fw-semibold">{translateServer(generate.error?.response?.data?.errors?.title) ?? tr("Couldn't find free times")}</span>
              <span>{describeError(generate.error, "Something went wrong. Try again.")}</span>
            </div>
          </div>
        )}

        <LinkedSpecialties course={course} />

        <div className="d-flex flex-column gap-2">
          <Heading number="01" title="Exam Dates" text="The dates inside every linked specialty's exam period." />
          {dates.length === 0 ? (
            <div className="jcs-alert jcs-alert--warn" role="status">
              <Icon icon="lucide:calendar-x-2" width={18} height={18} className="jcs-alert__icon" />
              <span>The exam periods of the linked specialties have no date in common. Align their exam dates first.</span>
            </div>
          ) : (
            <>
              <div className="jcs-days" role="group" aria-label="Exam dates">
                {dates.map((date, index) => {
                  const isSelected = form.dates.includes(date);
                  return (
                    <motion.button
                      key={date}
                      type="button"
                      className={`cw-day jcs-day ${isSelected ? "is-selected" : ""}`}
                      aria-pressed={isSelected}
                      onClick={() => toggleDate(date)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      layout
                    >
                      <span className="jcs-day__name">{formatExamDate(date, "EEE d MMM")}</span>
                      <span className="jcs-day__meta">Day {index + 1} of {dates.length}</span>
                    </motion.button>
                  );
                })}
              </div>
              <div className="d-flex flex-row gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  icon="lucide:check-check"
                  onClick={() => updateForm({ dates })}
                >
                  All dates
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  icon="lucide:eraser"
                  onClick={() => updateForm({ dates: [] })}
                >
                  Clear
                </Button>
              </div>
            </>
          )}
        </div>

        <div className="d-flex flex-column gap-2">
          <Heading number="02" title="Exam Length" text="How long should the exam last?" />
          <div className="d-grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))" }}>
            {lengths.map((length) => {
              const isSelected = minutes === length;
              return (
                <motion.div
                  key={length}
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={0}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  layout
                  className={`card p-2 rounded-3 d-flex flex-column gap-3 cursor-pointer ${selectedCard(isSelected)}`}
                  onClick={() => updateForm({ duration: length })}
                  onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && updateForm({ duration: length })}
                >
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="font-size-xs text-iron-500">{length} min</span>
                    <CheckBubble show={isSelected} />
                  </div>
                  <span className="font-size-md fw-medium">{formatDuration(length)}</span>
                </motion.div>
              );
            })}
          </div>
          <div className="d-flex flex-column gap-1" style={{ width: "12rem" }}>
            <span className="font-size-xs fw-medium">Another length (minutes)</span>
            <div>
              <MinutesInput value={DURATIONS.includes(minutes) ? null : minutes || null} onChange={(value) => updateForm({ duration: value ?? 120 })} />
            </div>
          </div>
        </div>

        <div className="d-flex flex-column gap-2">
          <Heading number="03" title="Exam Hours" text="The exam starts and ends inside these hours on every chosen date." />
          <TimeRange
            start={form.start_time}
            end={form.end_time}
            onStart={(value) => updateForm({ start_time: value })}
            onEnd={(value) => updateForm({ end_time: value })}
          />
        </div>
      </div>
    </WizardStep>
  );
}

export default ChooseDurationStep;
