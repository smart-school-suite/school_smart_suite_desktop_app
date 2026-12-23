import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { Circle, CircleCheck, Dot, Wand2 } from "lucide-react";
import { useRef, useState } from "react";
import CustomModal from "../../components/Modals/Modal";
import { MODAL_SIZE } from "@/constants/ui";
import ExamDateFixDialog, { formatPeriod } from "./ExamDateFixDialog";
import { EmptyState, WizardFooter, WizardStep } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { formatExamDate, TimeRange } from "../../examTimetable/constraints/fields";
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

/**
 * Shown instead of the form when the exam periods share no day: what is wrong, and a button to the dialog
 * that explains how to fix it (and fixes it, when the dates can move within the exam rules).
 */
function NoSharedDates({ course, onFixed }) {
  const [open, setOpen] = useState(false);
  const specialties = course?.specialties ?? [];
  const name = (item) => String(item.label ?? "").split(" · ")[0];
  const undated = specialties.filter((item) => !item.exam_period?.start_date || !item.exam_period?.end_date);
  const periods = specialties.map((item) => `${name(item)} (${formatPeriod(item.exam_period?.start_date, item.exam_period?.end_date)})`);

  return (
    <>
      <EmptyState
        icon="lucide:calendar-x-2"
        title={undated.length ? "Exam dates missing" : "The exam periods don't overlap"}
        text={
          undated.length
            ? `Set the exam dates of ${undated.map(name).join(", ")} first, so a shared day can be found.`
            : `${periods.length === 2 ? periods.join(" and ") : periods.join(", ")} have no day in common, so their students can't sit this exam together.`
        }
        action={
          <Button variant="primary" icon={Wand2} onClick={() => setOpen(true)} aria-haspopup="dialog">
            See how to fix
          </Button>
        }
      />
      <CustomModal show={open} handleClose={() => setOpen(false)} size={MODAL_SIZE.MD}>
        <ExamDateFixDialog course={course} handleClose={() => setOpen(false)} onFixed={onFixed} />
      </CustomModal>
    </>
  );
}

/**
 * The exam lengths as one radio group: the length first, its minutes under it. Arrow keys move the choice,
 * and only the chosen card is in the tab order.
 */
function LengthPicker({ lengths, value, onChange }) {
  const refs = useRef([]);
  const current = Math.max(0, lengths.indexOf(value));
  const move = (event, index) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const target = event.key === "Home" ? 0 : event.key === "End" ? lengths.length - 1 : step ? (index + step + lengths.length) % lengths.length : null;
    if (target === null) return;
    event.preventDefault();
    onChange(lengths[target]);
    refs.current[target]?.focus();
  };

  return (
    <div role="radiogroup" aria-label="Exam length" className="d-grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(7rem, 1fr))" }}>
      {lengths.map((length, index) => {
        const isSelected = value === length;
        return (
          <button
            key={length}
            ref={(node) => (refs.current[index] = node)}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={index === current ? 0 : -1}
            onClick={() => onChange(length)}
            onKeyDown={(event) => move(event, index)}
            className={`card rounded-4 text-start d-flex flex-column pointer-cursor transition-all duration-200 ${selectedCard(isSelected)}`}
            style={{ padding: "0.625rem 0.75rem", gap: 2 }}
          >
            <span className="d-flex flex-row align-items-center justify-content-between gap-2 w-100">
              <span className="fw-semibold font-size-md lh-sm tabular-nums text-nowrap">{formatDuration(length)}</span>
              {isSelected ? (
                <CircleCheck size={16} className="flex-shrink-0 text-primary-500" aria-hidden="true" />
              ) : (
                <Circle size={16} className="flex-shrink-0 text-iron-300" aria-hidden="true" />
              )}
            </span>
            <span className="font-size-xs text-iron-500 tabular-nums">{length} min</span>
          </button>
        );
      })}
    </div>
  );
}

function ChooseDurationStep({ nextStep, drawerData }) {
  const { course, dates, form, updateForm, proposal, generate, runGenerate, onDatesFixed } = drawerData;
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
      {dates.length === 0 ? (
        <NoSharedDates course={course} onFixed={onDatesFixed} />
      ) : (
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

        <div className="d-flex flex-column gap-2">
          <Heading number="01" title="Exam Dates" text="The dates inside every linked specialty's exam period." />
          {(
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
          <LengthPicker lengths={lengths} value={minutes} onChange={(length) => updateForm({ duration: length })} />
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
      )}
    </WizardStep>
  );
}

export default ChooseDurationStep;
