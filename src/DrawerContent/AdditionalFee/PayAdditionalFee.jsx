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

/*
 * Spacing: three steps only, so related things sit together and groups
 * read as groups.
 *   gap-3  between sections (Paying for / Payment)
 *   gap-2  between the items of a section (heading, card, fields)
 *   gap-1  inside a field (label, control, suggestions)
 */

const LAST_METHOD_KEY = "sss:additional-fee:last-payment-method";

const readLastMethod = () => {
  try {
    const value = localStorage.getItem(LAST_METHOD_KEY);
    return paymentMethods.some((m) => m.value === value) ? value : null;
  } catch {
    return null;
  }
};

const rememberMethod = (method) => {
  try {
    if (method) localStorage.setItem(LAST_METHOD_KEY, method);
  } catch {
    // Storage unavailable: the method is simply not preselected next time.
  }
};

const toCents = (value) => Math.round(Number(value) * 100);

/** Round to two significant figures: 3,750 → 3,800, 1,875 → 1,900. */
const roundNicely = (value) => {
  if (value <= 0) return 0;
  const step = Math.max(1, 10 ** (Math.floor(Math.log10(value)) - 1));
  return Math.round(value / step) * step;
};

/** The full balance, then about a half and a quarter of it, as round amounts. */
const buildAmountSuggestions = (balance) => {
  if (balance <= 0) return [];
  const parts = [balance / 2, balance / 4].map(roundNicely);
  return [
    { value: balance, isFull: true },
    ...parts
      .filter((value) => value > 0 && value < balance)
      .filter((value, index, all) => all.indexOf(value) === index)
      .map((value) => ({ value, isFull: false })),
  ];
};

const formatDueDate = (value) => {
  if (!value) return "—";
  const date = parseISO(value);
  return isValidDate(date) ? format(date, "dd MMM yyyy") : value;
};

function SummaryRow({ label, children, strong = false }) {
  return (
    <div className="d-flex flex-row align-items-start justify-content-between gap-2 font-size-sm">
      <span className="text-iron-500 flex-shrink-0">{label}</span>
      <span className={`text-end text-break ${strong ? "fw-semibold" : ""}`}>{children}</span>
    </div>
  );
}

function PayAdditionalFee({ handleClose, drawerData }) {
  const amountRef = useRef();
  const methodRef = useRef();
  const {
    id: additionalFeeId,
    amount,
    amount_paid: amountPaidRaw,
    balance: balanceRaw,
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
  const feeAmount = Number(amount) || 0;
  const amountPaid = Number(amountPaidRaw) || 0;
  const balance =
    balanceRaw !== undefined && balanceRaw !== null
      ? Number(balanceRaw) || 0
      : Math.max(0, feeAmount - amountPaid);
  const isPaid = status === "paid" || balance <= 0;
  const currencyState = useSelector((state) => state.auth.user);
  const userCurrencySymbol =
    currencyState?.schoolDetails?.school?.country?.currency || "";
  const money = (value) =>
    `${formatNumber(value, Number.isInteger(Number(value)) ? 0 : 2)} ${userCurrencySymbol}`.trim();
  const amountSuggestions = useMemo(() => buildAmountSuggestions(balance), [balance]);
  const lastMethod = useMemo(readLastMethod, []);
  const [formData, setFormData] = useState({
    amount: "",
    payment_method: lastMethod ? { value: lastMethod } : "",
    fee_id: additionalFeeId,
  });
  const [errors, setErrors] = useState({
    payment_method: "",
  });
  const [isValid, setIsValid] = useState({
    amount: "",
  });
  const { mutate: payAdditionalFee, isPending } = usePayAdditionalFee(
    handleClose,
    additionalFeeId,
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError("Failed To Pay Additional Fee");
  const enteredAmount = Number(formData.amount);
  const hasEnteredAmount =
    formData.amount !== "" && Number.isFinite(enteredAmount) && enteredAmount > 0;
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
  const handlePickAmount = (value) => {
    clearFormError();
    setFormData((prev) => ({ ...prev, amount: String(value) }));
    setIsValid((prev) => ({ ...prev, amount: true }));
  };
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
    if (!hasEnteredAmount) {
      setClientError("Invalid Amount", "Enter an amount greater than zero.");
      return;
    }
    if (toCents(enteredAmount) > toCents(balance)) {
      setClientError(
        "Amount Too High",
        `The amount paid cannot be more than the balance of ${money(balance)}.`,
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
        <div className="d-flex flex-column gap-3">
          <section className="d-flex flex-column gap-2">
            <span className="font-size-xs fw-semibold text-iron-500 text-uppercase">Paying for</span>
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
              <div className="d-flex flex-column gap-2 p-2 border-top">
                <SummaryRow label="Fee amount">{money(feeAmount)}</SummaryRow>
                {amountPaid > 0 && (
                  <SummaryRow label="Already paid">{money(amountPaid)}</SummaryRow>
                )}
                <SummaryRow label="Balance" strong>{money(balance)}</SummaryRow>
              </div>
            </div>
          </section>
          <section className="d-flex flex-column gap-2">
            <span className="font-size-xs fw-semibold text-iron-500 text-uppercase">Payment</span>
            <div className="d-flex flex-column gap-1">
              <label htmlFor="amount" className="font-size-sm">
                Amount <span className="text-iron-400">(up to {money(balance)})</span>
              </label>
              <InputGroup
                className="h-auto"
                onChange={(value) =>
                  handleStateChange("amount", value, setFormData)
                }
                onValidationChange={(value) =>
                  handleStateChange("amount", value, setIsValid)
                }
                value={formData.amount}
                step="0.01"
                validationSchema={numberSchema({
                  min: 0.01,
                  max: balance,
                  required: true,
                  integerOnly: false,
                  messages: {
                    required: "Amount is required",
                    min: "Amount must be greater than zero",
                    max: `Amount cannot be more than the balance of ${money(balance)}`,
                  },
                })}
                placeholder={"Enter Amount Paid"}
                InputGroupText={userCurrencySymbol}
                ref={amountRef}
              />
              {!isPaid && amountSuggestions.length > 0 && (
                <div
                  className="d-flex flex-row flex-wrap gap-1"
                  role="group"
                  aria-label="Suggested amounts"
                >
                  {amountSuggestions.map(({ value, isFull }) => {
                    const active = hasEnteredAmount && toCents(enteredAmount) === toCents(value);
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handlePickAmount(value)}
                        className={`rounded-pill d-inline-flex align-items-center gap-1 border-0 fw-normal px-2 py-1 font-size-sm pointer-cursor ${
                          active
                            ? "primary-background-100 color-primary"
                            : "bg-iron-100 text-iron-500"
                        }`}
                      >
                        {money(value)}
                        {isFull && <span className="font-size-xs opacity-75">· full</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="d-flex flex-column gap-1">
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
          </section>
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
              {isPaid
                ? "Already Paid"
                : hasEnteredAmount && toCents(enteredAmount) <= toCents(balance)
                  ? `Pay ${money(enteredAmount)}`
                  : "Pay Additional Fee"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default PayAdditionalFee;
