import { useBulkAddExamGradingConfigs } from "../../hooks/exam/useBulkAddExamGrading";
import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import { useGetSchoolGradeCategories } from "../../hooks/schoolGradeCategory/useGetSchoolGradeCategory";
import { allFieldsValid } from "../../utils/functions";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function BulkAddExamGrading({ handleClose, resetAll, bulkData }) {
  const gradeConfigRef = useRef();
  const [errors, setErrors] = useState({
    grade_config: "",
  });
  const {
    data: schoolGradesConfig,
    isLoading,
    error,
  } = useGetSchoolGradeCategories();
  const [gradeConfig, setGradeConfig] = useState(null);
  const { mutate: addExamGrading, isPending } = useBulkAddExamGradingConfigs(
    handleClose,
    resetAll
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Add Exam Grading"));
  const handlePrevalidation = async () => {
    const gradeConfig = await gradeConfigRef.current.triggerValidation();
    return {
      gradeConfig,
    };
  };
  const handleSaveChanges = async () => {
    // Awaited: an unresolved promise passed allFieldsValid, so saving without
    // a grade scale crashed on gradeConfig.id.
    const prevalidationError = await handlePrevalidation();
    if (!allFieldsValid(prevalidationError) || !gradeConfig?.id) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    const formattedData = bulkData.map((items) => ({
      exam_id: items.id,
      grades_config_Id: gradeConfig.id,
    }));
    clearFormError();
    addExamGrading({ exam_grading: formattedData }, { onError: handleServerError });
  };
  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between mb-3">
        <span className="m-0"><T>Add Exam Grading</T></span>
        <span className="m-0" onClick={handleClose}>
          <Icon icon="charm:cross" width="22" height="22" />
        </span>
      </div>
      {isLoading ? (
        <div className="d-flex flex-column w-100 gap-3">
          {[...Array(1)].map((_, index) => (
            <div className="d-flex flex-column gap-2 w-100" key={index}>
              <RectangleSkeleton width="25%" height="1dvh" />
              <RectangleSkeleton width="100%" height="5dvh" />
            </div>
          ))}
        </div>
      ) : error ? (
        <NotFoundError
          title={translateServer(error?.response?.data?.errors?.title)}
          description={translateServer(error?.response?.data?.errors?.description)}
        ></NotFoundError>
      ) : (
        <>
          <div className="modalContainer">
            <div className="w-100 my-2">
              <CustomDropdown
                data={
                  schoolGradesConfig?.data
                    ? schoolGradesConfig?.data.filter(
                        (items) => items.max_score !== null
                      )
                    : []
                }
                isLoading={isLoading}
                placeholder={tr("Select Grade Config")}
                displayKey={["grade_title", "max_score"]}
                valueKey={["id"]}
                errorMessage={tr("Grade Config Required")}
                onSelect={(value) => setGradeConfig(value)}
                ref={gradeConfigRef}
                onError={(value) =>
                  setErrors((prev) => ({ ...prev, grade_config: value }))
                }
                error={errors.grade_config}
                value={gradeConfig}
              />
            </div>
          </div>
          <FormErrorBanner
            ref={errorBannerRef}
            error={formError}
            onDismiss={clearFormError}
            className="mb-2"
          />
          <Button block onClick={handleSaveChanges} loading={isPending}><T>Save Changes</T></Button>
        </>
      )}
    </>
  );
}
export default BulkAddExamGrading;
