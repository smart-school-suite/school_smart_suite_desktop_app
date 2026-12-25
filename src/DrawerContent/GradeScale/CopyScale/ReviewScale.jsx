import { useSelector } from "react-redux";
import { ArrowLeft, Copy, TriangleAlert } from "lucide-react";
import { useGetGradeScaleCategoryId } from "../../../hooks/gradeScale/useGetGradeScaleCategoryId";
import { useCopyGradeScale } from "../../../hooks/gradeScale/useCopyGradeScale";
import { useBulkCopyGradeScale } from "../../../hooks/gradeScale/useBulkCopyGradeScale";
import { NotFoundError } from "../../../components/errors/Error";
import EmptyState from "../../../components/errors/EmptyState";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
import { CategorySummary, GradePreview, StepFooter, StepHeader } from "../GradeScaleParts";
import { CopyTargetSummary, copyTargets } from "./SelectScale";

function ReviewScale({ stepBar, handleClose, requestClose, previousStep, drawerData }) {
  const source = useSelector((state) => state.gradeScale.gradeScale.copyGrade?.sourceScale);
  const { isBulk, targets } = copyTargets(drawerData);
  const { mutate: copyGradeScale, isPending } = useCopyGradeScale(handleClose);
  const { mutate: bulkCopyGradeScale, isPending: isBulkPending } = useBulkCopyGradeScale(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError();
  const { data, isLoading, error } = useGetGradeScaleCategoryId(source?.id);
  const pending = isPending || isBulkPending;

  const grades = (data?.data?.grade_scales ?? []).filter((grade) => grade?.configuration?.is_configured);
  // Copying adds grades; a category that already has a scale would end up
  // with two sets, so it has to be cleared first.
  const configured = targets.filter((item) => item?.is_configured);

  const handleCopy = () => {
    clearFormError();
    if (isBulk) {
      bulkCopyGradeScale(
        { source_category_id: source.id, target_category_ids: targets.map((item) => item.id) },
        { onError: handleServerError },
      );
      return;
    }
    copyGradeScale(
      { sourceCategoryId: source.id, targetCategoryId: targets[0]?.id },
      { onError: handleServerError },
    );
  };

  return (
    <>
      <StepHeader title={tr("Copy Grade Scale")} onClose={requestClose} closeDisabled={pending} />
      {stepBar}
      <div className="drawer-content p-2 font-size-sm" style={{ paddingBottom: "6rem" }}>
        <div className="d-flex flex-column gap-3">
          <div className="d-flex flex-row align-items-center justify-content-between gap-3 flex-wrap">
            <CategorySummary category={source} label={tr("Copy from")} />
            <CopyTargetSummary drawerData={drawerData} />
          </div>

          {configured.length > 0 && (
            <div className="d-flex flex-row align-items-start gap-2 p-2 rounded-3 bg-old-lace-50 text-old-lace-700" role="status">
              <TriangleAlert size={14} className="flex-shrink-0 mt-1" />
              <span>
                {tr("{{names}} already has a grade scale. Delete it first, then copy.", {
                  names: configured.map((item) => item.grade_title || item.title).join(", "),
                })}
              </span>
            </div>
          )}

          <div className="d-flex flex-column gap-2">
            <span className="fw-medium">
              {grades.length > 0 ? tr("{{n}} grades will be copied", { n: grades.length }) : <T>Grades</T>}
            </span>
            {isLoading ? (
              [...Array(5)].map((_, index) => <RectangleSkeleton key={index} height="3.5rem" width="100%" />)
            ) : error ? (
              <NotFoundError
                title={translateServer(error?.response?.data?.errors?.title) || tr("Could not load the grades")}
                description={
                  translateServer(error?.response?.data?.errors?.description) ||
                  tr("Check your connection and try again.")
                }
              />
            ) : grades.length === 0 ? (
              <EmptyState
                mascot="empty"
                title={tr("This scale has no grades")}
                description={tr("Pick a scale that has configured grades.")}
              />
            ) : (
              grades.map((grade) => <GradePreview key={grade.letter_grade_id} grade={grade} />)
            )}
          </div>
        </div>
      </div>
      <StepFooter
        banner={
          <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mx-2 mb-2" />
        }
      >
        <Button variant="ghost" onClick={previousStep} disabled={pending} icon={ArrowLeft}>
          <T>Back to selections</T>
        </Button>
        <Button
          onClick={handleCopy}
          loading={pending}
          icon={Copy}
          disabled={isLoading || grades.length === 0 || configured.length > 0 || targets.length === 0}
        >
          <T>Copy Scale</T>
        </Button>
      </StepFooter>
    </>
  );
}
export default ReviewScale;
