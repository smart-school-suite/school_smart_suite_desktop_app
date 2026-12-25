import { useUpdateSchoolBranch } from "../../hooks/schoolBranch/useUpdateSchoolBranch";
import { useState } from "react";
import { Icon } from "@iconify/react";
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
function UpdateSchoolBranchAbbreviation({ handleClose }) {
  const [formData, setFormData] = useState({
    abbreviation: "",
  });
  const [isValid, setIsvalid] = useState({
    abbreviation: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const { mutate: update, isPending } = useUpdateSchoolBranch(
    handleClose,
    "Abbreviation"
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update School Branch Abbreviation"));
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
    update({ updateData: formData }, { onError: handleServerError });
  };
  return (
    <>
      <div>
        <div className="block">
          <div className="d-flex flex-row align-items-center justify-content-between mb-3">
            <span className="m-0"><T>Update Abbreviation</T></span>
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
          <label htmlFor="abbreviation" className="font-size-sm">
            <T>Abbreviation</T>
          </label>
          <TextInput
            onChange={(value) =>
              handleStateChange("abbreviation", value, setFormData)
            }
            onValidationChange={(value) =>
              handleStateChange("abbreviation", value, setIsvalid)
            }
            value={formData.abbreviation}
            placeholder={tr("Enter Abbreviation")}
            validationSchema={nameSchema({
              min: 2,
              max: 10,
              required: false,
              messages: {
                min: tr("Abbreviation Must Be Atleast 2 Characters Long"),
                max: tr("Abbreviation Must Not Exceed 10 Characters"),
              },
            })}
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
          <T>Update Abbreviation</T>
        </Button>
      </div>
    </>
  );
}
export default UpdateSchoolBranchAbbreviation;
