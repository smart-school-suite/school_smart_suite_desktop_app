import { BookOpenCheck } from "lucide-react";
import LinkGradeScaleDrawer from "../../../components/GradeScale/LinkGradeScaleDrawer";
import { useAddExamGradeScale } from "../../../hooks/exam/useAddExamGradeScale";
import { useGetExamDetails } from "../../../hooks/exam/useGetExamDetails";
import { tr } from "../../../i18n/T";

/** Links a grade scale to an exam or CA; locked once candidates are evaluated. */
function ConfigureGradeScaleWizzard({ handleClose, drawerData }) {
  const { data: details } = useGetExamDetails(drawerData?.id);
  const { mutate: addGradeScale, isPending } = useAddExamGradeScale(handleClose);
  const exam = details?.data;
  const type = exam?.exam_type?.type ?? drawerData?.exam_type;
  const isCa = String(type ?? "").toLowerCase() === "ca";
  const currentScaleId = exam?.grades_category_id ?? null;

  return (
    <LinkGradeScaleDrawer
      owner={{
        icon: BookOpenCheck,
        name: exam?.exam_type?.exam_name ?? drawerData?.exam_name ?? tr("Exam"),
        noun: isCa ? tr("CA") : tr("exam"),
        nounPlural: isCa ? tr("CAs") : tr("exams"),
        examType: type,
        maxScore: exam?.max_score ?? drawerData?.max_score,
        currentScaleId,
        locked: Boolean(exam?.has_evaluated_candidates) && Boolean(currentScaleId),
        lockText: tr("Candidates have already been evaluated with the current grade scale, so it can no longer change."),
      }}
      onLink={(scaleId, options) => addGradeScale({ examId: drawerData.id, gradeScaleCategoryId: scaleId }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default ConfigureGradeScaleWizzard;
