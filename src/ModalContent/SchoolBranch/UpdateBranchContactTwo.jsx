import { useUpdateSchoolBranch } from "../../hooks/schoolBranch/useUpdateSchoolBranch";
import { useState } from "react";
import { Icon } from "@iconify/react";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import { PhoneNumberInput } from "../../components/FormComponents/InputComponents";
import { phoneValidationSchema } from "../../utils/validation";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateSchoolBranchContactTwo({ handleClose }) {
  const [formData, setFormData] = useState({
    phone_two: "",
  });
  const [isValid, setIsValid] = useState({
    phone_two: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const { mutate: update, isPending } = useUpdateSchoolBranch(
    handleClose,
    tr("Contact Two")
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update School Branch Contact Two"));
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
    update({ updateData: formData }, { onError: handleServerError });
  };
  return (
    <>
      <div>
        <div className="block">
          <div className="d-flex flex-row align-items-center justify-content-between mb-3">
            <span className="m-0"><T>Update Contact</T></span>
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
          <label htmlFor="contactTwo" className="font-size-sm">
            <T>Contact Two</T>
          </label>
          <PhoneNumberInput
            onChange={(value) =>
              handleStateChange("phone_two", value, setFormData)
            }
            onValidationChange={(value) =>
              handleStateChange("phone_two", value, setIsValid)
            }
            validationSchema={phoneValidationSchema({
              optional: true,
              prefixes: ["6", "2"],
            })}
            value={formData.phone_two}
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
          <T>Update Contact</T>
        </Button>
      </div>
    </>
  );
}
export default UpdateSchoolBranchContactTwo;
