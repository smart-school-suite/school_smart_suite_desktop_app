import { useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../components/Buttons/Button";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import { paymentMethods } from "../../data/data";
import { useBulkPayRegistrationFees } from "../../hooks/registrationFee/useBulkPayRegistrationFee";
import { isRegistrationFeeSettled } from "./PayRegistrationFees";
import { useFormError } from "../../hooks/form/useFormError";
import { assetUrl } from "../../utils/assets";
import {
  SECTION_HEADING_CLASS,
  SHARES,
  chipClassName,
  feeBalance,
  formatMoney,
  quickPayMethods,
  readLastMethod,
  rememberMethod,
  shareOf,
  toCents,
} from "../../utils/finance/additionalFeePayment";
import T, { tr } from "../../i18n/T";

/*
 * Same layout and spacing as the single Pay drawer:
 *   gap-3  between sections, gap-2 between items, gap-1 inside a field.
 * Every selected fee gets its own amount; a share (full, half, quarter) or
 * a quick pay fills them all at once, each from its own balance. A fee left
 * empty is not paid this time.
 */

const amountError = (raw, balance) => {
  if (raw === "" || raw === null || raw === undefined) return "";
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) return tr("Enter an amount above zero");
  if (toCents(value) > toCents(balance)) return `More than the balance`;
  return "";
};

function BulkPayRegistrationFees({ drawerData, handleClose }) {
  const { selectedRegistrationFee, resetAll } = drawerData ?? {};
  const methodRef = useRef();
  const darkMode = useSelector((state) => state.theme.darkMode);
  const currencyState = useSelector((state) => state.auth.user);
  const userCurrencySymbol =
    currencyState?.schoolDetails?.school?.country?.currency || "";
  const money = (value) => formatMoney(value, userCurrencySymbol);

  const fees = useMemo(
    () => (selectedRegistrationFee ?? []).map((fee) => ({ ...fee, owed: feeBalance(fee) })),
    [selectedRegistrationFee],
  );
  const payable = useMemo(
    () => fees.filter((fee) => !isRegistrationFeeSettled(fee) && fee.owed > 0),
    [fees],
  );
  const totalBalance = payable.reduce((sum, fee) => sum + fee.owed, 0);
  const studentCount = new Set(fees.map((fee) => fee.student_name)).size;

  const lastMethod = useMemo(readLastMethod, []);
  const quickPay = useMemo(() => quickPayMethods(lastMethod), [lastMethod]);
  const [amounts, setAmounts] = useState({});
  const [paymentMethod, setPaymentMethod] = useState(
    lastMethod ? { value: lastMethod } : "",
  );
  const [methodError, setMethodError] = useState("");

  const { mutate: payRegistrationFees, isPending } = useBulkPayRegistrationFees(
    handleClose,
    resetAll,
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Pay Registration Fees"));

  const rowErrors = Object.fromEntries(
    payable.map((fee) => [fee.id, amountError(amounts[fee.id], fee.owed)]),
  );
  const filled = payable.filter(
    (fee) => amounts[fee.id] !== undefined && amounts[fee.id] !== "" && !rowErrors[fee.id],
  );
  const totalToPay = filled.reduce((sum, fee) => sum + Number(amounts[fee.id]), 0);

  const shareAmounts = (fraction) =>
    Object.fromEntries(
      payable.map((fee) => {
        const value = shareOf(fee.owed, fraction);
        return [fee.id, value > 0 ? String(value) : ""];
      }),
    );
  const matchesAmounts = (target) =>
    payable.length > 0 &&
    payable.every((fee) => (amounts[fee.id] ?? "") === (target[fee.id] ?? ""));

  const handleAmountChange = (feeId, value) => {
    clearFormError();
    setAmounts((prev) => ({ ...prev, [feeId]: value }));
  };
  const handleShare = (fraction) => {
    clearFormError();
    setAmounts(shareAmounts(fraction));
  };
  const handleQuickPay = (method) => {
    handleShare(1);
    setPaymentMethod({ value: method.value });
    setMethodError("");
  };

  const handleSubmit = async () => {
    const methodValid = await methodRef.current.triggerValidation();
    if (payable.length === 0) {
      setClientError(tr("Nothing To Pay"), tr("Every selected registration fee is already paid."));
      return;
    }
    if (Object.values(rowErrors).some(Boolean)) {
      setClientError(
        tr("Invalid Amounts"),
        tr("Each amount must be above zero and no more than that fee's balance."),
      );
      return;
    }
    if (filled.length === 0) {
      setClientError(tr("No Amounts"), tr("Enter an amount for at least one fee, or pick a suggestion."));
      return;
    }
    if (!methodValid || !paymentMethod?.value) {
      setClientError(tr("Invalid Fields"), tr("Please select a payment method."));
      return;
    }
    clearFormError();
    rememberMethod(paymentMethod.value);
    payRegistrationFees(
      {
        registration_fee: filled.map((fee) => ({
          registration_fee_id: fee.id,
          amount: Number(amounts[fee.id]),
          payment_method: paymentMethod.value,
        })),
      },
      { onError: handleServerError },
    );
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
              <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom font-size-sm">
                <span>
                  {fees.length} {fees.length === 1 ? "fee" : "fees"} · {studentCount}{" "}
                  {studentCount === 1 ? "student" : "students"}
                </span>
                <span className="text-iron-500">
                  <T>Balance</T> <span className="fw-semibold text-body">{money(totalBalance)}</span>
                </span>
              </div>
              {fees.length === 0 && (
                <span className="p-2 font-size-sm text-iron-500"><T>No registration fees selected.</T></span>
              )}
              {fees.map((fee, index) => {
                const isPayable = payable.includes(fee);
                const error = isPayable ? rowErrors[fee.id] : "";
                return (
                  <div
                    key={fee.id}
                    className={`d-flex flex-column gap-1 p-2 ${index < fees.length - 1 ? "border-bottom" : ""}`}
                  >
                    <div className="d-flex flex-row align-items-center gap-2">
                      <ProfileAvatar
                        src={[assetUrl(fee.profile_picture), fee.profile_picture_url]}
                        initials={getInitials(fee.first_name, fee.last_name, fee.student_name)}
                        size="2rem"
                        alt={fee.student_name || ""}
                      />
                      <div className="d-flex flex-column overflow-hidden flex-grow-1">
                        <span className="font-size-sm fw-semibold text-truncate">
                          {fee.student_name || "—"}
                        </span>
                        <span className="font-size-xs text-iron-500 text-truncate">
                          {fee.school_year || fee.level_name || "—"} ·{" "}
                          {isPayable ? `balance ${money(fee.owed)}` : "paid in full"}
                        </span>
                      </div>
                      {isPayable ? (
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          inputMode="decimal"
                          aria-label={tr("Amount for {{value}}", { value: fee.student_name || "this fee" })}
                          placeholder={userCurrencySymbol || "0"}
                          value={amounts[fee.id] ?? ""}
                          onChange={(e) => handleAmountChange(fee.id, e.target.value)}
                          className={`form-control font-size-sm px-2 py-1 text-end flex-shrink-0 ${
                            darkMode ? "dark-mode-input" : ""
                          } ${error ? "is-invalid" : ""}`}
                          style={{ width: "7.5rem" }}
                        />
                      ) : (
                        <Badge status="paid" />
                      )}
                    </div>
                    {error && <span className="font-size-xs text-danger text-end">{error}</span>}
                  </div>
                );
              })}
            </div>
          </section>

          {payable.length > 0 && (
            <section className="d-flex flex-column gap-2">
              <span className={SECTION_HEADING_CLASS}><T>Payment</T></span>
              <div className="d-flex flex-column gap-1">
                <span className="font-size-sm">
                  <T>Quick pay</T> <span className="text-iron-400">(full balances, {money(totalBalance)})</span>
                </span>
                <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Quick pay")}>
                  {quickPay.map((method) => {
                    const active =
                      matchesAmounts(shareAmounts(1)) && paymentMethod?.value === method.value;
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
              <div className="d-flex flex-column gap-1">
                <span className="font-size-sm">
                  Amount for every fee{" "}
                  <span className="text-iron-400">(each from its own balance)</span>
                </span>
                <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Suggested amounts")}>
                  {SHARES.map(({ key, label, fraction }) => {
                    const target = shareAmounts(fraction);
                    const total = Object.values(target).reduce((sum, v) => sum + (Number(v) || 0), 0);
                    const active = matchesAmounts(target);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleShare(fraction)}
                        className={chipClassName(active)}
                      >
                        {label}
                        <span className="font-size-xs opacity-75">· {money(total)}</span>
                      </button>
                    );
                  })}
                </div>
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
                  onError={(value) => setMethodError(value)}
                  onSelect={(value) => {
                    clearFormError();
                    setPaymentMethod(value);
                  }}
                  error={methodError}
                  errorMessage={tr("Payment Method Required")}
                  className="h-auto"
                  placeholder={tr("Select Payment Method")}
                  ref={methodRef}
                  value={paymentMethod}
                />
              </div>
              <div className="d-flex flex-row align-items-center justify-content-between border-top pt-2 font-size-sm">
                <span className="text-iron-500">
                  Total · {filled.length} of {payable.length}{" "}
                  {payable.length === 1 ? "fee" : "fees"}
                </span>
                <span className="fw-semibold">{money(totalToPay)}</span>
              </div>
            </section>
          )}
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
              disabled={payable.length === 0}
            >
              {payable.length === 0
                ? tr("Already Paid")
                : totalToPay > 0
                  ? `Pay ${money(totalToPay)}`
                  : tr("Pay Registration Fees")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default BulkPayRegistrationFees;
