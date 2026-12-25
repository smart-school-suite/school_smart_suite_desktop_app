import { Icon } from "@iconify/react";
import { useState } from "react";
import { useUpdateSchool } from "../../hooks/school/useUpdateSchool";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import { TextInput } from "../../components/FormComponents/InputComponents";
import { nameSchema } from "../../utils/validation";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateSchoolName({ handleClose }) {
  const [formData, setFormData] = useState({
    name: "",
  });
  const [isValid, setIsValid] = useState({
    name: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const { mutate: updateSchoolName, isPending } = useUpdateSchool(
    handleClose,
    "school name"
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update School Name"));
  const handleUpdateSchool = () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
      return;
    }
    clearFormError();
    updateSchoolName({ updateData: formData }, { onError: handleServerError });
  };
  return (
    <>
      <div>
        <div className="block">
          <div className="d-flex flex-row align-items-center justify-content-between mb-3">
            <span className="m-0"><T>Update School Name</T></span>
            <span
              className="m-0"
              onClick={() => {
                handleClose();
              }}
            >
              <Icon icon="charm:cross" width="22" height="22" />
            </span>
          </div>
        </div>
        <div className="my-1">
          <label htmlFor="schoolName" className="font-size-sm"><T>School Name</T></label>
          <TextInput
            onChange={(value) => handleStateChange("name", value, setFormData)}
            onValidationChange={(value) =>
              handleStateChange("name", value, setIsValid)
            }
            validationSchema={nameSchema({
              min: 3,
              max: 150,
              required: false,
              message: {
                min: tr("School Name Must Be Atleast 3 Characters Long"),
                max: tr("School Name Must Not Exceed 150 Characters"),
              },
            })}
            value={formData.name}
            type="text"
            placeholder={tr("Enter School Branch Name")}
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
            handleUpdateSchool();
          }}
          loading={isPending}
        >
          <T>Update School Name</T>
        </Button>
      </div>
    </>
  );
}
export default UpdateSchoolName;
