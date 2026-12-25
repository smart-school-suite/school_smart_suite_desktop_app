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
function UpdateSchoolBranchState({ handleClose }) {
  const [formData, setFormData] = useState({
    state: "",
  });
  const [isValid, setIsValid] = useState({
     state:""
  })
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const { mutate: update, isPending } = useUpdateSchoolBranch(
    handleClose,
    "state"
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update School Branch State"));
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
            <span className="m-0"><T>Update state</T></span>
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
          <label htmlFor="state" className="font-size-sm"><T>State/Region</T></label>
          <TextInput 
            onChange={(value) => handleStateChange('state', value, setFormData)}
            onValidationChange={(value) => handleStateChange('state', value, setIsValid)}
            validationSchema={nameSchema({
                min:2,
                max:100,
                required:false,
                message:{
                    min:tr("State Name Must Be Atleast 3 Characters Long"),
                    max:tr("State Name Must Not Exceed 150 Characters")
                }
            })}
            value={formData.state}
            type="text"
            placeholder={tr("Enter State Name")}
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
          <T>Update state</T>
        </Button>
      </div>
    </>
  );
}
export default UpdateSchoolBranchState;
