import { CircleCheck, Lock, Scale, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import Button, { CloseButton } from "../../components/Buttons/Button";
import { NotFoundError } from "../../components/errors/Error";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { Badge, BADGE_VARIANT } from "../../components/Renderer/badges";
import { RESIT_LABEL, RESULT, RESULT_LABEL } from "@/constants";
import { useGetGradeScaleCategories } from "../../hooks/gradeScale/useGetGradeScaleCategories";
import { useFormError } from "../../hooks/form/useFormError";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const STEPS = [
  { get title() { return tr("Choose a grade scale"); } },
  { get title() { return tr("Review and link"); } },
];

// How a kind of grading is written in a sentence.
const typeWord = (type) => (String(type ?? "").toLowerCase() === "ca" ? "CA" : String(type ?? tr("other")).toLowerCase());

const sameScore = (a, b) => Math.abs(Number(a) - Number(b)) < 0.0001;
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** Why a scale can't be linked to this resit exam, or null. The API refuses the same. */
export function unavailableReason(scale, exam) {
  if (exam?.examType && String(scale.exam_type ?? "").toLowerCase() !== String(exam.examType).toLowerCase()) {
    return tr("For {{type}} grading, not {{noun}}", { type: typeWord(scale.exam_type), noun: exam.nounPlural });
  }
  if (exam?.maxScore != null && !sameScore(scale.max_score, exam.maxScore)) {
    return tr("Out of {{scale}}; the {{noun}} is out of {{exam}}", { scale: Number(scale.max_score), noun: exam.noun, exam: Number(exam.maxScore) });
  }
  return null;
}

/** The scale's grades, best first. */
const gradesOf = (scale) =>
  [...(scale?.grade_scale ?? [])].sort((a, b) => Number(b.maximum_score) - Number(a.maximum_score));

function ScaleOption({ scale, selected, current, reason, onSelect }) {
  const disabled = Boolean(reason);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`w-100 text-start border rounded-3 p-2 d-flex flex-row align-items-start gap-2 transparent-bg ${
        selected ? "border-primary-400 bg-primary-50" : disabled ? "" : "hover-bg-iron-50 pointer-cursor"
      }`}
      style={disabled ? { opacity: 0.5 } : undefined}
    >
      <span
        className="d-flex align-items-center justify-content-center rounded-3 bg-primary-50 text-primary-600 flex-shrink-0"
        style={{ width: "2.25rem", height: "2.25rem" }}
      >
        <Scale size={16} strokeWidth={1.75} />
      </span>
      <span className="d-flex flex-column gap-1 flex-grow-1" style={{ minWidth: 0 }}>
        <span className="d-flex flex-row align-items-center gap-2">
          <span className="fw-semibold text-truncate">{scale.grade_title ?? tr("Grade scale")}</span>
          {current && <Badge status="current" label={tr("Current")} variant={BADGE_VARIANT.PRIMARY} showIcon={false} />}
        </span>
        <span className="font-size-xs text-iron-500">
          {reason ?? `${tr("Out of {{max}}", { max: Number(scale.max_score) })} · ${plural(scale.passing_grade_count ?? 0, "passing grade")} · ${plural(scale.failing_grade_count ?? 0, "failing grade")}`}
        </span>
        <span className="d-flex flex-row flex-wrap gap-1 pt-1">
          {gradesOf(scale).map((grade) => (
            <span
              key={grade.id ?? grade.letter_grade_id}
              className={`rounded-2 px-2 font-size-xs fw-medium ${grade.result === RESULT.FAILED ? "bg-red-50 text-red-600" : "bg-iron-100 text-iron-700"}`}
            >
              {grade.grade?.letter_grade ?? grade.letter_grade}
            </span>
          ))}
        </span>
      </span>
      {selected && <CircleCheck size={16} className="text-primary-500 flex-shrink-0 mt-1" aria-hidden="true" />}
    </button>
  );
}

function ChooseStep({ scales, isLoading, error, exam, selectedId, onSelect, locked }) {
  const [query, setQuery] = useState("");
  const options = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return scales
      .filter((scale) => scale.is_configured)
      .filter((scale) => !needle || String(scale.grade_title ?? "").toLowerCase().includes(needle))
      .map((scale) => ({ scale, reason: unavailableReason(scale, exam) }))
      // Scales that fit this resit exam first.
      .sort((a, b) => Number(Boolean(a.reason)) - Number(Boolean(b.reason)));
  }, [scales, query, exam]);

  if (isLoading) {
    return (
      <div className="d-flex flex-column gap-2">
        {[...Array(4)].map((_, index) => <RectangleSkeleton key={index} height="5rem" width="100%" />)}
      </div>
    );
  }
  if (error) {
    return (
      <NotFoundError
        title={translateServer(error?.response?.data?.errors?.title)}
        description={translateServer(error?.response?.data?.errors?.description)}
      />
    );
  }

  const fitting = options.filter((option) => !option.reason).length;
  return (
    <div className="d-flex flex-column gap-2">
      {locked && (
        <div className="d-flex flex-row align-items-start gap-2 rounded-3 p-2 bg-iron-50 text-iron-600">
          <Lock size={14} className="flex-shrink-0 mt-1" />
          <span>{exam.lockText}</span>
        </div>
      )}
      <SearchInput placeholder={tr("Find a grade scale")} value={query} onChange={setQuery} />
      {!locked && scales.length > 0 && fitting === 0 && !query && (
        <div className="d-flex flex-row align-items-start gap-2 rounded-3 p-2 bg-old-lace-50 text-old-lace-700">
          <TriangleAlert size={14} className="flex-shrink-0 mt-1" />
          <span>
            {tr("No {{type}} grade scale is out of {{max}}. Create one in Grade Scales, or change the {{noun}}'s max score.", { type: typeWord(exam.examType), max: Number(exam?.maxScore ?? 0), noun: exam.noun })}
          </span>
        </div>
      )}
      <div role="radiogroup" aria-label={tr("Grade scales")} className="d-flex flex-column gap-2">
        {options.length === 0 ? (
          <span className="text-iron-500 py-2">{query ? tr("No grade scale matches your search.") : tr("No grade scale is set up yet.")}</span>
        ) : (
          options.map(({ scale, reason }) => (
            <ScaleOption
              key={scale.id}
              scale={scale}
              selected={selectedId === scale.id}
              current={exam?.currentScaleId === scale.id}
              reason={locked && exam?.currentScaleId !== scale.id ? reason ?? tr("Locked: scores are recorded") : reason}
              onSelect={() => onSelect(scale.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function ReviewStep({ scale, exam }) {
  const grades = gradesOf(scale);
  return (
    <div className="d-flex flex-column gap-3">
      <section className="border rounded-3 d-flex flex-row align-items-center gap-2 p-2">
        <span
          className="d-flex align-items-center justify-content-center rounded-3 bg-primary-50 text-primary-600 flex-shrink-0"
          style={{ width: "2.5rem", height: "2.5rem" }}
        >
          <Scale size={18} strokeWidth={1.75} />
        </span>
        <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
          <span className="fw-semibold text-truncate">{scale.grade_title}</span>
          <span className="font-size-xs text-iron-500">
            {tr("Out of {{max}}", { max: Number(scale.max_score) })} · {plural(grades.length, "grade")}
          </span>
        </div>
        {exam?.currentScaleId === scale.id && <Badge status="current" label={tr("Current")} variant={BADGE_VARIANT.PRIMARY} showIcon={false} />}
      </section>

      <section className="d-flex flex-column gap-1">
        <span className="font-size-xs fw-semibold text-iron-500">{tr("How {{noun}} scores are graded", { noun: exam.noun })}</span>
        <div className="border rounded-3">
          <div className="d-flex flex-row px-2 py-1 border-bottom font-size-xs text-iron-500">
            <span style={{ width: "16%" }}><T>Grade</T></span>
            <span style={{ width: "24%" }}><T>Score range</T></span>
            <span style={{ width: "16%" }}><T>Points</T></span>
            <span style={{ width: "18%" }}><T>Result</T></span>
            <span style={{ width: "26%" }}><T>Resit</T></span>
          </div>
          {grades.map((grade, index) => {
            const failed = grade.result === RESULT.FAILED;
            return (
              <div
                key={grade.id ?? index}
                className={`d-flex flex-row align-items-center px-2 py-2 ${index === grades.length - 1 ? "" : "border-bottom"}`}
              >
                <span style={{ width: "16%" }} className="fw-semibold">{grade.grade?.letter_grade ?? grade.letter_grade}</span>
                <span style={{ width: "24%" }} className="tabular-nums">
                  {Number(grade.minimum_score)} – {Number(grade.maximum_score)}
                </span>
                <span style={{ width: "16%" }} className="tabular-nums">{Number(grade.grade_points)}</span>
                <span style={{ width: "18%" }} className={failed ? "text-red-600" : "text-fern-600"}>
                  {RESULT_LABEL[failed ? RESULT.FAILED : RESULT.PASSED]}
                </span>
                <span style={{ width: "26%" }} className="text-iron-500 text-truncate">{RESIT_LABEL[grade.resit_result] ?? "—"}</span>
              </div>
            );
          })}
        </div>
      </section>
      <span className="font-size-xs text-iron-500">
        {tr("Each candidate's score is turned into a grade with this scale when {{noun}} results are computed.", { noun: exam.noun })}
      </span>
    </div>
  );
}

/**
 * Links a grade scale to an exam or a resit exam in two steps: choose one of
 * the school's grade scales that fits it (same kind of grading and max
 * score, as the API requires), then review its grades and link it. A scale
 * already used to record scores can't be replaced.
 *
 * `owner`: { icon, name, noun ("exam", "resit exam"), nounPlural, examType,
 * maxScore, currentScaleId, locked, lockText }; `onLink(scaleId, { onError })`.
 */
export default function LinkGradeScaleDrawer({ owner, onLink, isPending, handleClose }) {
  const [step, setStep] = useState(0);
  const { data: scalesData, isLoading, error } = useGetGradeScaleCategories();
  const scales = scalesData?.data ?? [];
  const [selectedId, setSelectedId] = useState(null);
  const chosenId = selectedId ?? owner.currentScaleId;
  const chosen = scales.find((scale) => scale.id === chosenId) ?? null;
  const chosenFits = chosen && !unavailableReason(chosen, owner);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(tr("Could Not Link Grade Scale"));
  const OwnerIcon = owner.icon;
  const locked = owner.locked;
  const exam = owner;

  const link = () => {
    clearFormError();
    onLink(chosen.id, { onError: handleServerError });
  };
  const unchanged = chosen?.id === owner.currentScaleId;

  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
        <div className="d-flex flex-row align-items-center gap-2" style={{ minWidth: 0 }}>
          <span
            className="d-flex align-items-center justify-content-center rounded-3 bg-primary-50 text-primary-600 flex-shrink-0"
            style={{ width: "2rem", height: "2rem" }}
          >
            <OwnerIcon size={15} strokeWidth={1.75} />
          </span>
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className="fw-semibold text-truncate">
              {owner.name} · <T>Grade scale</T>
            </span>
            <span className="font-size-xs text-iron-500">
              {tr("Step {{step}} of {{total}}", { step: step + 1, total: STEPS.length })} · {STEPS[step].title}
              {exam.maxScore != null && ` · ${tr("Out of {{max}}", { max: Number(exam.maxScore) })}`}
            </span>
          </div>
        </div>
        <CloseButton aria-label={tr("Close drawer")} onClick={() => handleClose?.()} />
      </div>
      <div className="drawer-content px-2 pt-2 pb-3 font-size-sm">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-2" />
        {step === 0 ? (
          <ChooseStep
            scales={scales}
            isLoading={isLoading}
            error={error}
            exam={exam}
            selectedId={chosenId}
            onSelect={setSelectedId}
            locked={locked}
          />
        ) : (
          chosen && <ReviewStep scale={chosen} exam={exam} />
        )}
      </div>

      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-row align-items-center justify-content-between w-100 p-2 border-top">
          {step === 0 ? (
            <>
              <Button variant="ghost" onClick={() => handleClose?.()}><T>Cancel</T></Button>
              <Button disabled={!chosenFits || (locked && !unchanged)} onClick={() => setStep(1)}><T>Review</T></Button>
            </>
          ) : (
            <>
              <Button variant="ghost" disabled={isPending} onClick={() => setStep(0)}><T>Back</T></Button>
              <Button onClick={link} loading={isPending} disabled={unchanged}>
                {unchanged ? tr("Already linked") : tr("Link grade scale")}
              </Button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
