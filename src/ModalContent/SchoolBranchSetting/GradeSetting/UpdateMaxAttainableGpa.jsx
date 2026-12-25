import { useState } from "react";
import { Icon } from "@iconify/react";
import { useUpdateGradeSettings } from "../../../hooks/schoolBranchSetting/useUpdateGradeSetting";
import { numberSchema } from "../../../utils/validation";
import { TextInput } from "../../../components/FormComponents/InputComponents";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../../utils/functions";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
function UpdateMaxAttainableGpa({ handleClose, rowData }){
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Max Attainable Gpa"));
      const { mutate: updateSetting, isPending } = useUpdateGradeSettings(
    handleClose,
    rowData.id
  );
  const [formData, setFormData] = useState({
    school_branch_setting_id: rowData.id,
    value: "",
  });
  const [isValid, setIsValid] = useState({
    value: null,
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleUpdate = () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
      return;
    }
    clearFormError();
    updateSetting(formData, { onError: handleServerError });
  };
     return (
        <>
              <div className="d-flex flex-row align-items-center justify-content-between mb-3 w-100">
        <span className="m-0"><T>Update Max Attainable Gpa</T></span>
        <span
          className="m-0"
          onClick={() => {
            handleClose();
          }}
        >
          <Icon icon="charm:cross" width="22" height="22" />
        </span>
      </div>
      <div className="w-100">
        <label htmlFor="maxAttainableGpa" className="font-size-sm">
          <T>Max Attainable GPA</T>
        </label>
        <TextInput
          placeholder={rowData.value}
          onChange={(value) => handleStateChange("value", value, setFormData)}
          onValidationChange={(value) =>
            handleStateChange("value", value, setIsValid)
          }
          validationSchema={numberSchema({
            min: 0,
            max: 500000,
            required: false,
            integerOnly: false,
            messages: {
              max: tr("Max Attainable GPA Must Not Exceed 10.00"),
              min: tr("Max Attainable GPA Must Be Atleast 0.01"),
            },
          })}
          value={formData.value}
          step={"0.01"}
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
        <T>Update Max Attainable GPA</T>
      </Button>
        </>
     )
}
export default UpdateMaxAttainableGpa;