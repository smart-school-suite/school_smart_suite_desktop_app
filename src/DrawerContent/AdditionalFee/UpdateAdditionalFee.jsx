import { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { addDays, endOfMonth, format, isValid as isValidDate, parseISO, startOfDay } from "date-fns";
import { Lock } from "lucide-react";
import { useUpdateAdditionalFee } from "../../hooks/additionalFee/useUpdateAdditionalFee";
import { useGetAdditionalFeeCategory } from "../../hooks/additionalFee/useGetAdditionalFeeCategories";
import { useGetAdditionalFees } from "../../hooks/additionalFee/useGetAdditionalFees";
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
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import { assetUrl } from "../../utils/assets";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import {
  SECTION_HEADING_CLASS,
  chipClassName,
  feeBalance,
  feeLocks,
  formatMoney,
  statusAfter,
  toCents,
} from "../../utils/finance/additionalFeePayment";
import T, { tr } from "../../i18n/T";

/*
 * Same layout and spacing as the Pay drawers:
 *   gap-3 between sections, gap-2 between items, gap-1 inside a field.
 *
 * Every field is optional: only what changes is sent. What can change
 * depends on what was paid (see feeLocks): locked fields are shown with
 * the reason instead of an input, and a preview shows the amount, balance
 * and status the fee will have after the update.
 */

const AMOUNT_MAX = 999999.99;
const REASON_MIN = 10;
const REASON_MAX = 1000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const toIso = (date) => format(date, "yyyy-MM-dd");
const isBlankDate = (value) => !value || !String(value).replace(/[_-]/g, "");
const formatDate = (value) => {
  if (!value) return "—";
  const date = parseISO(String(value));
  return isValidDate(date) ? format(date, "dd MMM yyyy") : String(value);
};
const sameDay = (a, b) => Boolean(a && b) && String(a).slice(0, 10) === String(b).slice(0, 10);
const truncate = (text, max = 42) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

function SummaryRow({ label, children, strong = false }) {
  return (
    <div className="d-flex flex-row align-items-start justify-content-between gap-2 font-size-sm">
      <span className="text-iron-500 flex-shrink-0">{label}</span>
      <span className={`text-end text-break ${strong ? "fw-semibold" : ""}`}>{children}</span>
    </div>
  );
}

/** A field that can't change: its current value and why. */
function LockedField({ label, value, why }) {
  return (
    <div className="d-flex flex-column gap-1">
      <span className="font-size-sm">{label}</span>
      <div className="d-flex flex-row align-items-center justify-content-between gap-2 border rounded-3 p-2 bg-iron-50 font-size-sm">
        <span className="text-truncate">{value}</span>
        <Lock size={14} strokeWidth={1.75} className="text-iron-400 flex-shrink-0" aria-hidden="true" />
      </div>
      <span className="font-size-xs text-iron-500">{why}</span>
    </div>
  );
}

function UpdateAdditionalFee({ handleClose, drawerData }) {
  const fee = drawerData ?? {};
  const {
    id: additionalFeeId,
    student_name: studentName,
    first_name: firstName,
    last_name: lastName,
    profile_picture: profilePicture,
    profile_picture_url: profilePictureUrl,
    specialty_name: specialtyName,
    level_name: levelName,
    category: currentCategory,
    reason: currentReason,
    due_date: currentDueDate,
    status,
  } = fee;
  const currentAmount = Number(fee.amount) || 0;
  const paid = Number(fee.amount_paid) || 0;
  const balance = feeBalance(fee);
  const locks = useMemo(() => feeLocks(fee), [fee]);
  const isPaid = Boolean(locks.amount);

  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(value, currency);

  const { data: category, isFetching } = useGetAdditionalFeeCategory();
  const { data: billed } = useGetAdditionalFees();
  // Fees can only move to active categories; the current one stays listed.
  const categories = useMemo(
    () =>
      (category?.data ?? []).filter(
        (item) => item.status !== "inactive" || item.title === currentCategory,
      ),
    [category, currentCategory],
  );

  const [formData, setFormData] = useState({ amount: "", category: null, due_date: "", reason: "" });
  const [isValid, setIsValid] = useState({ amount: true, due_date: true, reason: true });

  const { mutate: updateAdditionalFee, isPending } = useUpdateAdditionalFee(handleClose, additionalFeeId);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Additional Fee"));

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
  const onAmountValid = useCallback((v) => setFieldValid("amount", v), [setFieldValid]);
  const onDateValid = useCallback((v) => setFieldValid("due_date", v), [setFieldValid]);
  const onReasonValid = useCallback((v) => setFieldValid("reason", v), [setFieldValid]);

  const amountSchema = useMemo(
    () =>
      numberSchema({
        min: paid > 0 ? paid : 0.01,
        max: AMOUNT_MAX,
        integerOnly: false,
        required: false,
        messages: {
          min: paid > 0
            ? tr("Amount can't be below the {{formatMoney}} already paid", { formatMoney: formatMoney(paid, currency) })
            : tr("Amount must be greater than zero"),
          max: tr("Amount must not exceed {{formatMoney}}", { formatMoney: formatMoney(AMOUNT_MAX, currency) }),
        },
      }),
    [paid, currency],
  );
  const dateSchema = useMemo(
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

  // ---- What changes ------------------------------------------------------
  const newAmount = Number(formData.amount);
  const amountChanged =
    !locks.amount && formData.amount !== "" && Number.isFinite(newAmount) && toCents(newAmount) !== toCents(currentAmount);
  const categoryChanged =
    !locks.category && Boolean(formData.category?.id) && formData.category.title !== currentCategory;
  const dueDate = isBlankDate(formData.due_date) ? "" : formData.due_date;
  const dueChanged = !locks.due_date && Boolean(dueDate) && !sameDay(dueDate, currentDueDate);
  const reason = formData.reason.trim();
  const reasonChanged = reason.length > 0 && reason !== String(currentReason ?? "").trim();
  const changes = [
    amountChanged && "amount",
    categoryChanged && "category",
    dueChanged && "due date",
    reasonChanged && "reason",
  ].filter(Boolean);

  const finalAmount = amountChanged ? newAmount : currentAmount;
  const finalBalance = Math.max(0, finalAmount - paid);
  const finalStatus = statusAfter(finalAmount, paid, status);

  // ---- Smart suggestions -------------------------------------------------
  const categoryTitle = categoryChanged ? formData.category.title : currentCategory;
  const history = useMemo(() => (Array.isArray(billed?.data) ? billed.data : []), [billed]);
  const amountSuggestions = useMemo(() => {
    const options = [];
    // Settle at what was paid: the fee closes as paid.
    if (paid > 0 && toCents(paid) < toCents(currentAmount)) {
      options.push({ value: paid, hint: "close at paid" });
    }
    const counts = new Map();
    history
      .filter((row) => row.category === categoryTitle && row.id !== additionalFeeId)
      .forEach((row) => {
        const value = Number(row.amount);
        if (value > 0) counts.set(value, (counts.get(value) ?? 0) + 1);
      });
    [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([value]) => value)
      .filter((value) => toCents(value) !== toCents(currentAmount) && toCents(value) >= toCents(paid))
      .forEach((value) => options.push({ value, hint: "" }));
    return options
      .filter((o, i, all) => all.findIndex((x) => toCents(x.value) === toCents(o.value)) === i)
      .slice(0, 3);
  }, [history, categoryTitle, additionalFeeId, paid, currentAmount]);

  const dueSuggestions = useMemo(() => {
    const today = startOfDay(new Date());
    const options = [7, 14, 30].map((days) => ({
      key: `d${days}`,
      label: `In ${days} days`,
      value: toIso(addDays(today, days)),
    }));
    options.push({ key: "eom", label: tr("End of month"), value: toIso(endOfMonth(today)) });
    return options.filter(
      (o, i, all) =>
        all.findIndex((x) => x.value === o.value) === i && !sameDay(o.value, currentDueDate),
    );
  }, [currentDueDate]);

  const reasonSuggestions = useMemo(() => {
    const used = history
      .filter((row) => row.category === categoryTitle && row.id !== additionalFeeId)
      .map((row) => String(row.reason ?? "").trim())
      .filter((text) => text.length >= REASON_MIN && text !== String(currentReason ?? "").trim());
    const template = categoryTitle ? tr("{{categoryTitle}} fee for {{format}}", { categoryTitle, format: format(new Date(), "MMMM yyyy") }) : "";
    return [...new Set([...used, template].filter(Boolean))].slice(0, 3);
  }, [history, categoryTitle, additionalFeeId, currentReason]);

  const pickAmount = (value) => {
    setField("amount", String(value));
    setFieldValid("amount", true);
  };
  const pickDue = (value) => {
    setField("due_date", value);
    setFieldValid("due_date", true);
  };
  const pickReason = (text) => {
    setField("reason", text);
    setFieldValid("reason", true);
  };

  // ---- Submit -----------------------------------------------------------
  const handleUpdate = () => {
    const problems = [];
    if (formData.amount !== "" && !locks.amount) {
      if (!Number.isFinite(newAmount) || newAmount <= 0) problems.push(tr("Enter an amount greater than zero."));
      else if (toCents(newAmount) < toCents(paid)) problems.push(tr("The amount can't be below the {{money}} already paid.", { money: money(paid) }));
      else if (toCents(newAmount) > toCents(AMOUNT_MAX)) problems.push(tr("The amount can't exceed {{money}}.", { money: money(AMOUNT_MAX) }));
    }
    if (dueDate && !locks.due_date && (!DATE_PATTERN.test(dueDate) || !isValid.due_date)) {
      problems.push(tr("Enter the due date as YYYY-MM-DD, today or later, or leave it empty."));
    }
    if (reason.length > 0 && (reason.length < REASON_MIN || reason.length > REASON_MAX)) {
      problems.push(tr("Write a reason of {{REASON_MIN}} to {{REASON_MAX}} characters, or leave it empty.", { REASON_MIN, REASON_MAX }));
    }
    if (problems.length > 0) {
      setClientError(tr("Check The Changes"), problems);
      return;
    }
    if (changes.length === 0) {
      setClientError(tr("Nothing To Update"), tr("Change at least one field; empty fields keep their current value."));
      return;
    }
    clearFormError();
    updateAdditionalFee(
      {
        additionalFeeId,
        updateData: {
          ...(amountChanged && { amount: newAmount }),
          ...(categoryChanged && { additionalfee_category_id: formData.category.id }),
          ...(dueChanged && { due_date: dueDate }),
          ...(reasonChanged && { reason }),
        },
      },
      { onError: handleServerError },
    );
  };

  const editable = isPaid
    ? tr("Fully paid, so only the reason can change. Changing the amount or due date would reopen a settled fee.")
    : paid > 0
      ? tr("{{money}} has been paid, so the category is fixed (receipts name it) and the amount can't go below {{money}}. The amount, due date and reason can change.", { money: money(paid) })
      : tr("Nothing has been paid yet, so everything can change.");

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
              <div className="d-flex flex-row align-items-center gap-2 p-2 border-bottom">
                <ProfileAvatar
                  src={[assetUrl(profilePicture), profilePictureUrl]}
                  initials={getInitials(firstName, lastName, studentName)}
                  size="2.25rem"
                  alt={studentName || ""}
                />
                <div className="d-flex flex-column overflow-hidden flex-grow-1">
                  <span className="font-size-sm fw-semibold text-truncate">{studentName || "—"}</span>
                  <span className="font-size-xs text-iron-500 text-truncate">
                    {[specialtyName, levelName].filter(Boolean).join(" · ") || "—"}
                  </span>
                </div>
                {status && <Badge status={status} />}
              </div>
              <div className="d-flex flex-column gap-2 p-2">
                <SummaryRow label={tr("Category")}>{currentCategory || "—"}</SummaryRow>
                <SummaryRow label={tr("Due date")}>{formatDate(currentDueDate)}</SummaryRow>
                <SummaryRow label={tr("Fee amount")}>{money(currentAmount)}</SummaryRow>
                <SummaryRow label={tr("Paid")}>{money(paid)}</SummaryRow>
                <SummaryRow label={tr("Balance")} strong>{money(balance)}</SummaryRow>
              </div>
            </div>
            <div
              className={`rounded-3 p-2 font-size-sm ${paid > 0 ? "bg-old-lace-50 text-old-lace-600" : "bg-iron-50 text-iron-500"}`}
            >
              {editable}
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Changes</T></span>

            {locks.amount ? (
              <LockedField label={tr("Amount")} value={money(currentAmount)} why={locks.amount} />
            ) : (
              <div className="d-flex flex-column gap-1">
                <label htmlFor="amount" className="font-size-sm">
                  Amount{" "}
                  <span className="text-iron-400">
                    {paid > 0 ? tr("(at least {{money}})", { money: money(paid) }) : "(optional)"}
                  </span>
                </label>
                <InputGroup
                  className="h-auto"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  placeholder={String(currentAmount)}
                  validationSchema={amountSchema}
                  onChange={(value) => setField("amount", value)}
                  onValidationChange={onAmountValid}
                  InputGroupText={currency}
                />
                {amountSuggestions.length > 0 && (
                  <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Suggested amounts")}>
                    {amountSuggestions.map((option) => {
                      const active = amountChanged && toCents(newAmount) === toCents(option.value);
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => pickAmount(option.value)}
                          className={chipClassName(active)}
                        >
                          {money(option.value)}
                          {option.hint && <span className="font-size-xs opacity-75">· {option.hint}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {locks.category ? (
              <LockedField label={tr("Category")} value={currentCategory || "—"} why={locks.category} />
            ) : (
              <div className="d-flex flex-column gap-1">
                <label htmlFor="category" className="font-size-sm">
                  <T>Category</T> <span className="text-iron-400">(optional)</span>
                </label>
                <CustomDropdown
                  className="h-auto"
                  data={categories}
                  displayKey={["title"]}
                  valueKey={["id"]}
                  isLoading={isFetching}
                  direction="down"
                  optional
                  showFeedback={false}
                  onSelect={(_, item) => setField("category", item ?? null)}
                  placeholder={currentCategory || tr("Select a category")}
                  value={formData.category}
                />
              </div>
            )}

            {locks.due_date ? (
              <LockedField label={tr("Due Date")} value={formatDate(currentDueDate)} why={locks.due_date} />
            ) : (
              <div className="d-flex flex-column gap-1">
                <label htmlFor="due_date" className="font-size-sm">
                  <T>Due Date</T> <span className="text-iron-400">(optional)</span>
                </label>
                <DateInput
                  className="h-auto"
                  id="due_date"
                  optional
                  value={formData.due_date}
                  validationSchema={dateSchema}
                  onChange={(value) => setField("due_date", value || "")}
                  onValidationChange={onDateValid}
                />
                <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Suggested due dates")}>
                  {dueSuggestions.map((option) => {
                    const active = dueDate === option.value;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => pickDue(active ? "" : option.value)}
                        className={chipClassName(active)}
                      >
                        {option.label}
                        <span className="font-size-xs opacity-75">
                          · {format(parseISO(option.value), "dd MMM")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="d-flex flex-column gap-1">
              <label htmlFor="reason" className="font-size-sm">
                <T>Reason</T> <span className="text-iron-400">(optional)</span>
              </label>
              <TextAreaInput
                className="h-auto"
                rows={3}
                value={formData.reason}
                placeholder={currentReason || tr("Write a short reason for the charge")}
                validationSchema={reasonSchema}
                onChange={(value) => setField("reason", value)}
                onValidationChange={onReasonValid}
              />
              {reasonSuggestions.length > 0 && (
                <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Suggested reasons")}>
                  {reasonSuggestions.map((text) => {
                    const active = reason === text;
                    return (
                      <button
                        key={text}
                        type="button"
                        title={text}
                        aria-pressed={active}
                        onClick={() => pickReason(text)}
                        className={chipClassName(active)}
                      >
                        {truncate(text)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="d-flex flex-column gap-2 border-top pt-2">
              <SummaryRow label={tr("Changing")}>
                {changes.length > 0 ? changes.join(", ") : tr("Nothing yet")}
              </SummaryRow>
              {amountChanged && (
                <>
                  <SummaryRow label={tr("New balance")} strong>
                    <span className="text-iron-400 text-decoration-line-through fw-normal">{money(balance)}</span>{" "}
                    {money(finalBalance)}
                  </SummaryRow>
                  {finalStatus !== status && (
                    <SummaryRow label={tr("New status")}>
                      <Badge status={finalStatus} />
                    </SummaryRow>
                  )}
                </>
              )}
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
            <Button onClick={handleUpdate} loading={isPending}>
              <T>Update Fee</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default UpdateAdditionalFee;
