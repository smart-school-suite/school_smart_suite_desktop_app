import { useState, useRef } from "react";
import { useSelector } from "react-redux";
import { phoneValidationSchema } from "../../utils/validation";
import { allFieldsValid, formatNumber } from "../../utils/functions";
import { PhoneNumberInput } from "../../components/FormComponents/InputComponents";
import { usePurchaseActivationCode } from "../../hooks/activationCode/usePurchaseActivationCode";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function OrangeMobileMoneyPayment({ handleClose, rowData }) {
  const { method = {}, handleCloseDrawer } = rowData || {};
  const moduleState = useSelector(
    (state) => state?.activationCode?.purchaseCode,
  );

  const { mutate: purchaseCode, isPending } = usePurchaseActivationCode(
    handleClose,
    handleCloseDrawer,
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError();

  const phoneNumberRef = useRef(null);

  const [formData, setFormData] = useState({
    payment_method_id: method?.id || "",
    phone_number: "",
  });

  const [isValid, setIsValid] = useState({
    phone_number: "",
  });

  const safeGrandTotal = (() => {
    const rawVal = moduleState?.summary?.grandTotal;
    const parsed = parseFloat(rawVal);
    return isNaN(parsed) ? 0 : parsed;
  })();

  const handlePrevalidation = async () => {
    try {
      if (phoneNumberRef.current?.triggerValidation) {
        const phoneNumber = await phoneNumberRef.current.triggerValidation();
        return { phoneNumber };
      }
      return { phoneNumber: false };
    } catch (err) {
      return { phoneNumber: false };
    }
  };

  const handlePayment = async () => {
    const prevalidation = await handlePrevalidation();

    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Some fields seem to be invalid. Please go through the form and try again."));
      return;
    }

    if (!allFieldsValid(isValid)) {
      setClientError(tr("Invalid Fields"), tr("Please ensure all fields are valid before submitting."));
      return;
    }

    const items = Array.isArray(moduleState?.items) ? moduleState.items : [];
    const teacherTypeId = items.find((i) => i?.type === "teacher")?.id;
    const studentTypeId = items.find((i) => i?.type === "student")?.id;

    const teacherCount = teacherTypeId
      ? (moduleState?.quantities?.[teacherTypeId] ?? 0)
      : 0;
    const studentCount = studentTypeId
      ? (moduleState?.quantities?.[studentTypeId] ?? 0)
      : 0;

    clearFormError();
    purchaseCode({
      payment_method_id: method?.id,
      teacher_code_count: teacherCount,
      student_code_count: studentCount,
      phone_number: formData.phone_number,
    }, { onError: handleServerError });
  };

  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    if (typeof stateFn === "function") {
      stateFn((prev) => ({ ...prev, [field]: value }));
    }
  };
  return (
    <>
      <div
        className="dialog-header bg-iron-50 border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
        style={{ height: "6dvh" }}
      >
        <div className="d-flex flex-row align-items-center justify-content-between">
          <div>
            <span className="font-size-sm fw-semibold">
              {method?.name || tr("Payment Method")}
            </span>
          </div>
          <CloseButton onClick={() => handleClose?.()} />
        </div>
      </div>
      <FormErrorBanner
        ref={errorBannerRef}
        error={formError}
        onDismiss={clearFormError}
        className="mx-2 mt-2 mb-0"
      />

      <div className="px-2 font-size-sm d-flex flex-column gap-2 p-2">
        <div className="d-flex flex-column">
          <span className="fw-light">
            Complete Your {moduleState?.summary?.currencySymbol || ""}{" "}
            {formatNumber(safeGrandTotal)} Payment
          </span>
        </div>

        <div className="d-flex flex-column gap-1">
          <span className="fw-semibold">
            {method?.name ? `${method.name} Number` : tr("Phone Number")}
          </span>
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

        <p className="text-iron-400 fw-light">
          <T>We'll send a payment request to this number</T>
        </p>

        <Button block onClick={handlePayment} loading={isPending}>
          Pay {formatNumber(safeGrandTotal.toFixed(2))}{" "}
              {moduleState?.summary?.currencySymbol || ""}
        </Button>
      </div>
    </>
  );
}
export default OrangeMobileMoneyPayment;
