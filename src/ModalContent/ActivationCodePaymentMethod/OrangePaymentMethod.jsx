import { PhoneNumberInput } from "../../components/FormComponents/InputComponents";
import { useRef, useState } from "react";
import { phoneValidationSchema } from "../../utils/validation";
import { allFieldsValid, formatNumber } from "../../utils/functions";
import { usePurchaseActivationCode } from "../../hooks/activationCode/usePurchaseActivationCode";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function OrangePaymentMethod({
  selectedMethod,
  paymentMethod,
  purchaseCredentials,
  handleValidation,
  currency,
  totalPrice,
}) {
  const phoneNumberRef = useRef();
  const { mutate: purchaseActivationCode, isPending } =
    usePurchaseActivationCode();
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError();
  const [formData, setFormData] = useState({
    phone_number: "",
  });
  const [isValid, setIsValid] = useState({
    phone_number: "",
  });

  const handlePrevalidation = async () => {
    const phoneNumber = await phoneNumberRef.current.triggerValidation();
    return {
      phoneNumber,
    };
  };

  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    if (!allFieldsValid(isValid)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    handleValidation();
    clearFormError();
    purchaseActivationCode({
      payment_method_id: findMethodByKey(paymentMethod, selectedMethod).id,
      phone_number: formData.phone_number,
      ...purchaseCredentials,
    }, { onError: handleServerError });
  };
  return (
    <>
      <div className="d-flex flex-column gap-1">
        <span className="font-size-sm gainsboro-color">
            <T>Orange Mobile Money</T>
          </span>
        <div>
          <div className="d-flex flex-column gap-1">
            <span className="font-size-sm"><T>Orange Mobile Money Number</T></span>
            <PhoneNumberInput
              onChange={(value) =>
                handleStateChange("phone_number", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("phone_number", value, setIsValid)
              }
              validationSchema={phoneValidationSchema({
                optional: false,
                prefixes: ["6", "2"],
              })}
              value={formData.phone_number}
              ref={phoneNumberRef}
            />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div>
          <Button block onClick={() => handleSubmit()} loading={isPending}>
            <span>
                Pay {formatNumber(totalPrice)} {currency}
              </span>
          </Button>
        </div>
      </div>
    </>
  );
}
export default OrangePaymentMethod;

const findMethodByKey = (data, targetKey) => {
  for (const item of data) {
    const foundMethod = item.methods.find((method) => method.key === targetKey);
    if (foundMethod) {
      return foundMethod;
    }
  }
  return null;
};
