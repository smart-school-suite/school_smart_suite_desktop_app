import { motion } from "framer-motion";
import { ArrowRight, BookOpenCheck, CalendarRange, CircleCheck, Lock, Sparkles } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
import EmptyState from "../../../components/errors/EmptyState";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { resetCreateExamState, setCreateExamValue } from "../../../Slices/exam/examSlice";
import { formatScheduleDate } from "../../../utils/feeSchedule/scheduleRules";
import { IssueAction } from "./SelectSchoolSemester";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
const TYPE_LABEL = { get ca() { return tr("Continuous Assessment"); }, get exam() { return tr("Semester Exam"); } };

/**
 * The semester chosen in step 1, as a quiet header for the next steps:
 *   [calendar] Second semester · 2026–2027
 *              Computer Science · Level 200   5 Mar 2027 – 20 May 2027
 */
export function SelectedSemester({ semester }) {
  const year = semester?.academic_year ?? {};
  const who = [year.specialty, year.level].filter(Boolean).join(" · ");
  return (
    <div className="d-flex flex-row align-items-center gap-2" style={{ minWidth: 0 }}>
      <div
        className="d-flex align-items-center justify-content-center rounded-3 primary-background-50 color-primary flex-shrink-0"
        style={{ height: "2.25rem", width: "2.25rem" }}
        aria-hidden="true"
      >
        <CalendarRange size={16} />
      </div>
      <div className="d-flex flex-column" style={{ minWidth: 0 }}>
        <span className="fw-semibold text-truncate">
          {[semester?.name, year.name].filter(Boolean).join(" · ")}
        </span>
        <span className="d-flex flex-row flex-wrap align-items-baseline column-gap-2 font-size-xs">
          {who && <span className="text-iron-500 text-truncate">{who}</span>}
          <span className="fw-medium text-iron-700 tabular-nums text-nowrap">
            {formatScheduleDate(semester?.start_date)} – {formatScheduleDate(semester?.end_date)}
          </span>
        </span>
      </div>
    </div>
  );
}

/** The type's kind, only when its name does not already say it. */
const kindOf = (type) => {
  const label = TYPE_LABEL[type.type];
  if (!label) return null;
  const name = (type.name ?? "").toLowerCase();
  return name.includes(label.toLowerCase()) || name.includes(type.type.toLowerCase()) ? null : tr(label);
};

/**
 * One exam type, in the same quiet card as the semesters. Its state shows in
 * one place each: selected (primary tint and a check), recommended (a small
 * primary label, only when there is a real choice), created (a green check and
 * its dates), locked (muted, with the prerequisite and the way to meet it).
 */
function ExamTypeCard({ type, selected, showRecommended, prerequisite, onSelect, onAction, onPickCa }) {
  const disabled = !type.available;
  const locked = disabled && !type.created && type.issue?.code === "ca_missing";
  const kind = kindOf(type);
  const select = () => !disabled && onSelect(type);
  return (
    <motion.div
      // An unavailable card is not a control: it holds its own action button.
      role={disabled ? undefined : "button"}
      tabIndex={disabled ? undefined : 0}
      aria-pressed={disabled ? undefined : selected}
      data-unavailable={disabled || undefined}
      whileTap={disabled ? undefined : { scale: 0.99 }}
      onClick={select}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          select();
        }
      }}
      className={`d-flex flex-row gap-2 p-2 border rounded-3 transition-all duration-200 ${
        disabled
          ? ""
          : selected
            ? "border-primary-300 bg-primary-50 pointer-cursor focus-ring-primary"
            : "pointer-cursor hover-bg-iron-50 hover-border-iron-300 focus-ring-primary"
      }`}
    >
      <div
        className={`d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 ${
          disabled ? "bg-iron-100 text-iron-500" : selected
            ? "primary-background-100 color-primary"
            : "primary-background-50 color-primary"
        }`}
        style={{ height: "2.25rem", width: "2.25rem" }}
        aria-hidden="true"
      >
        {locked ? <Lock size={15} /> : <BookOpenCheck size={16} />}
      </div>

      <div className="d-flex flex-column flex-grow-1 justify-content-center" style={{ minWidth: 0, rowGap: "0.125rem" }}>
        <div className="d-flex flex-row align-items-center justify-content-between gap-2">
          <span className={`fw-semibold text-truncate ${selected ? "color-primary" : disabled ? "text-iron-500" : ""}`}>
            {type.name}
          </span>
          {selected ? (
            <CircleCheck size={16} className="color-primary flex-shrink-0" aria-hidden="true" />
          ) : type.created ? (
            <span className="d-inline-flex align-items-center gap-1 font-size-xs fw-medium text-fern-700 text-nowrap flex-shrink-0">
              <CircleCheck size={13} className="text-fern-600" aria-hidden="true" /> <T>Created</T>
            </span>
          ) : showRecommended && type.recommended ? (
            <span className="d-inline-flex align-items-center gap-1 font-size-xs fw-medium color-primary text-nowrap flex-shrink-0">
              <Sparkles size={12} aria-hidden="true" /> <T>Recommended</T>
            </span>
          ) : null}
        </div>
        {kind && <span className="font-size-xs text-iron-500">{kind}</span>}

        {type.created && type.exam ? (
          <span className="d-flex flex-row flex-wrap align-items-baseline column-gap-2 font-size-xs">
            <span className="text-iron-500 tabular-nums">
              {formatScheduleDate(type.exam.start_date)} – {formatScheduleDate(type.exam.end_date)} · {tr("Out of")}{" "}
              {type.exam.max_score}
            </span>
            <IssueAction action="view_exams" onAction={onAction} />
          </span>
        ) : locked ? (
          <span className="d-flex flex-row flex-wrap align-items-center column-gap-2 font-size-xs" title={type.issue.message}>
            <span className="d-inline-flex align-items-center gap-1 text-iron-500">
              <Lock size={12} className="flex-shrink-0" aria-hidden="true" />
              {tr("Requires {{name}} first.", { name: prerequisite?.name ?? tr("Continuous Assessment") })}
            </span>
            {prerequisite?.available && (
              <button
                type="button"
                className="border-none bg-none p-0 d-inline-flex align-items-center gap-1 fw-semibold text-primary-600 font-size-xs"
                onClick={() => onPickCa(prerequisite.id)}
              >
                <T>Create CA first</T> <ArrowRight size={12} />
              </button>
            )}
          </span>
        ) : disabled && type.issue ? (
          <span className="d-flex flex-row flex-wrap align-items-baseline column-gap-2 font-size-xs" title={type.issue.message}>
            <span className="text-iron-500">{type.issue.title}</span>
            <IssueAction action={type.issue.action} onAction={onAction} />
          </span>
        ) : type.type === "exam" && type.ca_max_score != null ? (
          <span className="font-size-xs text-iron-500">
            {tr("Its max score adds the CA's {{score}} points.", { score: type.ca_max_score })}
          </span>
        ) : null}
      </div>
    </motion.div>
  );
}

function SelectExamType({ handleClose, nextStep, previousStep, stepBar }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const moduleState = useSelector((state) => state.exam.createExam);
  const semester = moduleState?.schoolSemester;
  const types = Array.isArray(semester?.exam_types) ? semester.exam_types : [];
  const selectedId = moduleState?.examType?.id;
  const [stepError, setStepError] = useState(null);
  // "Recommended" only helps when there is more than one type to choose from.
  const availableCount = types.filter((type) => type.available).length;

  const handleSelect = (type) => {
    setStepError(null);
    dispatch(setCreateExamValue({ value: type, field: "examType" }));
  };

  const goTo = (path) => {
    dispatch(resetCreateExamState());
    handleClose();
    navigate(path);
  };
  // "Create CA first": pick the CA and go straight to its details.
  const pickCa = (examTypeId) => {
    const ca = types.find((type) => type.id === examTypeId && type.available);
    if (!ca) return;
    handleSelect(ca);
    nextStep();
  };

  const handleNext = () => {
    if (!types.find((type) => type.id === selectedId)?.available) {
      setStepError({ title: tr("No exam type selected."), messages: [tr("Pick the exam to create to continue.")] });
      return;
    }
    nextStep();
  };

  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
        <span className="fw-medium"><T>Create Exam</T></span>
        <CloseButton
          aria-label={tr("Close drawer")}
          onClick={() => {
            dispatch(resetCreateExamState());
            handleClose();
          }}
        />
      </div>
      {stepBar}
      <div className="drawer-content px-2 font-size-sm pt-2 pb-5">
        <FormErrorBanner error={stepError} onDismiss={() => setStepError(null)} />
        <div className="d-flex flex-column gap-3">
          <SelectedSemester semester={semester} />
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.2} />
          <div className="d-flex flex-column">
            <span className="fw-semibold"><T>Which exam do you want to create?</T></span>
            <span className="font-size-xs text-iron-400">
              <T>Each is created once per academic year.</T>
            </span>
          </div>
          {types.length === 0 ? (
            <EmptyState
              mascot="sad"
              title={tr("No exam types for this semester")}
              description={tr("No CA or exam types are set up for this semester. Go back and pick another semester.")}
              height="40dvh"
              mascotHeight="6rem"
            />
          ) : (
            types.map((type) => (
              <ExamTypeCard
                key={type.id}
                type={type}
                selected={type.id === selectedId}
                showRecommended={availableCount > 1}
                prerequisite={types.find((other) => other.id === type.issue?.data?.exam_type_id)}
                onSelect={handleSelect}
                onAction={goTo}
                onPickCa={pickCa}
              />
            ))
          )}
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={previousStep}>
              <T>Back (select semester)</T>
            </Button>
            <Button onClick={handleNext} disabled={!selectedId}>
              <T>Next</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default SelectExamType;
