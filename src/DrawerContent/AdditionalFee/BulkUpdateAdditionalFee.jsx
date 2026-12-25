import { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { addDays, format } from "date-fns";
import { useBulkUpdateAdditionalFees } from "../../hooks/additionalFee/useBulkUpdateStudentAdditionalFee";
import { useGetAdditionalFeeCategory } from "../../hooks/additionalFee/useGetAdditionalFeeCategories";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import {
  DateInput,
  InputGroup,
  TextAreaInput,
} from "../../components/FormComponents/InputComponents";
import {
  dateValidationSchema,
  numberSchema,
  textareaSchema,
} from "../../utils/validation";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { assetUrl } from "../../utils/assets";
import {
  SECTION_HEADING_CLASS,
  chipClassName,
  feeLocks,
  formatMoney,
  toCents,
} from "../../utils/finance/additionalFeePayment";
import T, { tr } from "../../i18n/T";

/*
 * Same layout and spacing as the Pay drawers:
 *   gap-3  between sections, gap-2 between items, gap-1 inside a field.
 * Every field is optional: only what is filled in is sent, and each fee
 * keeps its own value for the rest. The list previews the new amount for
 * every fee and flags one that would drop below what was already paid.
 */

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DUE_IN_DAYS = [7, 14, 30];
const REASON_MIN = 10;
const REASON_MAX = 500;

const isoDate = (days) => format(addDays(new Date(), days), "yyyy-MM-dd");

function BulkUpdateAdditionalFee({ drawerData, handleClose }) {
  const { selectedAdditionalFee, resetAll } = drawerData ?? {};
  const currencyState = useSelector((state) => state.auth.user);
  const currency = currencyState?.schoolDetails?.school?.country?.currency || "";
  const money = (value) => formatMoney(value, currency);

  const fees = useMemo(() => selectedAdditionalFee ?? [], [selectedAdditionalFee]);
  const studentCount = new Set(fees.map((fee) => fee.student_name)).size;
  const currentAmounts = useMemo(
    () =>
      [...new Set(fees.map((fee) => Number(fee.amount) || 0))]
        .filter((value) => value > 0)
        .sort((a, b) => b - a)
        .slice(0, 3),
    [fees],
  );

  const [formData, setFormData] = useState({
    amount: "",
    category: null,
    due_date: "",
    reason: "",
  });
  const [isValid, setIsValid] = useState({ amount: true, due_date: true, reason: true });

  const { data: category, isFetching } = useGetAdditionalFeeCategory();
  const { mutate: updateAdditionalFees, isPending } = useBulkUpdateAdditionalFees(
    handleClose,
    resetAll,
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Update Additional Fee"));

  // Stable and no-op when unchanged: the inputs call these from effects.
  const setField = useCallback(
    (field, value) => {
      clearFormError();
      setFormData((prev) => (prev[field] === value ? prev : { ...prev, [field]: value }));
    },
    [clearFormError],
  );
  const setFieldValid = useCallback(
    (field, value) =>
      setIsValid((prev) => (prev[field] === value ? prev : { ...prev, [field]: value })),
    [],
  );
  const onAmountValid = useCallback((value) => setFieldValid("amount", value), [setFieldValid]);
  const onDueDateValid = useCallback((value) => setFieldValid("due_date", value), [setFieldValid]);
  const onReasonValid = useCallback((value) => setFieldValid("reason", value), [setFieldValid]);

  const amountSchema = useMemo(
    () =>
      numberSchema({
        min: 0.01,
        max: 999999.99,
        integerOnly: false,
        required: false,
        messages: {
          min: tr("Amount must be greater than zero"),
          max: tr("Amount must not exceed {{formatMoney}}", { formatMoney: formatMoney(999999.99, currency) }),
        },
      }),
    [currency],
  );
  const dueDateSchema = useMemo(
    () => dateValidationSchema({ required: false, futureOrToday: true }),
    [],
  );
  const reasonSchema = useMemo(
    () =>
      textareaSchema({
        min: REASON_MIN,
        max: REASON_MAX,
        required: false,
        messages: {
          min: tr("Reason must be at least {{REASON_MIN}} characters long", { REASON_MIN }),
          max: tr("Reason must not exceed {{REASON_MAX}} characters", { REASON_MAX }),
        },
      }),
    [],
  );

  const newAmount = Number(formData.amount);
  const hasAmount = formData.amount !== "" && Number.isFinite(newAmount) && newAmount > 0;
  const hasDueDate = DATE_PATTERN.test(formData.due_date);
  const reason = formData.reason.trim();
  const hasReason = reason.length > 0;
  const hasCategory = Boolean(formData.category?.id);

  // A fee cannot be set below what the student already paid towards it.
  // What each fee refuses (see feeLocks): a paid fee only takes a new reason,
  // a partly paid one keeps its category and can't go below what was paid.
  const blockReason = (fee) => {
    const locks = feeLocks(fee);
    if (hasAmount && locks.amount) return tr("Fully paid: the amount can't change");
    if (hasDueDate && locks.due_date) return tr("Fully paid: the due date can't change");
    if (hasCategory && locks.category && formData.category.title !== fee.category) {
      return tr("Has payments: the category can't change");
    }
    if (hasAmount && toCents(newAmount) < toCents(Number(fee.amount_paid) || 0)) {
      return `Below the ${money(Number(fee.amount_paid) || 0)} already paid`;
    }
    return "";
  };
  const blockedFees = fees.filter((fee) => blockReason(fee));
  const lockedCount = fees.filter((fee) => Object.keys(feeLocks(fee)).length > 0).length;

  const changes = [
    hasAmount && "amount",
    hasCategory && "category",
    hasDueDate && "due date",
    hasReason && "reason",
  ].filter(Boolean);

  const pickDays = (days) => {
    setField("due_date", isoDate(days));
    setFieldValid("due_date", true);
  };
  const pickAmount = (value) => {
    setField("amount", String(value));
    setFieldValid("amount", true);
  };

  const handleUpdate = () => {
    if (fees.length === 0) {
      setClientError(tr("No Fees Selected"), tr("Select at least one additional fee to update."));
      return;
    }
    if (!isValid.amount || !isValid.due_date || !isValid.reason) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (formData.due_date && !hasDueDate) {
      setClientError(tr("Invalid Date"), tr("Enter the due date as YYYY-MM-DD, or clear it."));
      return;
    }
    if (hasReason && (reason.length < REASON_MIN || reason.length > REASON_MAX)) {
      setClientError(
        tr("Invalid Reason"),
        tr("The reason must be {{REASON_MIN}} to {{REASON_MAX}} characters long.", { REASON_MIN, REASON_MAX }),
      );
      return;
    }
    if (changes.length === 0) {
      setClientError(tr("Nothing To Update"), tr("Fill in at least one field to change."));
      return;
    }
    if (blockedFees.length > 0) {
      setClientError(
        tr("Some Fees Can't Change Like That"),
        tr("{{blockedFeesCount}} of the selected fees refuse these changes (marked in red). Change fewer fields or deselect them.", { blockedFeesCount: blockedFees.length }),
      );
      return;
    }
    clearFormError();
    updateAdditionalFees(
      {
        additional_fee: fees.map((fee) => ({
          fee_id: fee.id,
          ...(hasAmount && { amount: newAmount }),
          ...(hasCategory && { additionalfee_category_id: formData.category.id }),
          ...(hasDueDate && { due_date: formData.due_date }),
          ...(hasReason && { reason }),
        })),
      },
      { onError: handleServerError },
    );
  };

  return (
    <>
      <div className="drawer-content px-2 pt-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-3">
          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Updating</T></span>
            <div className="border rounded-3 d-flex flex-column">
              <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom font-size-sm">
                <span>
                  {fees.length} {fees.length === 1 ? "fee" : "fees"} · {studentCount}{" "}
                  {studentCount === 1 ? "student" : "students"}
                </span>
                {hasAmount && (
                  <span className="text-iron-500">
                    <T>New amount</T> <span className="fw-semibold text-body">{money(newAmount)}</span>
                  </span>
                )}
              </div>
              {fees.length === 0 && (
                <span className="p-2 font-size-sm text-iron-500"><T>No fees selected.</T></span>
              )}
              {fees.map((fee, index) => {
                const paid = Number(fee.amount_paid) || 0;
                const blocked = blockReason(fee);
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
                          {(hasCategory ? formData.category.title : fee.category) || "—"}
                          {paid > 0 && ` · ${money(paid)} paid`}
                        </span>
                      </div>
                      {hasAmount && toCents(newAmount) !== toCents(fee.amount) ? (
                        <span
                          className={`font-size-sm text-end flex-shrink-0 ${blocked ? "text-danger" : ""}`}
                        >
                          <span className="text-iron-400 text-decoration-line-through">
                            {money(fee.amount)}
                          </span>{" "}
                          {money(newAmount)}
                        </span>
                      ) : (
                        <span className="font-size-sm text-end flex-shrink-0">
                          {money(Number(fee.amount) || 0)}
                        </span>
                      )}
                    </div>
                    {blocked && (
                      <span className="font-size-xs text-danger text-end">
                        {blocked}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Changes</T></span>
            <span className="font-size-sm text-iron-500">
              Leave a field empty to keep each fee&apos;s current value.
            </span>
            {lockedCount > 0 && (
              <div className="bg-old-lace-50 text-old-lace-600 rounded-3 p-2 font-size-sm">
                {lockedCount} of the selected fees {lockedCount === 1 ? "has" : "have"} payments. A fee
                with payments keeps its category and can&apos;t go below what was paid; a fully paid
                fee only takes a new reason.
              </div>
            )}

            <div className="d-flex flex-column gap-1">
              <label htmlFor="amount" className="font-size-sm">
                <T>Amount</T>
              </label>
              <InputGroup
                className="h-auto"
                placeholder={tr("Keep current amounts")}
                optional
                value={formData.amount}
                step="0.01"
                validationSchema={amountSchema}
                onChange={(value) => setField("amount", value)}
                onValidationChange={onAmountValid}
                InputGroupText={currency}
              />
              {currentAmounts.length > 0 && (
                <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Current amounts")}>
                  {currentAmounts.map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={hasAmount && toCents(newAmount) === toCents(value)}
                      onClick={() => pickAmount(value)}
                      className={chipClassName(hasAmount && toCents(newAmount) === toCents(value))}
                    >
                      {money(value)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="d-flex flex-column gap-1">
              <label htmlFor="category" className="font-size-sm">
                <T>Category</T>
              </label>
              <CustomDropdown
                className="h-auto"
                data={(category?.data ?? []).filter((item) => item.status !== "inactive")}
                displayKey={["title"]}
                valueKey={["id"]}
                isLoading={isFetching}
                direction="down"
                optional
                showFeedback={false}
                value={formData.category}
                onSelect={(_, item) => setField("category", item ?? null)}
                placeholder={tr("Keep current categories")}
              />
            </div>

            <div className="d-flex flex-column gap-1">
              <label htmlFor="due_date" className="font-size-sm">
                <T>Due Date</T>
              </label>
              <DateInput
                className="h-auto"
                id="due_date"
                placeholder={tr("Keep current due dates (YYYY-MM-DD)")}
                value={formData.due_date}
                validationSchema={dueDateSchema}
                onChange={(value) =>
                  setField("due_date", (value || "").replace(/[_-]/g, "") ? value : "")
                }
                onValidationChange={onDueDateValid}
              />
              <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Suggested due dates")}>
                {DUE_IN_DAYS.map((days) => {
                  const active = formData.due_date === isoDate(days);
                  return (
                    <button
                      key={days}
                      type="button"
                      aria-pressed={active}
                      onClick={() => pickDays(days)}
                      className={chipClassName(active)}
                    >
                      In {days} days
                      <span className="font-size-xs opacity-75">
                        · {format(addDays(new Date(), days), "dd MMM")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="d-flex flex-column gap-1">
              <label htmlFor="reason" className="font-size-sm">
                <T>Reason</T>
              </label>
              <TextAreaInput
                className="h-auto"
                rows={3}
                optional
                value={formData.reason}
                onChange={(value) => setField("reason", value)}
                onValidationChange={onReasonValid}
                validationSchema={reasonSchema}
                placeholder={tr("Keep current reasons")}
              />
            </div>

            <div className="d-flex flex-row align-items-center justify-content-between border-top pt-2 font-size-sm">
              <span className="text-iron-500"><T>Changes</T></span>
              <span className="fw-semibold text-end">
                {changes.length > 0 ? changes.join(", ") : tr("None yet")}
              </span>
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
            <Button onClick={() => handleUpdate()} loading={isPending} disabled={fees.length === 0}>
              {fees.length > 0
                ? `Update ${fees.length} ${fees.length === 1 ? tr("Fee") : tr("Fees")}`
                : tr("Update Additional Fees")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default BulkUpdateAdditionalFee;
