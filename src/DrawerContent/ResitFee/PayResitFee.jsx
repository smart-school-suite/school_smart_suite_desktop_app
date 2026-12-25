import { useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { InputGroup } from "../../components/FormComponents/InputComponents";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import { paymentMethods } from "../../data/data";
import { usePayResit } from "../../hooks/studentResit/usePayResit";
import { useFormError } from "../../hooks/form/useFormError";
import { assetUrl } from "../../utils/assets";
import {
  SECTION_HEADING_CLASS,
  buildAmountSuggestions,
  chipClassName,
  feeBalance,
  formatMoney,
  quickPayMethods,
  readLastMethod,
  rememberMethod,
  toCents,
} from "../../utils/finance/additionalFeePayment";
import { allFieldsValid } from "../../utils/functions";
import { numberSchema } from "../../utils/validation";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";

/*
 * Spacing: three steps only, so related things sit together and groups
 * read as groups.
 *   gap-3  between sections (Paying for / Payment)
 *   gap-2  between the items of a section (heading, card, fields)
 *   gap-1  inside a field (label, control, suggestions)
 */

// Resit rows carry the fee as resit_fee; the shared helpers read amount.
export const resitBalance = (resit) =>
  feeBalance({ ...resit, amount: resit?.resit_fee });

function SummaryRow({ label, children, strong = false }) {
  return (
    <div className="d-flex flex-row align-items-start justify-content-between gap-2 font-size-sm">
      <span className="text-iron-500 flex-shrink-0">{label}</span>
      <span className={`text-end text-break ${strong ? "fw-semibold" : ""}`}>{children}</span>
    </div>
  );
}

function PayResitFee({ handleClose, drawerData }) {
  const amountRef = useRef();
  const methodRef = useRef();
  const {
    id: resitId,
    resit_fee: amount,
    amount_paid: amountPaidRaw,
    payment_status: status,
    student_name: studentName,
    first_name: firstName,
    last_name: lastName,
    specialty_name: specialtyName,
    level_name: levelName,
    course_title: courseTitle,
    course_code: courseCode,
    course_credit: courseCredit,
    exam_name: examName,
    semester,
    school_year: schoolYear,
    profile_picture: profilePicture,
    profile_picture_url: profilePictureUrl,
  } = drawerData;
  const feeAmount = Number(amount) || 0;
  const amountPaid = Number(amountPaidRaw) || 0;
  const balance = resitBalance(drawerData);
  const isPaid = status === "paid" || balance <= 0;
  const currencyState = useSelector((state) => state.auth.user);
  const userCurrencySymbol =
    currencyState?.schoolDetails?.school?.country?.currency || "";
  const money = (value) => formatMoney(value, userCurrencySymbol);
  const amountSuggestions = useMemo(() => buildAmountSuggestions(balance), [balance]);
  const lastMethod = useMemo(readLastMethod, []);
  const quickPay = useMemo(() => quickPayMethods(lastMethod), [lastMethod]);
  const [formData, setFormData] = useState({
    amount: "",
    payment_method: lastMethod ? { value: lastMethod } : "",
    student_resit_id: resitId,
  });
  const [errors, setErrors] = useState({
    payment_method: "",
  });
  const [isValid, setIsValid] = useState({
    amount: "",
  });
  const { mutate: payResitFee, isPending } = usePayResit(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Pay Resit Fee"));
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
  const handleQuickPay = (method) => {
    clearFormError();
    setFormData((prev) => ({
      ...prev,
      amount: String(balance),
      payment_method: { value: method.value },
    }));
    setIsValid((prev) => ({ ...prev, amount: true }));
    setErrors((prev) => ({ ...prev, payment_method: "" }));
  };
  const isQuickPayActive = (method) =>
    hasEnteredAmount &&
    toCents(enteredAmount) === toCents(balance) &&
    formData.payment_method?.value === method.value;
  const handleSubmit = async () => {
    if (isPaid) {
      setClientError(tr("Fee Already Paid"), tr("This resit fee has already been paid in full."));
      return;
    }
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation) || !allFieldsValid(isValid)) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (!hasEnteredAmount) {
      setClientError(tr("Invalid Amount"), tr("Enter an amount greater than zero."));
      return;
    }
    if (toCents(enteredAmount) > toCents(balance)) {
      setClientError(
        tr("Amount Too High"),
        tr("The amount paid cannot be more than the balance of {{money}}.", { money: money(balance) }),
      );
      return;
    }
    clearFormError();
    rememberMethod(formData.payment_method.value);
    payResitFee({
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
            <span className={SECTION_HEADING_CLASS}><T>Paying for</T></span>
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
                <SummaryRow label={tr("Course")}>
                  {[courseCode, courseTitle].filter(Boolean).join(" · ") || "—"}
                </SummaryRow>
                {courseCredit !== undefined && courseCredit !== null && (
                  <SummaryRow label={tr("Credit")}>{courseCredit}</SummaryRow>
                )}
                <SummaryRow label={tr("Exam")}>
                  {[examName, semester, schoolYear].filter(Boolean).join(" · ") || "—"}
                </SummaryRow>
              </div>
              <div className="d-flex flex-column gap-2 p-2 border-top">
                <SummaryRow label={tr("Resit fee")}>{money(feeAmount)}</SummaryRow>
                {amountPaid > 0 && (
                  <SummaryRow label={tr("Already paid")}>{money(amountPaid)}</SummaryRow>
                )}
                <SummaryRow label={tr("Balance")} strong>{money(balance)}</SummaryRow>
              </div>
            </div>
          </section>
          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Payment</T></span>
            {!isPaid && (
              <div className="d-flex flex-column gap-1">
                <span className="font-size-sm">
                  <T>Quick pay</T> <span className="text-iron-400">(full {money(balance)})</span>
                </span>
                <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Quick pay")}>
                  {quickPay.map((method) => {
                    const active = isQuickPayActive(method);
                    return (
                      <button
                        key={method.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleQuickPay(method)}
                        className={chipClassName(active)}
                      >
                        {method.label}
                        {method.isLastUsed && (
                          <span className="font-size-xs opacity-75">(last used)</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="d-flex flex-column gap-1">
              <label htmlFor="amount" className="font-size-sm">
                <T>Amount</T> <span className="text-iron-400">(up to {money(balance)})</span>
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
                    required: tr("Amount is required"),
                    min: tr("Amount must be greater than zero"),
                    max: tr("Amount cannot be more than the balance of {{money}}", { money: money(balance) }),
                  },
                })}
                placeholder={tr("Enter Amount Paid")}
                InputGroupText={userCurrencySymbol}
                ref={amountRef}
              />
              {!isPaid && amountSuggestions.length > 0 && (
                <div
                  className="d-flex flex-row flex-wrap gap-1"
                  role="group"
                  aria-label={tr("Suggested amounts")}
                >
                  {amountSuggestions.map(({ key, value, isFull }) => {
                    const active = hasEnteredAmount && toCents(enteredAmount) === toCents(value);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handlePickAmount(value)}
                        className={chipClassName(active)}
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
                className="h-auto"
                placeholder={tr("Select Payment Method")}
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
              <T>Cancel</T>
            </Button>
            <Button
              onClick={() => handleSubmit()}
              loading={isPending}
              disabled={isPaid}
            >
              {isPaid
                ? tr("Already Paid")
                : hasEnteredAmount && toCents(enteredAmount) <= toCents(balance)
                  ? `Pay ${money(enteredAmount)}`
                  : tr("Pay Resit Fee")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default PayResitFee;
