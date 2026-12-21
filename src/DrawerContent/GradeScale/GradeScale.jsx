import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import EmptyState from "../../components/errors/EmptyState";
import { useGetGradeScaleCategoryId } from "../../hooks/gradeScale/useGetGradeScaleCategoryId";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
import { CategorySummary, GradePreview, GradeTile, StepFooter } from "./GradeScaleParts";

/** "View Grades": the saved scale of a category, read-only. */
function GradeScale({ drawerData, handleClose }) {
  const { data, isLoading, error } = useGetGradeScaleCategoryId(drawerData?.id);
  const grades = data?.data?.grade_scales ?? [];
  const configured = grades.filter((grade) => grade?.configuration?.is_configured);
  const missing = grades.filter((grade) => !grade?.configuration?.is_configured);

  return (
    <>
      <div className="drawer-content p-2 font-size-sm" style={{ paddingBottom: "6rem" }}>
        <div className="d-flex flex-column gap-3">
          <div className="d-flex flex-row align-items-center justify-content-between gap-2 flex-wrap">
            <CategorySummary category={drawerData} />
            {!isLoading && !error && grades.length > 0 && (
              <span className="text-muted">
                {tr("{{done}} of {{total}} grades configured", { done: configured.length, total: grades.length })}
              </span>
            )}
          </div>
          {isLoading ? (
            [...Array(6)].map((_, index) => <RectangleSkeleton key={index} height="3.5rem" width="100%" />)
          ) : error ? (
            <NotFoundError
              title={translateServer(error?.response?.data?.errors?.title) || tr("Could not load the grades")}
              description={
                translateServer(error?.response?.data?.errors?.description) ||
                tr("Check your connection and try again.")
              }
            />
          ) : configured.length === 0 ? (
            <EmptyState
              mascot="empty"
              title={tr("No grades configured yet")}
              description={tr("Use Configure Grade to set up this scale.")}
            />
          ) : (
            <div className="d-flex flex-column gap-2">
              {configured.map((grade) => (
                <GradePreview key={grade.letter_grade_id} grade={grade} />
              ))}
              {missing.length > 0 && (
                <div className="d-flex flex-row align-items-center flex-wrap gap-2 pt-1">
                  <small className="text-muted"><T>Not in this scale</T></small>
                  {missing.map((grade) => (
                    <GradeTile key={grade.letter_grade_id} letter={grade.letter_grade} muted />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <StepFooter>
        <Button variant="ghost" onClick={() => handleClose()}>
          <T>Close</T>
        </Button>
      </StepFooter>
    </>
  );
}
export default GradeScale;
