import { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { addDays, endOfMonth, format, startOfDay } from "date-fns";
import { useGetAdditionalFeeCategory } from "../../hooks/additionalFee/useGetAdditionalFeeCategories";
import { useGetAdditionalFees } from "../../hooks/additionalFee/useGetAdditionalFees";
import { useDefaultDueDate } from "../../hooks/additionalFee/useDefaultDueDate";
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
import { assetUrl } from "../../utils/assets";
import {
  SECTION_HEADING_CLASS,
  chipClassName,
  formatMoney,
  toCents,
} from "../../utils/finance/additionalFeePayment";
import T, { tr } from "../../i18n/T";

/*
 * The fee form shared by the single and bulk billing drawers.
 * Same spacing as the pay and update drawers:
 *   gap-3 between sections, gap-2 between items, gap-1 inside a field.
 *
 * Suggestions come from the school's own billing history (the additional
 * fees list): the category billed last and most, and the amounts and
 * reasons used most in the chosen category. The due date is optional:
 * left empty, the API makes the fee due after the default period in Settings.
 */

const LAST_CATEGORY_KEY = "sss:additional-fee:last-category";
export const AMOUNT_MAX = 999999.99;
const REASON_MIN = 10;
const REASON_MAX = 1000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const OPEN_STATUSES = new Set(["unpaid", "partially_paid", "due"]);

const toIso = (date) => format(date, "yyyy-MM-dd");
const readLastCategory = () => {
  try {
    return localStorage.getItem(LAST_CATEGORY_KEY);
  } catch {
    return null;
  }
};
const rememberCategory = (id) => {
  try {
    if (id) localStorage.setItem(LAST_CATEGORY_KEY, id);
  } catch {
    // Storage unavailable: nothing is remembered.
  }
};
const isBlankDate = (value) => !value || !String(value).replace(/[_-]/g, "");
const truncate = (text, max = 42) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** The values in a list, most frequent first (ties: most recent first). */
const byFrequency = (values) => {
  const counts = new Map();
  values.forEach((value, index) => {
    const entry = counts.get(value) ?? { value, count: 0, first: index };
    entry.count += 1;
    counts.set(value, entry);
  });
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.first - b.first)
    .map((entry) => entry.value);
};

/**
 * State, suggestions and validation for billing a fee to one or more students.
 * `validate()` returns a list of problems (empty when the form can be sent);
 * `feeFor(student)` builds one fee row for the API.
 */
export function useBillingFeeForm({ students, clearFormError }) {
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = useCallback((value) => formatMoney(value, currency), [currency]);

  const { data: category, isFetching } = useGetAdditionalFeeCategory();
  const { data: billed } = useGetAdditionalFees();
  const defaultDue = useDefaultDueDate();
  // Inactive categories cannot be billed (the API refuses them).
  const categories = useMemo(
    () => (category?.data ?? []).filter((item) => item.status !== "inactive"),
    [category],
  );
  const history = useMemo(() => {
    const rows = Array.isArray(billed?.data) ? billed.data : [];
    // Newest first, so ties and "recent reasons" favour what was billed last.
    return [...rows].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  }, [billed]);

  const lastCategoryId = useMemo(readLastCategory, []);
  const [formData, setFormData] = useState({ amount: "", reason: "", due_date: "", category: null });
  const [isValid, setIsValid] = useState({ amount: false, reason: false, due_date: true });
  const [categoryError, setCategoryError] = useState("");

  // Stable and no-op when unchanged: the inputs call these from effects.
  const setField = useCallback(
    (field, value) => {
      clearFormError?.();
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
  const onReasonValid = useCallback((v) => setFieldValid("reason", v), [setFieldValid]);
  const onDateValid = useCallback((v) => setFieldValid("due_date", v), [setFieldValid]);

  const schemas = useMemo(
    () => ({
      amount: numberSchema({
        min: 0.01,
        max: AMOUNT_MAX,
        required: true,
        messages: {
          required: tr("Amount is required"),
          min: tr("Amount must be greater than zero"),
          max: tr("Amount must not exceed {{formatMoney}}", { formatMoney: formatMoney(AMOUNT_MAX, currency) }),
        },
      }),
      reason: textareaSchema({
        min: REASON_MIN,
        max: REASON_MAX,
        required: true,
        messages: {
          required: tr("Reason is required"),
          min: tr("Reason must be at least {{REASON_MIN}} characters long", { REASON_MIN }),
          max: tr("Reason must not exceed {{REASON_MAX}} characters", { REASON_MAX }),
        },
      }),
      date: dateValidationSchema({ required: false, futureOrToday: true }),
    }),
    [currency],
  );

  // ---- Smart suggestions -------------------------------------------------
  const selectedCategory = formData.category;
  const categoryTitle = selectedCategory?.title ?? "";
  const inCategory = useMemo(
    () => (categoryTitle ? history.filter((fee) => fee.category === categoryTitle) : []),
    [history, categoryTitle],
  );

  const categorySuggestions = useMemo(() => {
    const recent = byFrequency(history.map((fee) => fee.category).filter(Boolean));
    const ordered = [
      categories.find((c) => c.id === lastCategoryId)?.title,
      ...recent,
      ...categories.map((c) => c.title),
    ].filter(Boolean);
    return [...new Set(ordered)]
      .map((title) => categories.find((c) => c.title === title))
      .filter(Boolean)
      .slice(0, 4);
  }, [categories, history, lastCategoryId]);

  const amountSuggestions = useMemo(() => {
    const source = inCategory.length > 0 ? inCategory : history;
    return byFrequency(source.map((fee) => Number(fee.amount)).filter((v) => v > 0)).slice(0, 3);
  }, [inCategory, history]);

  const reasonSuggestions = useMemo(() => {
    const used = byFrequency(
      inCategory.map((fee) => String(fee.reason ?? "").trim()).filter((r) => r.length >= REASON_MIN),
    );
    const template = categoryTitle
      ? tr("{{categoryTitle}} fee for {{format}}", { categoryTitle, format: format(new Date(), "MMMM yyyy") })
      : "";
    return [...new Set([...used, template].filter(Boolean))].slice(0, 3);
  }, [inCategory, categoryTitle]);

  const dueSuggestions = useMemo(() => {
    const today = startOfDay(new Date());
    const options = [7, 14, 30].map((days) => ({
      key: `d${days}`,
      label: `In ${days} days`,
      value: toIso(addDays(today, days)),
    }));
    options.push({ key: "eom", label: tr("End of month"), value: toIso(endOfMonth(today)) });
    return options.filter(
      (option, index, all) => all.findIndex((o) => o.value === option.value) === index,
    );
  }, []);

  // Open fees in the chosen category, by student.
  const owing = useMemo(() => {
    const map = new Map();
    inCategory
      .filter((fee) => OPEN_STATUSES.has(fee.status))
      .forEach((fee) => {
        const key = fee.username || fee.student_name;
        if (key && !map.has(key)) map.set(key, fee);
      });
    return map;
  }, [inCategory]);
  const owingFor = useCallback(
    (student) => owing.get(student?.username) ?? owing.get(student?.name) ?? null,
    [owing],
  );

  // ---- Derived values ---------------------------------------------------
  const amount = Number(formData.amount);
  const hasAmount = formData.amount !== "" && Number.isFinite(amount) && amount > 0;
  const studentCount = students.length;
  const total = hasAmount ? amount * studentCount : 0;
  const reason = formData.reason.trim();
  const dueDate = isBlankDate(formData.due_date) ? "" : formData.due_date;

  const pickCategory = (item) => {
    setField("category", item);
    setCategoryError("");
  };
  const pickAmount = (value) => {
    setField("amount", String(value));
    setFieldValid("amount", true);
  };
  const pickReason = (text) => {
    setField("reason", text);
    setFieldValid("reason", true);
  };
  const pickDue = (value) => {
    setField("due_date", value);
    setFieldValid("due_date", true);
  };

  const validate = () => {
    const problems = [];
    if (studentCount === 0) problems.push(tr("Select at least one student."));
    if (!selectedCategory?.id) {
      setCategoryError(tr("Category is required"));
      problems.push(tr("Choose a category."));
    }
    if (!hasAmount) problems.push(tr("Enter an amount greater than zero."));
    else if (toCents(amount) > toCents(AMOUNT_MAX)) problems.push(tr("The amount can't exceed {{money}}.", { money: money(AMOUNT_MAX) }));
    if (reason.length < REASON_MIN || reason.length > REASON_MAX) {
      problems.push(tr("Write a reason of {{REASON_MIN}} to {{REASON_MAX}} characters.", { REASON_MIN, REASON_MAX }));
    }
    if (dueDate && (!DATE_PATTERN.test(dueDate) || !isValid.due_date)) {
      problems.push(tr("Enter the due date as YYYY-MM-DD, today or later, or leave it empty."));
    }
    if (problems.length === 0) rememberCategory(selectedCategory.id);
    return problems;
  };

  const feeFor = (student) => ({
    student_id: student.id,
    reason,
    additionalfee_category_id: selectedCategory?.id,
    amount,
    // Left out: the API uses today plus the default due period setting.
    ...(dueDate && { due_date: dueDate }),
  });

  return {
    currency, money, categories, isFetching, defaultDue, lastCategoryId,
    formData, setField, categoryError, setCategoryError, schemas,
    onAmountValid, onReasonValid, onDateValid,
    selectedCategory, categoryTitle, categorySuggestions, amountSuggestions,
    reasonSuggestions, dueSuggestions, owingFor,
    amount, hasAmount, total, reason, dueDate, studentCount,
    pickCategory, pickAmount, pickReason, pickDue, validate, feeFor,
  };
}

/** One student: avatar, name, specialty · level, the charge and any open fee. */
export function BilledStudentRow({ student, form, className = "" }) {
  const existing = form.owingFor(student);
  return (
    <div className={`d-flex flex-column gap-1 p-2 ${className}`}>
      <div className="d-flex flex-row align-items-center gap-2">
        <ProfileAvatar
          src={[assetUrl(student.profile_picture), student.profile_picture_url]}
          initials={getInitials(student.first_name, student.last_name, student.name)}
          size="2rem"
          alt={student.name || ""}
        />
        <div className="d-flex flex-column overflow-hidden flex-grow-1">
          <span className="font-size-sm fw-semibold text-truncate">{student.name || "—"}</span>
          <span className="font-size-xs text-iron-500 text-truncate">
            {[student.specialty_name, student.level_name].filter(Boolean).join(" · ") || "—"}
          </span>
        </div>
        <span className="font-size-sm flex-shrink-0">
          {form.hasAmount ? form.money(form.amount) : "—"}
        </span>
      </div>
      {existing && (
        <span className="font-size-xs text-old-lace-600 text-end">
          Already owes a {form.categoryTitle} fee of {form.money(Number(existing.amount) || 0)}
        </span>
      )}
    </div>
  );
}

/** The "Fee" section: category, amount, optional due date and reason, with suggestions. */
export function BillingFeeFields({ form, amountLabel = "Amount" }) {
  const {
    currency, money, categories, isFetching, defaultDue, lastCategoryId,
    formData, setField, categoryError, setCategoryError, schemas,
    onAmountValid, onReasonValid, onDateValid, selectedCategory,
    categorySuggestions, amountSuggestions, reasonSuggestions, dueSuggestions,
    amount, hasAmount, total, reason, dueDate, studentCount,
    pickCategory, pickAmount, pickReason, pickDue,
  } = form;

  const defaultDueLabel = defaultDue.date
    ? `${format(new Date(`${defaultDue.date}T00:00:00`), "dd MMM yyyy")} (${plural(defaultDue.days, "day")}, the default in Settings)`
    : "the default due period in Settings";

  return (
    <section className="d-flex flex-column gap-2">
      <span className={SECTION_HEADING_CLASS}><T>Fee</T></span>

      <div className="d-flex flex-column gap-1">
        <label htmlFor="category" className="font-size-sm"><T>Category</T></label>
        <CustomDropdown
          className="h-auto"
          data={categories}
          displayKey={["title"]}
          valueKey={["id"]}
          isLoading={isFetching}
          direction="down"
          onSelect={(_, item) => pickCategory(item)}
          onError={setCategoryError}
          error={categoryError}
          errorMessage={tr("Category is required")}
          showFeedback={false}
          placeholder={tr("Select a category")}
          value={selectedCategory}
        />
        {categorySuggestions.length > 0 && (
          <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Suggested categories")}>
            {categorySuggestions.map((item) => {
              const active = selectedCategory?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => pickCategory(item)}
                  className={chipClassName(active)}
                >
                  {item.title}
                  {item.id === lastCategoryId && (
                    <span className="font-size-xs opacity-75">(last used)</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="d-flex flex-column gap-1">
        <label htmlFor="amount" className="font-size-sm">{amountLabel}</label>
        <InputGroup
          className="h-auto"
          onChange={(value) => setField("amount", value)}
          onValidationChange={onAmountValid}
          value={formData.amount}
          step="0.01"
          type="number"
          validationSchema={schemas.amount}
          InputGroupText={currency}
          placeholder={tr("Enter amount")}
        />
        {amountSuggestions.length > 0 && (
          <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Suggested amounts")}>
            {amountSuggestions.map((value) => {
              const active = hasAmount && toCents(amount) === toCents(value);
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => pickAmount(value)}
                  className={chipClassName(active)}
                >
                  {money(value)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="d-flex flex-column gap-1">
        <label htmlFor="due_date" className="font-size-sm">
          <T>Due Date</T> <span className="text-iron-400">(optional)</span>
        </label>
        <DateInput
          className="h-auto"
          id="due_date"
          optional
          value={formData.due_date}
          validationSchema={schemas.date}
          onChange={(value) => setField("due_date", value || "")}
          onValidationChange={onDateValid}
        />
        <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label={tr("Suggested due dates")}>
          <button
            type="button"
            aria-pressed={!dueDate}
            onClick={() => pickDue("")}
            className={chipClassName(!dueDate)}
          >
            <T>Default</T>
          </button>
          {dueSuggestions.map((option) => {
            const active = dueDate === option.value;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => pickDue(option.value)}
                className={chipClassName(active)}
              >
                {option.label}
                <span className="font-size-xs opacity-75">
                  · {format(new Date(`${option.value}T00:00:00`), "dd MMM")}
                </span>
              </button>
            );
          })}
        </div>
        {!dueDate && (
          <span className="font-size-xs text-iron-500">
            Left empty, the fee is due on {defaultDueLabel}.
          </span>
        )}
      </div>

      <div className="d-flex flex-column gap-1">
        <label htmlFor="reason" className="font-size-sm"><T>Reason</T></label>
        <TextAreaInput
          className="h-auto"
          rows={3}
          placeholder={tr("Write a short reason for the charge")}
          onChange={(value) => setField("reason", value)}
          onValidationChange={onReasonValid}
          validationSchema={schemas.reason}
          value={formData.reason}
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

      <div className="d-flex flex-row align-items-center justify-content-between border-top pt-2 font-size-sm">
        <span className="text-iron-500">
          {hasAmount && studentCount > 1
            ? `${money(amount)} × ${plural(studentCount, "student")}`
            : tr("Total")}
        </span>
        <span className="fw-semibold">{money(total)}</span>
      </div>
    </section>
  );
}
