import { useBulkPayStudentResit } from "../../hooks/studentResit/useBulkPayResit";
import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useSelector } from "react-redux";
import { InputGroup } from "../../components/FormComponents/InputComponents";
import { numberSchema } from "../../utils/validation";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import { paymentMethods } from "../../data/data";
import { allFieldsValid } from "../../utils/functions";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function BulkPayResitFee({ handleClose, bulkData, resetAll }) {
  const amountRef = useRef();
  const methodRef = useRef();
  const currencyState = useSelector((state) => state.auth.user);
  const userCurrencySymbol =
    currencyState?.schoolDetails?.school?.country?.currency || "";
  const [formData, setFormData] = useState({
    amount: "",
    payment_method: "",
  });
  const [isValid, setIsValid] = useState({
    amount: null,
  });
  const [errors, setErrors] = useState({
    payment_method: null,
  });
  const formattedData = bulkData.map((items) => ({
    resit_id: items.id,
    payment_method: formData.payment_method,
    amount: formData.amount,
  }));
  const { mutate: bulkPayResitFee, isPending } = useBulkPayStudentResit(
    handleClose,
    resetAll
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Pay Resit Fee"));
  const handleBulkPayResitFee = () => {
    clearFormError();
    bulkPayResitFee({ paymentData: formattedData }, { onError: handleServerError });
  };

  const handlePrevalidation = async () => {
    const amount = await amountRef.current.triggerValidation();
    const paymentMethod = await methodRef.current.triggerValidation();
    return {
      amount,
      payment_method: paymentMethod,
    };
  };
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (!allFieldsValid(isValid)) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    handleBulkPayResitFee();
  };
  return (
    <>
          <span>
        <div>
          <div className="block">
            <div className="d-flex flex-row align-items-center justify-content-between mb-3">
              <span><T>Make Resit Fee Payment</T></span>
              <span
                className="m-0"
                onClick={() => {
                  handleClose();
                }}
              >
                <Icon icon="charm:cross"  />
              </span>
            </div>
          </div>
          <div>
            <label htmlFor="amount" className="font-size-sm"><T>Amount</T></label>
            <InputGroup 
               onChange={(value) => handleStateChange("amount", value, setFormData)}
               onValidationChange={(value) => handleStateChange("amount", value, setIsValid)}
              InputGroupText={userCurrencySymbol}
              validationSchema={numberSchema({
                min: 1,
                max: 50000,
                required: true,
                integerOnly: false,
                messages: {
                  required: tr("Amount is required"),
                  min: tr("Minimum amount is 1 {{userCurrencySymbol}}", { userCurrencySymbol }),
                  max: tr("Maximum amount is 50000 {{userCurrencySymbol}}", { userCurrencySymbol }),
                },
              })}
              placeholder={tr("Enter Amount Paid")}
              ref={amountRef}
            />
          </div>
          <div>
            <label htmlFor="paymentMethod" className="font-size-sm"><T>Payment Method</T></label>
            <CustomDropdown
              data={paymentMethods}
              valueKey={["value"]}
              displayKey={["label"]}
              direction="down"
              onError={(value) => handleStateChange("payment_method", value, setErrors)}
              onSelect={(value) =>
                handleStateChange("payment_method", value.value, setFormData)
              }
              error={errors.payment_method}
              errorMessage={tr("Payment Method Required")}
              placeholder={tr("Select Payment Method")}
              ref={methodRef}
            />
          </div>
          <FormErrorBanner
            ref={errorBannerRef}
            error={formError}
            onDismiss={clearFormError}
            className="mt-3 mb-0"
          />
          <div className="mt-3 d-flex gap-2">
            <Button block onClick={handleSubmit} loading={isPending}><T>Make Payment</T></Button>
          </div>
        </div>
      </span>
    </>
  );
}
export default BulkPayResitFee;
