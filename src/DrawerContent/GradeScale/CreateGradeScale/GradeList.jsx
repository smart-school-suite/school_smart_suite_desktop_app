import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Check, CircleAlert, OctagonAlert, PenLine, Plus, TriangleAlert } from "lucide-react";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../../components/errors/Error";
import EmptyState from "../../../components/errors/EmptyState";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import Button from "../../../components/Buttons/Button";
import {
  updatedGradeContext,
  setGradeScaleLoadData,
} from "../../../Slices/academics/gradeScaleSlice";
import { RESIT_LABEL, RESULT, RESULT_LABEL } from "@/constants";
import {
  buildGradePayload,
  describeIssue,
  gradeCompletion,
  groupGradeScaleErrors,
  summarizeGrades,
  toDraftGrades,
} from "../../../utils/gradeScale/gradeScaleHelpers";
import { useGetGradeScaleCategoryId } from "../../../hooks/gradeScale/useGetGradeScaleCategoryId";
import { useCreateGradeScale } from "../../../hooks/gradeScale/useCreateGradeScale";
import { useUpdateGradeScale } from "../../../hooks/gradeScale/useUpdateGradeScale";
import { useFormError } from "../../../hooks/form/useFormError";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
import { CategorySummary, GradeTile, LINE, StatusPill, StepFooter, StepHeader } from "../GradeScaleParts";

const letters = (grades) => grades.map((grade) => grade.letter_grade).join(", ");

function GradeList({ mode = "create", stepBar, handleClose, requestClose, previousStep, goToStep }) {
  const isUpdate = mode === "update";
  const dispatch = useDispatch();
  const moduleState = useSelector((state) => state.gradeScale.gradeScale);
  const category = moduleState?.configContext?.category?.drawerData;
  const draftGrades = moduleState?.draft?.grades ?? {};
  const conflicts = moduleState?.diagnostics?.conflicts ?? [];
  const warnings = moduleState?.diagnostics?.warnings ?? [];
  const hasDraft = Object.keys(draftGrades).length > 0;

  const { data, isFetching, error } = useGetGradeScaleCategoryId(
    category?.id,
    moduleState?.configType,
    moduleState?.draft?.maximumScore,
  );
  const create = useCreateGradeScale(handleClose);
  const update = useUpdateGradeScale(handleClose);
  const { mutate, isPending } = isUpdate ? update : create;
  const { formError, errorBannerRef, handleServerError, setClientError, clearFormError } =
    useFormError();

  // Load the draft once fresh data is in (never a cached copy that a
  // refetch is about to replace), and only when there is no draft yet,
  // so edits survive going to the editor and back.
  useEffect(() => {
    if (hasDraft || isFetching || !data?.data?.grade_scales) return;
    const grades = toDraftGrades(data.data.grade_scales);
    if (Object.keys(grades).length > 0) {
      dispatch(setGradeScaleLoadData({ value: grades }));
    }
  }, [hasDraft, isFetching, data, dispatch]);

  const summary = summarizeGrades(draftGrades);
  const loading = !hasDraft && !error && (isFetching || !data);
  const problems = conflicts.length;
  const problemText =
    problems === 1
      ? tr("1 problem needs fixing before the scale can be saved.")
      : tr("{{n}} problems need fixing before the scale can be saved.", { n: problems });
  // An update can only change the grades the scale already has.
  const editable = isUpdate
    ? Object.values(draftGrades).filter((grade) => grade.grade_scale_id).length
    : summary.total;

  const openGrade = (grade) => {
    dispatch(updatedGradeContext({ field: "scale", data: { ...grade } }));
    goToStep(2);
  };

  const handleSave = () => {
    clearFormError();
    if (problems > 0) {
      setClientError(tr("Fix the highlighted grades"), problemText);
      return;
    }
    if (summary.partial.length > 0) {
      setClientError(
        tr("Finish the grades you started"),
        tr("Grades {{letters}} are missing values. Complete them or clear them before saving.", {
          letters: letters(summary.partial),
        }),
      );
      return;
    }
    const payload = buildGradePayload(draftGrades, { withId: isUpdate });
    if (payload.length === 0) {
      setClientError(tr("No grades to save"), tr("Set up at least one grade before saving the scale."));
      return;
    }
    const scoreKey = isUpdate ? "category_max_score" : "grade_max_score";
    mutate(
      {
        grade_scales: payload,
        [scoreKey]: moduleState.draft.maximumScore,
        grades_category_id: category.id,
      },
      { onError: handleServerError },
    );
  };

  return (
    <>
      <StepHeader
        title={isUpdate ? tr("Update Grade Scale") : tr("Grade Scale Configuration")}
        onClose={requestClose}
        closeDisabled={isPending}
      />
      {stepBar}
      <div className="drawer-content p-2 font-size-sm" style={{ paddingBottom: "6rem" }}>
        <div className="d-flex flex-column gap-3">
          <div className="d-flex flex-row align-items-center justify-content-between gap-2 flex-wrap">
            <CategorySummary category={category} maxScore={moduleState?.draft?.maximumScore} />
            {!loading && summary.total > 0 && (
              <span className="text-muted text-nowrap">
                {tr("{{done}} of {{total}} grades ready", {
                  done: summary.complete.length,
                  total: editable,
                })}
              </span>
            )}
          </div>

          {problems > 0 && (
            <div className="d-flex flex-row align-items-center gap-2 p-2 rounded-3 bg-red-50 text-red-700" role="status">
              <TriangleAlert size={14} className="flex-shrink-0" />
              <span>{problemText}</span>
            </div>
          )}

          {loading ? (
            <div className="d-flex flex-column gap-2">
              {[...Array(5)].map((_, index) => (
                <RectangleSkeleton key={index} height="4.5rem" width="100%" />
              ))}
            </div>
          ) : error && !hasDraft ? (
            <NotFoundError
              title={translateServer(error?.response?.data?.errors?.title) || tr("Could not load the grades")}
              description={
                translateServer(error?.response?.data?.errors?.description) ||
                tr("Check your connection and try again.")
              }
            />
          ) : summary.total === 0 ? (
            <EmptyState
              mascot="empty"
              title={tr("No letter grades yet")}
              description={tr("Add letter grades to the grading scheme first, then configure this scale.")}
            />
          ) : (
            <div className="d-flex flex-column gap-2">
              <small className="text-muted">
                {isUpdate ? (
                  <T>An update changes the grades this scale already has. Only complete grades are saved.</T>
                ) : (
                  <T>Only complete grades are saved. Grades you leave empty are skipped.</T>
                )}
              </small>
              {Object.values(draftGrades).map((grade) => (
                <GradeRow
                  key={grade.letter_grade_id}
                  grade={grade}
                  grades={draftGrades}
                  issues={groupGradeScaleErrors(grade.letter_grade_id, conflicts, warnings)}
                  locked={isUpdate && !grade.grade_scale_id}
                  onEdit={() => openGrade(grade)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <StepFooter
        banner={
          <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mx-2 mb-2" />
        }
      >
        <Button variant="ghost" onClick={previousStep} disabled={isPending} icon={ArrowLeft}>
          <T>Back</T>
        </Button>
        <div className="d-flex flex-row align-items-center gap-2">
          <Button variant="secondary" onClick={requestClose} disabled={isPending}>
            <T>Cancel</T>
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading || !moduleState?.isDirty || summary.complete.length === 0}
            loading={isPending}
          >
            {isUpdate ? <T>Save changes</T> : <T>Create Grade Scale</T>}
          </Button>
        </div>
      </StepFooter>
    </>
  );
}
export default GradeList;

function Value({ label, children }) {
  return (
    <div className="d-flex flex-column" style={{ minWidth: "4.5rem" }}>
      <small className="text-muted text-uppercase" style={{ fontSize: "0.65rem", letterSpacing: "0.04em" }}>
        {label}
      </small>
      <span className="fw-medium text-capitalize">{children || "—"}</span>
    </div>
  );
}

function GradeRow({ grade, grades, issues, locked, onEdit }) {
  const status = gradeCompletion(grade);
  const hasConflict = issues.conflicts.length > 0;
  const hasWarning = issues.warnings.length > 0;
  const empty = status === "empty";

  const pill = locked ? (
    <StatusPill tone="muted"><T>Not in this scale</T></StatusPill>
  ) : hasConflict ? (
    <StatusPill tone="danger" icon={TriangleAlert}><T>Action required</T></StatusPill>
  ) : status === "partial" ? (
    <StatusPill tone="warning" icon={CircleAlert}><T>Incomplete</T></StatusPill>
  ) : hasWarning ? (
    <StatusPill tone="warning" icon={OctagonAlert}><T>Review recommended</T></StatusPill>
  ) : status === "complete" ? (
    <StatusPill tone="success" icon={Check}><T>Ready</T></StatusPill>
  ) : (
    <StatusPill tone="muted"><T>Not Setup</T></StatusPill>
  );

  const resultValue = grade?.result?.value;
  const resitValue = grade?.resit_result?.value;
  return (
    <div
      className={`d-flex flex-column gap-2 p-2 border rounded-3 ${hasConflict ? "border-red-200" : ""}`}
      style={{ backgroundColor: "var(--surface-card, var(--bs-card-bg))" }}
    >
      <div className="d-flex flex-row align-items-center justify-content-between gap-2">
        <div className="d-flex flex-row align-items-center gap-2 min-w-0">
          <GradeTile letter={grade?.letter_grade} muted={empty || locked} />
          <div className="d-flex flex-column min-w-0">
            <span className="fw-semibold">{tr("Grade {{letter}}", { letter: grade?.letter_grade })}</span>
            {empty ? (
              <small className="text-muted">
                {locked ? (
                  <T>To add this grade, delete the scale and configure it again.</T>
                ) : (
                  <T>Set a score range and grade points for this grade.</T>
                )}
              </small>
            ) : (
              resultValue && (
                <small className={resultValue === RESULT.FAILED ? "text-red-700" : "text-fern-700"}>
                  {resultValue === RESULT.FAILED ? <T>Counts as failing</T> : <T>Counts as passing</T>}
                </small>
              )
            )}
          </div>
        </div>
        <div className="d-flex flex-row align-items-center gap-2 flex-shrink-0">
          {pill}
          {!locked && (
            <Button variant={empty ? "secondary" : "ghost"} size="sm" onClick={onEdit} icon={empty ? Plus : PenLine}>
              {empty ? <T>Set up</T> : <T>Edit</T>}
            </Button>
          )}
        </div>
      </div>

      {!empty && (
        <div className="d-flex flex-row flex-wrap gap-3 pt-2" style={{ borderTop: `1px solid ${LINE}` }}>
          <Value label={tr("Score Range")}>
            {grade?.min_score?.value || grade?.max_score?.value
              ? `${grade?.min_score?.value || "?"} – ${grade?.max_score?.value || "?"}`
              : ""}
          </Value>
          <Value label={tr("Grade Points")}>{grade?.grade_point?.value}</Value>
          <Value label={tr("Result")}>{resultValue ? tr(RESULT_LABEL[resultValue] ?? resultValue) : ""}</Value>
          <Value label={tr("Resit Result")}>{resitValue ? tr(RESIT_LABEL[resitValue] ?? resitValue) : ""}</Value>
          <Value label={tr("Performance")}>{grade?.performance?.value}</Value>
        </div>
      )}

      {(hasConflict || hasWarning) && (
        <ul className="list-unstyled m-0 d-flex flex-column gap-1">
          {[...issues.conflicts, ...issues.warnings].map((issue) => {
            const { text, other } = describeIssue(issue, grade.letter_grade_id, grades);
            const danger = issues.conflicts.includes(issue);
            return (
              <li
                key={issue.id}
                className={`d-flex flex-row align-items-center gap-1 ${danger ? "text-red-700" : "text-old-lace-700"}`}
              >
                {danger ? <TriangleAlert size={12} className="flex-shrink-0" /> : <OctagonAlert size={12} className="flex-shrink-0" />}
                <span>{tr(text, { other })}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
