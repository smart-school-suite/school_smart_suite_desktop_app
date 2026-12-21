import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, CircleCheck, Eraser, Minus, OctagonAlert, TriangleAlert } from "lucide-react";
import { NumberInput, TextInput } from "../../../components/FormComponents/InputComponents";
import { numberSchema, nameSchema } from "../../../utils/validation";
import { useMaxGpa } from "../../../hooks/schoolBranchSetting/useMaxGpa";
import {
  setDraftFieldValue,
  setDraftFieldValidation,
} from "../../../Slices/academics/gradeScaleSlice";
import { RESIT, RESIT_LABEL, RESULT, RESULT_LABEL, EXAM_TYPE } from "@/constants";
import { describeIssue, groupGradeScaleErrors, GRADE_FIELDS } from "../../../utils/gradeScale/gradeScaleHelpers";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { CategorySummary, GradeTile, StepFooter, StepHeader } from "../GradeScaleParts";

function Choice({ label, selected, onSelect }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`d-flex flex-row align-items-center justify-content-between gap-2 p-2 border rounded-3 w-50 text-start bg-transparent transition-all duration-200 ${
        selected ? "border-primary-300 bg-primary-50 fw-medium" : "hover-bg-iron-50 hover-border-iron-300 focus-ring-primary"
      }`}
    >
      <span>{label}</span>
      <CircleCheck size={16} className="flex-shrink-0 color-primary" style={{ opacity: selected ? 1 : 0 }} aria-hidden="true" />
    </button>
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="d-flex flex-column gap-1 w-100">
      <span className="fw-medium">
        {label}
        {hint && <span className="fw-normal text-muted ms-1">{hint}</span>}
      </span>
      {children}
    </div>
  );
}

function GradeEditor({ mode = "create", stepBar, requestClose, goToStep }) {
  const dispatch = useDispatch();
  const maxGpa = useMaxGpa();
  const moduleState = useSelector((state) => state.gradeScale.gradeScale);
  const gradeId = moduleState?.configContext?.scale?.letter_grade_id;
  const grade = moduleState?.draft?.grades?.[gradeId];
  const category = moduleState?.configContext?.category?.drawerData;
  const maximumScore = moduleState?.draft?.maximumScore;
  const isCA = category?.exam_type === EXAM_TYPE.CA;

  // The wizard only shows this step while the grade is in the draft.
  if (!grade) return null;

  const issues = groupGradeScaleErrors(
    gradeId,
    moduleState?.diagnostics?.conflicts,
    moduleState?.diagnostics?.warnings,
  );

  const setValue = (field, value) =>
    dispatch(setDraftFieldValue({ field, value, grade_id: gradeId }));
  const setValidity = (field, value) =>
    dispatch(setDraftFieldValidation({ field, value, grade_id: gradeId }));

  // Picking a result also picks the resit outcome that usually goes with it.
  const pickResult = (result) => {
    setValue("result", result);
    const passed = result === RESULT.PASSED;
    setValue(
      "resit_result",
      isCA
        ? passed ? RESIT.LOW_RESIT_POTENTIAL : RESIT.HIGH_RESIT_POTENTIAL
        : passed ? RESIT.NO_RESIT : RESIT.RESIT,
    );
  };

  const clearGrade = () => {
    GRADE_FIELDS.forEach((field) => {
      setValue(field, "");
      setValidity(field, null);
    });
  };

  const scoreSchema = numberSchema({
    min: 0,
    max: Number(maximumScore) || 1000,
    required: true,
    messages: {
      max: tr("Scores cannot go above the maximum score ({{max}})", { max: maximumScore }),
      min: tr("Scores cannot be negative"),
      required: tr("Score required"),
    },
  });

  const resitOptions = isCA
    ? [RESIT.LOW_RESIT_POTENTIAL, RESIT.HIGH_RESIT_POTENTIAL]
    : [RESIT.NO_RESIT, RESIT.RESIT];

  const backToList = () => goToStep(1);

  return (
    <>
      <StepHeader title={tr("Edit grade")} onClose={requestClose} />
      {stepBar}
      <div className="drawer-content p-2 font-size-sm" style={{ paddingBottom: "6rem" }}>
        <div className="d-flex flex-column gap-3">
          <div className="d-flex flex-row align-items-center justify-content-between gap-2 flex-wrap">
            <div className="d-flex flex-row align-items-center gap-2">
              <GradeTile letter={grade.letter_grade} />
              <div className="d-flex flex-column">
                <small className="text-muted"><T>Grade Tier</T></small>
                <span className="fw-semibold">{tr("Grade {{letter}}", { letter: grade.letter_grade })}</span>
              </div>
            </div>
            <CategorySummary category={category} maxScore={maximumScore} />
          </div>

          {(issues.conflicts.length > 0 || issues.warnings.length > 0) && (
            <ul className="list-unstyled m-0 d-flex flex-column gap-1">
              {[...issues.conflicts, ...issues.warnings].map((issue) => {
                const danger = issues.conflicts.includes(issue);
                const { text, other } = describeIssue(issue, gradeId, moduleState.draft.grades);
                return (
                  <li
                    key={issue.id}
                    className={`d-flex flex-row align-items-center gap-2 p-2 rounded-3 ${
                      danger ? "bg-red-50 text-red-700" : "bg-old-lace-50 text-old-lace-700"
                    }`}
                  >
                    {danger ? <TriangleAlert size={14} className="flex-shrink-0" /> : <OctagonAlert size={14} className="flex-shrink-0" />}
                    <span>{tr(text, { other })}</span>
                  </li>
                );
              })}
            </ul>
          )}

          <Field label={tr("Score Range")} hint={tr("(0 – {{max}})", { max: maximumScore })}>
            <div className="d-flex flex-row align-items-start gap-2">
              <div className="w-50">
                <NumberInput
                  placeholder={tr("Min Score")}
                  validationSchema={scoreSchema}
                  step={"0.1"}
                  onChange={(value) => setValue("min_score", value)}
                  onValidationChange={(value) => setValidity("min_score", value)}
                  value={grade.min_score?.value}
                />
              </div>
              <Minus size={16} className="flex-shrink-0 text-iron-400" style={{ marginTop: "0.6rem" }} />
              <div className="w-50">
                <NumberInput
                  placeholder={tr("Max Score")}
                  validationSchema={scoreSchema}
                  step={"0.1"}
                  onChange={(value) => setValue("max_score", value)}
                  onValidationChange={(value) => setValidity("max_score", value)}
                  value={grade.max_score?.value}
                />
              </div>
            </div>
          </Field>

          <Field label={tr("Grade Points")} hint={`(0 – ${maxGpa.toFixed(2)})`}>
            <NumberInput
              placeholder={tr("Enter Grade Point")}
              validationSchema={numberSchema({
                min: 0,
                max: maxGpa,
                required: true,
                messages: {
                  max: tr("Grade points cannot exceed the Maximum Attainable GPA ({{max}})", { max: maxGpa.toFixed(2) }),
                  min: tr("Grade Point Must Be Atleast 0"),
                  required: tr("Grade Point Required"),
                },
              })}
              step={"0.1"}
              onChange={(value) => setValue("grade_point", value)}
              onValidationChange={(value) => setValidity("grade_point", value)}
              value={grade.grade_point?.value}
            />
          </Field>

          <Field label={tr("Performance Level")}>
            <TextInput
              validationSchema={nameSchema({
                min: 3,
                max: 50,
                required: true,
                messages: {
                  required: tr("Performance Level Required"),
                  min: tr("Performance Level Must Be Atleast 3 characters Long"),
                  max: tr("Performance Level Must Not Exceed 50 Characters"),
                },
              })}
              placeholder={tr("E.g Excellent, Very Good Below")}
              onChange={(value) => setValue("performance", value)}
              onValidationChange={(value) => setValidity("performance", value)}
              value={grade.performance?.value}
            />
          </Field>

          <Field label={tr("Result")}>
            <div className="d-flex flex-row gap-2" role="radiogroup" aria-label={tr("Result")}>
              {[RESULT.PASSED, RESULT.FAILED].map((value) => (
                <Choice
                  key={value}
                  label={tr(RESULT_LABEL[value])}
                  selected={grade.result?.value === value}
                  onSelect={() => pickResult(value)}
                />
              ))}
            </div>
          </Field>

          <Field label={tr("Resit Result")}>
            <div className="d-flex flex-row gap-2" role="radiogroup" aria-label={tr("Resit Result")}>
              {resitOptions.map((value) => (
                <Choice
                  key={value}
                  label={tr(RESIT_LABEL[value])}
                  selected={grade.resit_result?.value === value}
                  onSelect={() => setValue("resit_result", value)}
                />
              ))}
            </div>
          </Field>
        </div>
      </div>
      <StepFooter>
        <Button variant="ghost" onClick={backToList} icon={ArrowLeft}>
          <T>Grade List</T>
        </Button>
        <div className="d-flex flex-row align-items-center gap-2">
          {mode !== "update" && (
            <Button variant="secondary" onClick={clearGrade} icon={Eraser}>
              <T>Clear grade</T>
            </Button>
          )}
          <Button onClick={backToList}>
            <T>Done</T>
          </Button>
        </div>
      </StepFooter>
    </>
  );
}
export default GradeEditor;
