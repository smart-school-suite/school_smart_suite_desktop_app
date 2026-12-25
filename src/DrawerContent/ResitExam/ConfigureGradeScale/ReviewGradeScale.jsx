import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
import { useSelector, useDispatch } from "react-redux";
import { useGetGradeScaleCategoryId } from "../../../hooks/gradeScale/useGetGradeScaleCategoryId";
import { RESIT_LABEL, RESULT, RESULT_LABEL } from "@/constants";
import { Dot, Scale } from "lucide-react";
import { Fragment } from "react";
import { NotFoundError } from "../../../components/errors/Error";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { resetGradeScaleState } from "../../../Slices/exam/examSlice";
import { useAddResitExamGradeScale } from "../../../hooks/resitExam/useAddResitExamGradeScale";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
function ReviewGradeScale({
  handleClose,
  previousStep,
  fullStep,
  currentStep,
  drawerData,
}) {
  const dispatch = useDispatch();
  const moduleState = useSelector((state) => state.resitExam.gradeScale);
  const { mutate: addGradeScale, isPending } =
    useAddResitExamGradeScale(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();
  const {
    data: gradeScales,
    isLoading,
    error,
  } = useGetGradeScaleCategoryId(moduleState?.selectedGradeScale?.id);
  const handleConfigureScale = () => {
    clearFormError();
    addGradeScale({
      resitExamId: drawerData.id,
      gradeScaleCategoryId: moduleState?.selectedGradeScale?.id,
    }, { onError: handleServerError });
  };
  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
        <span className="fw-medium"><T>Configure Resit Exam Grade Scale</T></span>
        <CloseButton
          aria-label={tr("Close drawer")}
          onClick={() => {
            dispatch(resetGradeScaleState());
            handleClose();
          }}
        />
      </div>
      <div className="drawer-content px-2 font-size-sm pt-2">
        <div className="d-flex flex-column gap-4">
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div className="d-flex flex-row align-items-center gap-2">
              <div
                className="d-flex flex-row align-items-center justify-content-center font-size-md fw-semibold gap-2 rounded-3 primary-background-100 color-primary"
                style={{ height: "2.5rem", width: "2.5rem" }}
              >
                <Scale size={16} />
              </div>
              <div className="d-flex flex-column">
                <small className="text-muted"><T>Exam</T></small>
                <div className="d-flex flex-row align-items-center gap-1 font-size-sm text-capitalize fw-semibold">
                  <span>{drawerData?.exam_name}</span>
                  {drawerData?.exam_type && <Dot size={16} />}
                  <span>{drawerData?.exam_type}</span>
                  <Dot size={16} />
                  <span>{drawerData?.max_score}</span>
                </div>
              </div>
            </div>

            <span className="text-end fw-medium text-capitalize">
              {tr("step {{currentStep}} of {{fullStep}} completed", { currentStep, fullStep })}
            </span>
          </div>

          <div className="d-flex flex-column gap-1">
            <span className="fw-medium"><T>Scales</T></span>
            <div
              className="d-flex flex-column gap-2"
              style={{ paddingBottom: "10rem" }}
            >
              {isLoading ? (
                <div className="d-flex flex-column gap-2 px-2">
                  {[...Array(8)].map((_, index) => (
                    <Fragment key={index}>
                      <RectangleSkeleton height="20dvh" width="100%" />
                    </Fragment>
                  ))}
                </div>
              ) : error ? (
                <>
                  <NotFoundError
                    title={translateServer(error?.response?.data?.errors?.title)}
                    description={translateServer(error?.response?.data?.errors?.description)}
                  ></NotFoundError>
                </>
              ) : (
                gradeScales?.data?.grade_scales?.map((grade, index) => {
                  return (
                    <Fragment key={grade.letter_grade_id}>
                      {grade?.configuration?.is_configured ? (
                        <GradeListCard grade={grade} />
                      ) : (
                        <NotConfiguredCard grade={grade} />
                      )}
                    </Fragment>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" disabled={isPending} onClick={() => previousStep()}>
              <T>Back to selections</T>
            </Button>
            <Button onClick={() => handleConfigureScale()} loading={isPending}><T>Add Grade Scale</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default ReviewGradeScale;

function GradeListCard({ grade }) {
  return (
    <>
      <div className="card p-3 rounded-4 d-flex flex-column gap-3 border shadow-sm">
        <div className="d-flex flex-row justify-content-between">
          <div className="d-flex flex-row align-items-center gap-2">
            <div
              className="d-flex flex-row align-items-center justify-content-center font-size-md fw-semibold gap-2 rounded-3 primary-background-100 color-primary"
              style={{ height: "2.5rem", width: "2.5rem" }}
            >
              {grade?.letter_grade}
            </div>
            <div className="d-flex flex-column">
              <small className="text-muted"><T>Grade Tier</T></small>
              <span className="fw-semibold font-size-md">
                Grade {grade?.letter_grade}
              </span>
            </div>
          </div>
          <span
            className="rounded-pill d-inline-flex align-items-center gap-1 border-0 fw-normal px-2"
            style={{
              backgroundColor: "#e3f5e3",
              color: "#5cb85c",
              fontSize: "0.75rem",
              height: "1.5rem",
            }}
          >
            <T>Configured</T>
          </span>
        </div>
        <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.2} />
        <div className="d-flex flex-row font-size-sm  gap-4">
          <div className="d-flex flex-column gap-2 align-items-center">
            <span className="fw-normal gainsboro-color text-uppercase">
              <T>Score Range</T>
            </span>
            <span className="fw-semibold">
              {grade?.configuration?.minimum_score} -{" "}
              {grade?.configuration?.maximum_score}
            </span>
          </div>
          <div className="d-flex flex-column gap-2 align-items-center">
            <span className="fw-normal gainsboro-color text-uppercase">
              <T>Grade Points</T>
            </span>
            <span className="fw-semibold">
              {grade?.configuration?.grade_points}
            </span>
          </div>
          <div className="d-flex flex-column gap-2 align-items-center">
            <span className="fw-normal gainsboro-color text-uppercase">
              <T>Result</T>
            </span>
            <span className="fw-semibold text-capitalize">
              {grade?.configuration?.result}
            </span>
          </div>
          <div className="d-flex flex-column gap-2 align-items-center">
            <span className="fw-normal gainsboro-color text-uppercase">
              <T>Resit Result</T>
            </span>
            <span className="fw-semibold text-capitalize">
              {RESIT_LABEL[grade?.configuration?.resit_result]}
            </span>
          </div>
        </div>
        <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.2} />
        <div className="d-flex flex-row justify-content-between">
          <div className="d-flex flex-row align-items-center gap-2">
            <span><T>Count As</T></span>
            {grade?.configuration?.result == RESULT.FAILED ? (
              <span className=" red-color fw-semibold">
                {RESULT_LABEL[RESULT.FAILED]}
              </span>
            ) : (
              <span className="green-color fw-semibold">
                {RESULT_LABEL[RESULT.PASSED]}
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function NotConfiguredCard({ grade }) {
  return (
    <>
      <div className="card p-3 rounded-4 d-flex flex-column gap-3 border shadow-sm">
        <div className="d-flex flex-row justify-content-between">
          <div className="d-flex flex-row align-items-center gap-2">
            <div
              className="d-flex flex-row align-items-center justify-content-center font-size-md fw-semibold gap-2 rounded-3"
              style={{
                height: "2.5rem",
                width: "2.5rem",
                border: "1px dashed #cccccc",
                background: "#f5f5f5",
                color: "#727272",
              }}
            >
              {grade?.letter_grade}
            </div>
            <div className="d-flex flex-column">
              <small className="text-muted"><T>Grade Tier</T></small>
              <span className="fw-semibold font-size-md">
                Grade {grade?.letter_grade}
              </span>
            </div>
          </div>
          <span
            className="rounded-pill d-inline-flex align-items-center gap-1 border-0 fw-normal px-2"
            style={{
              backgroundColor: "#f5f5f5",
              color: "#727272",
              fontSize: "0.75rem",
              height: "1.5rem",
            }}
          >
            <T>Not Setup</T>
          </span>
        </div>
        <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.2} />
        <p className="w-50 text-muted">
          <T>Set a score range and grade points so that students in this tier are
          grades correctly</T>
        </p>
      </div>
    </>
  );
}
