import { useUpdateSchoolBranch } from "../../hooks/schoolBranch/useUpdateSchoolBranch";
import { useState } from "react";
import { Icon } from "@iconify/react";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import { TextInput } from "../../components/FormComponents/InputComponents";
import { urlSchema } from "../../utils/validation";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateSchoolBranchWebsite({ handleClose }) {
  const [formData, setFormData] = useState({
    website: "",
  });
  const [isValid, setIsValid] = useState({
     website:"",
  })
  const handleChangeState = (field, value, stateFn) => {
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const { mutate: update, isPending } = useUpdateSchoolBranch(
    handleClose,
    "website"
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update School Branch Website"));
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
            <span className="m-0"><T>Update website</T></span>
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
          <label htmlFor="website" className="font-size-sm"><T>Website</T></label>
          <TextInput 
            type="url"
            placeholder="e.g https://www.example.com"
            onChange={(value) =>  handleChangeState('website', value, setFormData)}
            onValidationChange={(value) =>  handleChangeState('state', value, setIsValid)}
            value={formData.website}
            validationSchema={urlSchema(true)}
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
          <T>Update website</T>
        </Button>
      </div>
    </>
  );
}
export default UpdateSchoolBranchWebsite;
