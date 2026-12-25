import { useDispatch, useSelector } from "react-redux";
import ScoreEntryDialog from "../../components/Evaluation/ScoreEntryDialog";
import UnpaidResitsNotice from "../../components/Evaluation/UnpaidResitsNotice";
import { useGetResitEvaluationHelperData } from "../../hooks/resitEvaluation/useGetEvaluationHelperData";
import { useCreateResitScore } from "../../hooks/resitEvaluation/useCreateResitScores";
import { useFormError } from "../../hooks/form/useFormError";
import { submitScores, useScoreEntry } from "../../hooks/evaluation/useScoreEntry";
import {
  resetResitScoreState,
  setInitialData,
  updateScore,
} from "../../Slices/resit/resitEvaluationSlice";
import { tr } from "../../i18n/T";

/**
 * An End of Year Resit holds courses failed in every semester: each course
 * is labelled with its semester. A semester resit's courses share one, so
 * they get no label.
 */
const withSemesterLabels = (data) =>
  (Array.isArray(data?.courses) ? data.courses : []).map((course) => ({
    ...course,
    semester_label: data?.is_end_of_year ? course?.semester ?? null : null,
  }));

function AddResitScores({ handleClose, rowData }) {
  const dispatch = useDispatch();
  const state = useSelector((store) => store.resitEvaluation);
  const currency = useSelector((store) => store.auth.user?.schoolDetails?.school?.country?.currency ?? "");
  const candidateId = rowData?.id;

  const helperQuery = useGetResitEvaluationHelperData(candidateId);
  // With "Only Evaluate Paid Resits" on, the API leaves unpaid resits out of
  // the courses and lists them here.
  const unpaidCourses = helperQuery.data?.data?.unpaid_courses ?? [];
  const allUnpaid = unpaidCourses.length > 0;
  const { mutate: createResitScores, isPending } = useCreateResitScore(handleClose, candidateId);
  const form = useFormError(tr("Failed To Add Resit Scores"));

  const entry = useScoreEntry({
    helperQuery,
    scores: state.scores,
    maxScore: state.maxScore,
    initialise: (data) =>
      dispatch(
        setInitialData({
          courses: withSemesterLabels(data),
          gradeScale: data.grade_scale,
          maxGpa: data.max_gpa,
          // the helper sends the resit exam as resit_exam
          maxScore: data.resit_exam?.max_score ?? data.exam?.max_score,
        }),
      ),
    reset: () => dispatch(resetResitScoreState()),
  });

  const save = () =>
    submitScores({
      entry,
      form,
      scores: state.scores,
      send: (onError) =>
        createResitScores(
          {
            candidate_id: candidateId,
            scores: state.scores.map((course) => ({
              resit_id: course.resit_id,
              score: course.score,
            })),
          },
          { onError },
        ),
    });

  return (
    <ScoreEntryDialog
      title={tr("Evaluate Resit Candidate")}
      rowData={rowData}
      isLoading={entry.isLoading}
      error={entry.error}
      onRetry={entry.retry}
      isRetrying={entry.isRetrying}
      scores={state.scores}
      hasGradeScale={state.gradeScale.length > 0}
      summary={state.resultSummary}
      maxGpa={state.maxGpa}
      inputMax={state.maxScore}
      onScoreChange={(course, score) => dispatch(updateScore({ key: course.key, score }))}
      entry={entry}
      form={form}
      onSave={save}
      isSaving={isPending}
      onClose={handleClose}
      notice={<UnpaidResitsNotice courses={unpaidCourses} currency={currency} />}
      emptyTitle={allUnpaid ? tr("No paid resits to evaluate") : tr("No resits to evaluate")}
      emptyDescription={
        allUnpaid
          ? tr("This school only evaluates paid resits, and none of this candidate's resits are paid for this attempt.")
          : tr("This candidate has no outstanding resits for the exams this resit covers.")
      }
    />
  );
}

export default AddResitScores;
