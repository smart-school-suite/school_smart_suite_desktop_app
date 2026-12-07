import { useUpdateSchoolBranch } from "../../hooks/schoolBranch/useUpdateSchoolBranch";
import { useState } from "react";
import { Icon } from "@iconify/react";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import { TextInput } from "../../components/FormComponents/InputComponents";
import { nameSchema } from "../../ComponentConfig/YupValidationSchema";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
function UpdateBranchPostalCode({ handleClose }){
   const [formData, setFormData] = useState({
    postal_code: "",
  });
  const [isValid, setIsInvalid] = useState({
    postal_code:""
  })
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const { mutate: update, isPending } = useUpdateSchoolBranch(
    handleClose,
    "Postal Code"
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError("Failed To Update Branch Postal Code");
  const handleUpdate = () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError("Invalid Fields", "Please Ensure All Fields Are Valid Before Submitting");
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError("Nothing To Update", "Please Ensure Atleast One Field Is Updated Before Submitting");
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
            <span className="m-0">Update name</span>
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
          <label htmlFor="postCode" className="font-size-sm">Postal code</label>
          <TextInput 
            onChange={(value) => handleStateChange('postal_code', value, setFormData)}
            onValidationChange={(value) => handleStateChange('postal_code', value, setIsInvalid)}
            validationSchema={nameSchema({
                min:3,
                max:15,
                required:false,
                message:{
                    min:"Postal Code Must Be Atleast 3 Characters Long",
                    max:"Postal Code Must Not Exceed 15 Characters"
                }
            })}
            value={formData.postal_code}
            type="text"
            placeholder="Enter Postal Code"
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
          Update Code
        </Button>
      </div>
     </>
   )
}
export default UpdateBranchPostalCode;