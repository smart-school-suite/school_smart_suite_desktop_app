import { useRef, useState } from "react";
import { usePayResit } from "../../hooks/studentResit/usePayResit";
import { useSelector } from "react-redux";
import { InputGroup } from "../../components/FormComponents/InputComponents";
import { numberSchema } from "../../utils/validation";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import { paymentMethods } from "../../data/data";
import { allFieldsValid } from "../../utils/functions";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function PayStudentResitFee({ rowData, handleClose }) {
  const { id: resitFeeId, resit_fee: amount } = rowData;
  const amountRef = useRef();
  const methodRef = useRef();
  const currencyState = useSelector((state) => state.auth.user);
  const userCurrencySymbol =
    currencyState?.schoolDetails?.school?.country?.currency || "";
  const [formData, setFormData] = useState({
    amount: "",
    payment_method: "",
    student_resit_id: resitFeeId,
  });
  const [isValid, setIsValid] = useState({
    amount: null,
  });
  const [errors, setErrors] = useState({
    payment_method: null,
  });
  const { mutate: payResitFee, isPending } = usePayResit(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Pay Student Resit Fee"));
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
    clearFormError();
    payResitFee({ ...formData, payment_method: formData.payment_method.value }, { onError: handleServerError });
  };
  return (
    <>
      <div>
        <div
          className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
          style={{ height: "6dvh", background: "#f9f9f9" }}
        >
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="font-size-sm fw-semibold">
                <T>Make Resit Fee Payment</T>
              </span>
            </div>
            <CloseButton onClick={() => handleClose()} />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mx-2 mt-2 mb-0"
        />
        <div className="px-2 pt-4">
          <div>
            <label htmlFor="amount" className="font-size-sm">
              <T>Amount</T>
            </label>
            <InputGroup
              onChange={(value) =>
                handleStateChange("amount", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("amount", value, setIsValid)
              }
              InputGroupText={userCurrencySymbol}
              validationSchema={numberSchema({
                min: amount,
                max: amount,
                required: true,
                integerOnly: false,
                messages: {
                  required: tr("Amount is required"),
                  min: tr("Minimum amount is {{amount}} {{userCurrencySymbol}}", { amount, userCurrencySymbol }),
                  max: tr("Maximum amount is {{amount}} {{userCurrencySymbol}}", { amount, userCurrencySymbol }),
                },
              })}
              placeholder={tr("Enter Amount Paid")}
              ref={amountRef}
            />
          </div>
          <div>
            <label htmlFor="paymentMethod" className="font-size-sm">
              <T>Payment Method</T>
            </label>
            <CustomDropdown
              data={paymentMethods}
              valueKey={["value"]}
              displayKey={["label"]}
              direction="down"
              onError={(value) =>
                handleStateChange("payment_method", value, setErrors)
              }
              onSelect={(value) =>
                handleStateChange("payment_method", value, setFormData)
              }
              error={errors.payment_method}
              errorMessage={tr("Payment Method Required")}
              placeholder={tr("Select Payment Method")}
              ref={methodRef}
              value={formData.payment_method}
            />
          </div>
        </div>
        <div className="mt-3 d-flex gap-2 px-2 mb-3">
          <Button block onClick={handleSubmit} loading={isPending}><T>Make Payment</T></Button>
        </div>
      </div>
    </>
  );
}
export default PayStudentResitFee;
