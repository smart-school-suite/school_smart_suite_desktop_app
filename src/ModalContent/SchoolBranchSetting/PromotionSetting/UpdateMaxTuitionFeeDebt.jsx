import { useSelector } from "react-redux";
import { useState } from "react";
import { Icon } from "@iconify/react";
import { useUpdatePromotionSetting } from "../../../hooks/schoolBranchSetting/useUpdatePromotionSetting";
import { numberSchema } from "../../../utils/validation";
import { InputGroup } from "../../../components/FormComponents/InputComponents";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../../utils/functions";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
function UpdateMaxTuitionFeeDebt({ handleClose, rowData }){
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Max Tuition Fee Debt"));
  const { mutate: updateSetting, isPending } = useUpdatePromotionSetting(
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
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency ?? ""
  );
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
        <span className="m-0"><T>Update Max Promotion Tuition Fee Debt</T></span>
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
        <label htmlFor="tuitionFeeDebt" className="font-size-sm">
          <T>Tuition Fee Debt</T>
        </label>
        <InputGroup
          placeholder={rowData.value}
          onChange={(value) => handleStateChange("value", value, setFormData)}
          onValidationChange={(value) =>
            handleStateChange("value", value, setIsValid)
          }
          step="0.01"
          validationSchema={numberSchema({
            min: 1,
            max: 500000,
            required: false,
            messages: {
              max: tr("Tuition Fees Debt Must Not Exceed 1000 {{currency}}", { currency }),
              min: tr("Tuition Fees Debt must be  Atleast 1 {{currency}}", { currency }),
            },
          })}
          InputGroupText={currency}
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
        <T>Update Tuition Fee Debt</T>
      </Button>
        </>
     )
}

export default UpdateMaxTuitionFeeDebt;