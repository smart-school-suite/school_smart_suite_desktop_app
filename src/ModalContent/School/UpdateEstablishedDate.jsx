import { Icon } from "@iconify/react";
import { useUpdateSchool } from "../../hooks/school/useUpdateSchool";
import { useState } from "react";
import { DateInput } from "../../components/FormComponents/InputComponents";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import { dateValidationSchema } from "../../utils/validation";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateEstablishedDate({ handleClose }) {
  const [formData, setFormData] = useState({
    established_year: "",
  });
  const [isValid, setIsValid] = useState({
     established_year: "",
  })
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const { mutate: updateEstablishedDate, isPending } = useUpdateSchool(
    handleClose,
    tr("Established Date")
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Established Date"));
  const handleUpdateDate = () => {
        if (optionalValidateObject(isValid) == false) {
          setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
          return;
        }
        if (hasNonEmptyValue(formData) == false) {
          setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
          return;
        }
    clearFormError();
    updateEstablishedDate({ updateData: formData }, { onError: handleServerError });
  };
  return (
    <>
      <div>
        <div className="block">
          <div className="d-flex flex-row align-items-center justify-content-between mb-3">
            <h5 className="m-0"><T>Update Established Date</T></h5>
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
          <label htmlFor="establishedDate" className="date"><T>Established Date</T></label>
          <DateInput 
            onChange={(value) => handleStateChange('established_year', value, setFormData)}
            onValidationChange={(value) => handleStateChange('established_year', value, setIsValid)}
            value={formData.date}
            validationSchema={dateValidationSchema({
                required:false,
                futureOrToday:false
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
            handleUpdateDate();
          }}
          loading={isPending}
        >
          <T>Update Established Date</T>
        </Button>
      </div>
    </>
  );
}
export default UpdateEstablishedDate;
