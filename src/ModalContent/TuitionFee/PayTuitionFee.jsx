import { useRef, useState } from "react";
import { usePayTuitionFee } from "../../hooks/FeePayment/usePayTuitionFee";
import { Icon } from "@iconify/react";
import { useSelector } from "react-redux";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import { paymentMethods } from "../../data/data";
import { InputGroup } from "../../components/FormComponents/InputComponents";
import { numberSchema } from "../../utils/validation";
import { allFieldsValid, formatNumber } from "../../utils/functions";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function PayStudentTuitionFee({ handleClose, rowData }) {
  const { id: feeId, amount_left: amountLeft } = rowData;
  const amountRef = useRef();
  const methodRef = useRef();
  const currencyState = useSelector((state) => state.auth.user);
  const userCurrencySymbol =
    currencyState?.schoolDetails?.school?.country?.currency || "";
  const { mutate: payTuitionFee, isPending } = usePayTuitionFee(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Pay Student Tuition Fee"));
  const [formData, setFormData] = useState({
    tuition_id: feeId,
    payment_method: "",
    amount: "",
  });
  const [isValid, setIsValid] = useState({
    amount: "",
  });
  const [errors, setErrors] = useState({
    payment_method: "",
  });
  const handlePrevalidation = async () => {
    const amount = await amountRef.current.triggerValidation();
    const paymentMethod = await methodRef.current.triggerValidation();
    return {
      amount,
      payment_method: paymentMethod,
    };
  }
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if(!allFieldsValid(prevalidation)){
       setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"))
       return;
    }
    if(!allFieldsValid(isValid)){
       setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"))
       return;
    }
    clearFormError();
    payTuitionFee({...formData, payment_method:formData.payment_method.value}, { onError: handleServerError });
  };
  return (
    <>
      <div className="block">
        <div className="d-flex flex-row align-items-center justify-content-between mb-3">
          <span className="m-0"><T>Make Tuition Fee Payment</T></span>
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
        <label htmlFor="amount" className="font-size-sm">
          <T>Amount</T>  <span className="gainsboro-color"> Hint(amount left: {formatNumber(amountLeft)} {userCurrencySymbol})</span>
        </label>
        <InputGroup
          onChange={(value) => handleStateChange("amount", value, setFormData)}
          value={formData.amount}
          step="0.01"
          validationSchema={numberSchema({ 
            min: 1, 
            max: amountLeft,
            required:true,
            integerOnly:false,
            messages:{
                required: tr("Amount is required"),
                min: tr("Amount must be atleast 1 {{userCurrencySymbol}}", { userCurrencySymbol }), 
                max: tr("Amount must not exceed {{amountLeft}} {{userCurrencySymbol}}", { amountLeft, userCurrencySymbol }),
            }
          })}
          onValidationChange={(value) => handleStateChange("amount", value, setIsValid)}
          InputGroupText={userCurrencySymbol}
          placeholder={tr("Enter Amount Paid")}
          ref={amountRef}
        />
      </div>
      <div className="my-2">
        <label htmlFor="paymentMethod" className="font-size-sm">
          <T>Payment Method</T>
        </label>
        <CustomDropdown
          data={paymentMethods}
          valueKey={["value"]}
          displayKey={["label"]}
          direction="down"
          onError={(value) => handleStateChange("payment_method", value, setErrors)}
          onSelect={(value) => handleStateChange("payment_method", value, setFormData)}
          error={errors.payment_method}
          errorMessage={tr("Payment Method Required")}
          placeholder={tr("Select Payment Method")}
          ref={methodRef}
          value={formData.payment_method}
        />
      </div>
      <div className="mt-4">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
          <Button
            block
            onClick={() => {
              handleSubmit();
            }}
            loading={isPending}
          >
            <T>Make Payment</T>
          </Button>
        </div>
      </div>
    </>
  );
}
export default PayStudentTuitionFee;
