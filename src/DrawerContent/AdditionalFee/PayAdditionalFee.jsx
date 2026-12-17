import { format, isValid as isValidDate, parseISO } from "date-fns";
import { useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../components/Buttons/Button";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { InputGroup } from "../../components/FormComponents/InputComponents";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import { paymentMethods } from "../../data/data";
import { usePayAdditionalFee } from "../../hooks/additionalFee/usePayAdditionalFee";
import { useFormError } from "../../hooks/form/useFormError";
import { assetUrl } from "../../utils/assets";
import { allFieldsValid, formatNumber } from "../../utils/functions";
import { numberSchema } from "../../utils/validation";

const LAST_METHOD_KEY = "sss:additional-fee:last-payment-method";
const FALLBACK_METHODS = ["cash", "bank_transfer"];

const readLastMethod = () => {
  try {
    return localStorage.getItem(LAST_METHOD_KEY);
  } catch {
    return null;
  }
};

const rememberMethod = (method) => {
  try {
    if (method) localStorage.setItem(LAST_METHOD_KEY, method);
  } catch {
    // Storage unavailable: suggestions fall back to the defaults.
  }
};

/** Up to three one-tap options: the last method used here first, then common ones. */
const buildSuggestions = (lastMethod) =>
  [lastMethod, ...FALLBACK_METHODS, ...paymentMethods.map((m) => m.value)]
    .filter((value, index, all) => value && all.indexOf(value) === index)
    .map((value) => paymentMethods.find((m) => m.value === value))
    .filter(Boolean)
    .slice(0, 3)
    .map((method) => ({ ...method, isLastUsed: method.value === lastMethod }));

const formatDueDate = (value) => {
  if (!value) return "—";
  const date = parseISO(value);
  return isValidDate(date) ? format(date, "dd MMM yyyy") : value;
};

function SummaryRow({ label, children }) {
  return (
    <div className="d-flex flex-row align-items-start justify-content-between gap-2 font-size-sm">
      <span className="text-iron-500 flex-shrink-0">{label}</span>
      <span className="text-end text-break">{children}</span>
    </div>
  );
}

function PayAdditionalFee({ handleClose, drawerData }) {
  const amountRef = useRef();
  const methodRef = useRef();
  const {
    id: additionalFeeId,
    amount,
    status,
    student_name: studentName,
    first_name: firstName,
    last_name: lastName,
    specialty_name: specialtyName,
    level_name: levelName,
    category,
    reason,
    due_date: dueDate,
    profile_picture: profilePicture,
    profile_picture_url: profilePictureUrl,
  } = drawerData;
  const amountDue = Number(amount) || 0;
  const isPaid = status === "paid";
  const currencyState = useSelector((state) => state.auth.user);
  const userCurrencySymbol =
    currencyState?.schoolDetails?.school?.country?.currency || "";
  const amountDueLabel = `${formatNumber(amountDue)} ${userCurrencySymbol}`.trim();
  const suggestions = useMemo(() => buildSuggestions(readLastMethod()), []);
  const [formData, setFormData] = useState({
    amount: amountDue ? String(amountDue) : "",
    payment_method: "",
    fee_id: additionalFeeId,
  });
  const [errors, setErrors] = useState({
    payment_method: "",
  });
  const [isValid, setIsValid] = useState({
    amount: true,
  });
  const { mutate: payAdditionalFee, isPending } = usePayAdditionalFee(
    handleClose,
    additionalFeeId,
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError("Failed To Pay Additional Fee");
  const handlePrevalidation = async () => {
    const amountValid = await amountRef.current.triggerValidation();
    const paymentMethod = await methodRef.current.triggerValidation();
    return {
      amount: amountValid,
      payment_method: paymentMethod,
    };
  };
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSuggestion = (method) => {
    clearFormError();
    setFormData((prev) => ({
      ...prev,
      amount: String(amountDue),
      payment_method: { value: method.value },
    }));
    setIsValid((prev) => ({ ...prev, amount: true }));
    setErrors((prev) => ({ ...prev, payment_method: "" }));
  };
  const isSuggestionActive = (method) =>
    Number(formData.amount) === amountDue &&
    formData.payment_method?.value === method.value;
  const handleSubmit = async () => {
    if (isPaid) {
      setClientError("Fee Already Paid", "This additional fee has already been paid in full.");
      return;
    }
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation) || !allFieldsValid(isValid)) {
      setClientError("Invalid Fields", "Please Ensure All Fields Are Valid Before Submitting");
      return;
    }
    const enteredAmount = Number(formData.amount);
    if (!Number.isFinite(enteredAmount) || enteredAmount > amountDue) {
      setClientError(
        "Amount Too High",
        `The amount paid cannot be more than the amount due (${amountDueLabel}).`,
      );
      return;
    }
    if (enteredAmount !== amountDue) {
      setClientError(
        "Incomplete Payment",
        `Additional fees are paid in full. Enter exactly ${amountDueLabel}.`,
      );
      return;
    }
    clearFormError();
    rememberMethod(formData.payment_method.value);
    payAdditionalFee({
      ...formData,
      amount: enteredAmount,
      payment_method: formData.payment_method.value,
    }, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content ps-2 pt-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="form-layout">
          <div className="form-layout__section">
            <span className="form-layout__heading">Paying for</span>
            <div className="border rounded-3 d-flex flex-column">
              <div className="d-flex flex-row align-items-center gap-2 p-2 border-bottom">
                <ProfileAvatar
                  src={[assetUrl(profilePicture), profilePictureUrl]}
                  initials={getInitials(firstName, lastName, studentName)}
                  size="2.25rem"
                  alt={studentName || ""}
                />
                <div className="d-flex flex-column overflow-hidden flex-grow-1">
                  <span className="font-size-sm fw-semibold text-truncate">
                    {studentName || "—"}
                  </span>
                  <span className="font-size-xs text-iron-500 text-truncate">
                    {[specialtyName, levelName].filter(Boolean).join(" · ") || "—"}
                  </span>
                </div>
                {status && <Badge status={status} />}
              </div>
              <div className="d-flex flex-column gap-2 p-2">
                <SummaryRow label="Category">{category || "—"}</SummaryRow>
                {reason && <SummaryRow label="Reason">{reason}</SummaryRow>}
                <SummaryRow label="Due date">{formatDueDate(dueDate)}</SummaryRow>
              </div>
              <div className="d-flex flex-row align-items-center justify-content-between p-2 border-top">
                <span className="font-size-sm">Amount due</span>
                <span className="fw-semibold">{amountDueLabel}</span>
              </div>
            </div>
          </div>
          <div className="form-layout__section">
            <span className="form-layout__heading">Payment</span>
            {!isPaid && amountDue > 0 && (
              <div className="d-flex flex-column gap-1">
                <span className="font-size-sm text-iron-500">Quick pay</span>
                <div className="d-flex flex-row flex-wrap gap-2">
                  {suggestions.map((method) => {
                    const active = isSuggestionActive(method);
                    return (
                      <button
                        key={method.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSuggestion(method)}
                        className={`rounded-pill d-inline-flex align-items-center gap-1 border-0 fw-normal px-2 py-1 font-size-sm pointer-cursor ${
                          active
                            ? "primary-background-100 color-primary"
                            : "bg-iron-100 text-iron-500"
                        }`}
                      >
                        <span>
                          {amountDueLabel} · {method.label}
                        </span>
                        {method.isLastUsed && (
                          <span className="font-size-xs opacity-75">(last used)</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div>
              <label htmlFor="amount" className="font-size-sm">
                Amount{" "}
                <span className="text-iron-400">
                  (exactly {amountDueLabel})
                </span>
              </label>
              <InputGroup
                onChange={(value) =>
                  handleStateChange("amount", value, setFormData)
                }
                onValidationChange={(value) =>
                  handleStateChange("amount", value, setIsValid)
                }
                value={formData.amount}
                step="0.01"
                validationSchema={numberSchema({
                  min: amountDue,
                  max: amountDue,
                  required: true,
                  integerOnly: false,
                  messages: {
                    required: "Amount is required",
                    min: `Additional fees are paid in full: enter ${amountDueLabel}`,
                    max: `Amount cannot be more than ${amountDueLabel}`,
                  },
                })}
                placeholder={"Enter Amount Paid"}
                InputGroupText={userCurrencySymbol}
                ref={amountRef}
              />
            </div>
            <div>
              <label htmlFor="paymentMethod" className="font-size-sm">
                Payment Method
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
                errorMessage="Payment Method Required"
                placeholder="Select Payment Method"
                ref={methodRef}
                value={formData.payment_method}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => handleClose()}>
              Cancel
            </Button>
            <Button
              onClick={() => handleSubmit()}
              loading={isPending}
              disabled={isPaid}
            >
              {isPaid ? "Already Paid" : `Pay ${amountDueLabel}`}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default PayAdditionalFee;
