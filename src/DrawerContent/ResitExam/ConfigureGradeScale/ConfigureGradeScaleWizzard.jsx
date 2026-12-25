import { RotateCcw } from "lucide-react";
import LinkGradeScaleDrawer from "../../../components/GradeScale/LinkGradeScaleDrawer";
import { useAddResitExamGradeScale } from "../../../hooks/resitExam/useAddResitExamGradeScale";
import { useGetResitExamDetails } from "../../../hooks/resitExam/useGetResitExamDetails";
import { useGetResitExamUpdateRules } from "../../../hooks/resitExam/useGetResitExamUpdateRules";
import { tr } from "../../../i18n/T";

/** Links a grade scale to a resit exam; locked once resit scores are recorded. */
function ConfigureGradeScaleWizzard({ handleClose, drawerData }) {
  const { data: details } = useGetResitExamDetails(drawerData?.id);
  const { data: rules } = useGetResitExamUpdateRules(drawerData?.id);
  const { mutate: addGradeScale, isPending } = useAddResitExamGradeScale(handleClose);
  const resit = details?.data;
  const currentScaleId = resit?.grades_category_id ?? null;

  return (
    <LinkGradeScaleDrawer
      owner={{
        icon: RotateCcw,
        name: resit?.exam_type?.exam_name ?? drawerData?.exam_name ?? tr("Resit exam"),
        noun: tr("resit"),
        nounPlural: tr("resits"),
        examType: resit?.exam_type?.type ?? "resit",
        maxScore: resit?.max_score ?? drawerData?.max_score,
        currentScaleId,
        locked: (rules?.data?.dependents?.scores ?? 0) > 0 && Boolean(currentScaleId),
        lockText: tr("Resit scores have already been recorded with the current grade scale, so it can no longer change."),
      }}
      onLink={(scaleId, options) => addGradeScale({ resitExamId: drawerData.id, gradeScaleCategoryId: scaleId }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default ConfigureGradeScaleWizzard;
