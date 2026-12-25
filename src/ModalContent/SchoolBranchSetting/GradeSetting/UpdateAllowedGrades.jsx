import { useUpdateGradeSettings } from "../../../hooks/schoolBranchSetting/useUpdateGradeSetting";
import { MultiSelectDropdown } from "../../../components/Dropdowns/Dropdowns";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetSchoolBranchSettingDetails } from "../../../hooks/schoolBranchSetting/useGetSchoolBranchSettingDetail";
import { useGetLetterGrades } from "../../../hooks/letterGrade/useGetLetterGrades";
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { NotFoundError } from "../../../components/errors/Error";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
function UpdateAllowedGrades({ handleClose, rowData }) {
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Allowed Grades"));
  const { id: schoolBranchSettingId } = rowData;
  const [formData, setFormData] = useState({
    school_branch_setting_id: rowData.id,
    value: "",
  });
  const [errors, setErrors] = useState({
    value: "",
  });
  const {
    data: settingDetails,
    isLoading: isSettingDetailsLoading,
    error: settingDetailsError,
  } = useGetSchoolBranchSettingDetails(schoolBranchSettingId);
  const {
    data: letterGrades,
    isLoading: isLetterGradesLoading,
    error: letterGradesError,
  } = useGetLetterGrades();
  const { mutate: updateGradeSetting, isPending } = useUpdateGradeSettings(
    handleClose,
    schoolBranchSettingId
  );
  useEffect(() => {
    if(settingDetails?.data){
         setFormData((prev) => ({...prev, 
             value:settingDetails.data.value.map((items) => ({
                 id:items.id,
                 letter_grade:items.letter_grade
             }))
         }))
    }
  }, [setFormData, isSettingDetailsLoading])
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdate = async () => {
     if(formData.value.length <= 0) {
         setClientError(tr("No Grades Selected"), tr("You Must Select Alteast 1 Letter Grade"))
     return 
     }
     const payload = {
         value:JSON.stringify(formData.value.map((items) => ({letter_grade_id:items.id}))),
         school_branch_setting_id:formData.school_branch_setting_id
     }
     clearFormError();
     updateGradeSetting(payload, { onError: handleServerError });
  }
  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between mb-3 w-100">
        <span><T>Update Allowed Letter Grades</T></span>
        <span
          className="m-0"
          onClick={() => {
            handleClose();
          }}
        >
          <Icon icon="charm:cross" width="22" height="22" />
        </span>
      </div>
      {isSettingDetailsLoading || isLetterGradesLoading ? (
        <div className="d-flex flex-column w-100 gap-3">
          {[...Array(1)].map((_, index) => (
            <div className="d-flex flex-column gap-2 w-100" key={index}>
              <RectangleSkeleton width="25%" height="1dvh" />
              <RectangleSkeleton width="100%" height="5dvh" />
            </div>
          ))}
        </div>
      ) : settingDetailsError || letterGradesError ? (
        <NotFoundError
          title={
            translateServer(letterGradesError?.response?.data?.errors?.title) ||
            translateServer(settingDetailsError?.response?.data?.errors?.title)
          }
          description={
            translateServer(letterGradesError?.response?.data?.errors?.description) ||
            translateServer(settingDetailsError?.response?.data?.errors?.description)
          }
        ></NotFoundError>
      ) : (
        <>
          <div>
            <label htmlFor="teacher" className="font-size-sm">
              <T>Letter Grades</T>
            </label>
            <MultiSelectDropdown
              data={
                letterGrades?.data.map((items) => ({
                  name: `Grade ${items.letter_grade}`,
                  id: items.id,
                })) || []
              }
              displayKey={["name"]}
              valueKey={["id"]}
              direction="up"
              isLoading={isLetterGradesLoading}
              placeholder={tr("Select Letter Grades")}
              errorMessage={tr("Teacher Reciepient Required")}
              onSelect={(value) =>
                handleStateChange("value", value, setFormData)
              }
              onError={(error) => handleStateChange("value", error, setErrors)}
              error={errors.value}
              optional={true}
              value={formData.value}
            />
          </div>
          <FormErrorBanner
            ref={errorBannerRef}
            error={formError}
            onDismiss={clearFormError}
            className="mb-2"
          />
          <Button
            block
            className="mt-2"
            onClick={() => {
                handleUpdate();
            }}
            loading={isPending}
          >
            <T>Update Letter Grades</T>
          </Button>
        </>
      )}
    </>
  );
}
export default UpdateAllowedGrades;
