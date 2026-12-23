import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Dot, TriangleAlert, Users } from "lucide-react";
import { useState } from "react";
import CustomModal from "../../components/Modals/Modal";
import { MODAL_SIZE } from "@/constants/ui";
import LinkedSpecialtiesDialog, { examNoun, exclusionReason, linkedSpecialties } from "./LinkedSpecialtiesDialog";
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

/**
 * How many specialties sit the exam, with their details one click away,
 * and a warning when some of their students are left out of the search.
 */
function SpecialtySummary({ course }) {
  const [open, setOpen] = useState(false);
  const { all, excluded } = linkedSpecialties(course);
  const noun = examNoun(course?.exam_type);
  return (
    <section className="d-flex flex-column gap-1 font-size-sm" aria-label="Linked specialties">
      <div className="d-flex flex-row align-items-center gap-2">
        <Users size={14} strokeWidth={1.75} style={{ color: "var(--cw-ink-3)" }} aria-hidden="true" />
        <span>
          {all.length} specialt{all.length === 1 ? "y takes" : "ies take"} this course
        </span>
        <Button variant="link" size="sm" iconRight={ArrowRight} onClick={() => setOpen(true)} aria-haspopup="dialog">
          View details
        </Button>
      </div>
      {excluded.length > 0 && (
        <span className="d-flex flex-row align-items-start gap-2 font-size-xs" style={{ color: "var(--cw-warn-ink)", lineHeight: 1.5 }}>
          <TriangleAlert size={14} strokeWidth={1.75} aria-hidden="true" className="flex-shrink-0" style={{ marginTop: 2 }} />
          <span>
            {excluded.length === 1 ? (
              <>
                <span className="fw-medium">{excluded[0].name} isn&apos;t included.</span> {exclusionReason(excluded[0], noun)}
              </>
            ) : (
              <>
                <span className="fw-medium">{excluded.length} specialties aren&apos;t included</span> (
                {excluded.map((item) => item.name).join(", ")}). View details to see why.
              </>
            )}{" "}
            {excluded.length === 1 ? "Its" : "Their"} students aren&apos;t checked for free times.
          </span>
        </span>
      )}
      <CustomModal show={open} handleClose={() => setOpen(false)} size={MODAL_SIZE.MD}>
        <LinkedSpecialtiesDialog course={course} handleClose={() => setOpen(false)} />
      </CustomModal>
    </section>
  );
}

/** Why no date is offered: a specialty without exam dates, or each specialty's period when they don't overlap. */
function NoSharedDates({ specialties = [] }) {
  const name = (item) => String(item.label ?? "").split(" · ")[0];
  const undated = specialties.filter((item) => !item.exam_period?.start_date || !item.exam_period?.end_date);
  if (undated.length) {
    return <span>Set the exam dates of {undated.map(name).join(", ")} first.</span>;
  }
  return (
    <div className="d-flex flex-column gap-1">
      <span>These exam periods don&apos;t share a day, so the students can&apos;t sit the exam together. Move them so they overlap:</span>
      <ul className="m-0 ps-3">
        {specialties.map((item) => (
          <li key={item.exam_id}>
            <span className="fw-medium">{name(item)}</span>: {formatExamDate(item.exam_period.start_date, "d MMM")} –{" "}
            {formatExamDate(item.exam_period.end_date, "d MMM yyyy")}
          </li>
        ))}
      </ul>
    </div>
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
      description="Choose dates to find a suitable shared exam time."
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

        <SpecialtySummary course={course} />

        <div className="d-flex flex-column gap-2">
          <Heading number="01" title="Exam Dates" text="The dates inside every linked specialty's exam period." />
          {dates.length === 0 ? (
            <div className="jcs-alert jcs-alert--warn" role="status">
              <Icon icon="lucide:calendar-x-2" width={18} height={18} className="jcs-alert__icon" />
              <NoSharedDates specialties={course?.specialties} />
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
