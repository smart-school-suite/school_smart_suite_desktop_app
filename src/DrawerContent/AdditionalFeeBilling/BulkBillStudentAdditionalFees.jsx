import { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { addDays, endOfMonth, format, isBefore, startOfDay } from "date-fns";
import { useGetAdditionalFeeCategory } from "../../hooks/additionalFee/useGetAdditionalFeeCategories";
import { useGetAdditionalFees } from "../../hooks/additionalFee/useGetAdditionalFees";
import { useBulkBillStudentAdditionalFee } from "../../hooks/additionalFee/useBulkBillStudentAdditionalFee";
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
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { assetUrl } from "../../utils/assets";
import {
  SECTION_HEADING_CLASS,
  chipClassName,
  formatMoney,
  toCents,
} from "../../utils/finance/additionalFeePayment";

/*
 * Same layout and spacing as the pay and update drawers:
 *   gap-3  between sections, gap-2 between items, gap-1 inside a field.
 *
 * Suggestions come from the school's own billing history (the additional
 * fees list): the amounts and reasons used most for the chosen category,
 * and the category billed last. The due date is optional: left empty, the
 * API makes the fee due after the default due period in Settings.
 */

const LAST_CATEGORY_KEY = "sss:additional-fee:last-category";
const AMOUNT_MAX = 999999.99;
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

function BulkBillStudentAdditionalFee({ handleClose, drawerData }) {
  const { selectedStudents, resetAll } = drawerData ?? {};
  const students = useMemo(() => selectedStudents ?? [], [selectedStudents]);
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(value, currency);

  const { data: category, isFetching } = useGetAdditionalFeeCategory();
  const { data: billed } = useGetAdditionalFees();
  const defaultDue = useDefaultDueDate();
  const categories = useMemo(() => category?.data ?? [], [category]);
  const history = useMemo(() => {
    const rows = Array.isArray(billed?.data) ? billed.data : [];
    // Newest first, so ties and "recent reasons" favour what was billed last.
    return [...rows].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  }, [billed]);

  const lastCategoryId = useMemo(readLastCategory, []);
  const [formData, setFormData] = useState({
    amount: "",
    reason: "",
    due_date: "",
    category: null,
  });
  const [isValid, setIsValid] = useState({ amount: false, reason: false, due_date: true });
  const [categoryError, setCategoryError] = useState("");

  const { mutate: billStudents, isPending } = useBulkBillStudentAdditionalFee(handleClose, resetAll);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError("Failed To Bulk Bill Student Additional Fee");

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
  const onReasonValid = useCallback((v) => setFieldValid("reason", v), [setFieldValid]);
  const onDateValid = useCallback((v) => setFieldValid("due_date", v), [setFieldValid]);

  const amountSchema = useMemo(
    () =>
      numberSchema({
        min: 0.01,
        max: AMOUNT_MAX,
        required: true,
        messages: {
          required: "Amount is required",
          min: "Amount must be greater than zero",
          max: `Amount must not exceed ${formatMoney(AMOUNT_MAX, currency)}`,
        },
      }),
    [currency],
  );
  const reasonSchema = useMemo(
    () =>
      textareaSchema({
        min: REASON_MIN,
        max: REASON_MAX,
        required: true,
        messages: {
          required: "Reason is required",
          min: `Reason must be at least ${REASON_MIN} characters long`,
          max: `Reason must not exceed ${REASON_MAX} characters`,
        },
      }),
    [],
  );
  const dateSchema = useMemo(
    () => dateValidationSchema({ required: false, futureOrToday: true }),
    [],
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
      ? `${categoryTitle} fee for ${format(new Date(), "MMMM yyyy")}`
      : "";
    return [...new Set([...used, template].filter(Boolean))].slice(0, 3);
  }, [inCategory, categoryTitle]);

  const today = startOfDay(new Date());
  const dueSuggestions = (() => {
    const options = [7, 14, 30].map((days) => ({
      key: `d${days}`,
      label: `In ${days} days`,
      value: toIso(addDays(today, days)),
    }));
    const monthEnd = endOfMonth(today);
    if (!isBefore(monthEnd, today)) {
      options.push({ key: "eom", label: "End of month", value: toIso(monthEnd) });
    }
    return options.filter(
      (option, index, all) => all.findIndex((o) => o.value === option.value) === index,
    );
  })();

  // Students who already owe a fee in the chosen category.
  const owing = useMemo(() => {
    if (!categoryTitle) return new Map();
    const map = new Map();
    inCategory
      .filter((fee) => OPEN_STATUSES.has(fee.status))
      .forEach((fee) => {
        const key = fee.username || fee.student_name;
        if (key && !map.has(key)) map.set(key, fee);
      });
    return map;
  }, [inCategory, categoryTitle]);
  const owingFor = (student) =>
    owing.get(student.username) ?? owing.get(student.name) ?? null;
  const owingCount = students.filter((s) => owingFor(s)).length;

  // ---- Derived values ---------------------------------------------------
  const amount = Number(formData.amount);
  const hasAmount = formData.amount !== "" && Number.isFinite(amount) && amount > 0;
  const total = hasAmount ? amount * students.length : 0;
  const reason = formData.reason.trim();
  const dueDate = isBlankDate(formData.due_date) ? "" : formData.due_date;
  const studentCount = students.length;
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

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

  const handleSubmit = () => {
    const problems = [];
    if (studentCount === 0) problems.push("Select at least one student.");
    if (!selectedCategory?.id) {
      setCategoryError("Category is required");
      problems.push("Choose a category.");
    }
    if (!hasAmount) problems.push("Enter an amount greater than zero.");
    else if (toCents(amount) > toCents(AMOUNT_MAX)) problems.push(`The amount can't exceed ${money(AMOUNT_MAX)}.`);
    if (reason.length < REASON_MIN || reason.length > REASON_MAX) {
      problems.push(`Write a reason of ${REASON_MIN} to ${REASON_MAX} characters.`);
    }
    if (dueDate && (!DATE_PATTERN.test(dueDate) || !isValid.due_date)) {
      problems.push("Enter the due date as YYYY-MM-DD, today or later, or leave it empty.");
    }
    if (problems.length > 0) {
      setClientError("Check The Billing Details", problems);
      return;
    }
    clearFormError();
    rememberCategory(selectedCategory.id);
    billStudents(
      {
        fee_details: students.map((student) => ({
          student_id: student.id,
          reason,
          additionalfee_category_id: selectedCategory.id,
          amount,
          // Left out: the API uses today plus the default due period setting.
          ...(dueDate && { due_date: dueDate }),
        })),
      },
      { onError: handleServerError },
    );
  };

  const defaultDueLabel = defaultDue.date
    ? `${format(new Date(`${defaultDue.date}T00:00:00`), "dd MMM yyyy")} (${plural(defaultDue.days, "day")}, the default in Settings)`
    : "the default due period in Settings";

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
            <span className={SECTION_HEADING_CLASS}>Billing</span>
            <div className="border rounded-3 d-flex flex-column">
              <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom font-size-sm">
                <span>{plural(studentCount, "student")}</span>
                <span className="text-iron-500">
                  Total <span className="fw-semibold text-body">{money(total)}</span>
                </span>
              </div>
              {studentCount === 0 && (
                <span className="p-2 font-size-sm text-iron-500">No students selected.</span>
              )}
              <div className="overflow-auto" style={{ maxHeight: "15rem" }}>
                {students.map((student, index) => {
                  const existing = owingFor(student);
                  return (
                    <div
                      key={student.id}
                      className={`d-flex flex-column gap-1 p-2 ${index < studentCount - 1 ? "border-bottom" : ""}`}
                    >
                      <div className="d-flex flex-row align-items-center gap-2">
                        <ProfileAvatar
                          src={[assetUrl(student.profile_picture), student.profile_picture_url]}
                          initials={getInitials(student.first_name, student.last_name, student.name)}
                          size="2rem"
                          alt={student.name || ""}
                        />
                        <div className="d-flex flex-column overflow-hidden flex-grow-1">
                          <span className="font-size-sm fw-semibold text-truncate">
                            {student.name || "—"}
                          </span>
                          <span className="font-size-xs text-iron-500 text-truncate">
                            {[student.specialty_name, student.level_name].filter(Boolean).join(" · ") || "—"}
                          </span>
                        </div>
                        <span className="font-size-sm flex-shrink-0">
                          {hasAmount ? money(amount) : "—"}
                        </span>
                      </div>
                      {existing && (
                        <span className="font-size-xs text-old-lace-600 text-end">
                          Already owes a {categoryTitle} fee of {money(Number(existing.amount) || 0)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            {owingCount > 0 && (
              <div className="bg-old-lace-50 text-old-lace-600 rounded-3 p-2 font-size-sm">
                {plural(owingCount, "student")} already {owingCount === 1 ? "owes" : "owe"} a{" "}
                {categoryTitle} fee. Billing adds a second charge; deselect{" "}
                {owingCount === 1 ? "that student" : "those students"} if that isn&apos;t intended.
              </div>
            )}
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}>Fee</span>

            <div className="d-flex flex-column gap-1">
              <label htmlFor="category" className="font-size-sm">
                Category
              </label>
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
                errorMessage="Category is required"
                showFeedback={false}
                placeholder="Select a category"
                value={selectedCategory}
              />
              {categorySuggestions.length > 0 && (
                <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label="Suggested categories">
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
              <label htmlFor="amount" className="font-size-sm">
                Amount <span className="text-iron-400">(per student)</span>
              </label>
              <InputGroup
                className="h-auto"
                onChange={(value) => setField("amount", value)}
                onValidationChange={onAmountValid}
                value={formData.amount}
                step="0.01"
                type="number"
                validationSchema={amountSchema}
                InputGroupText={currency}
                placeholder="Enter amount"
              />
              {amountSuggestions.length > 0 && (
                <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label="Suggested amounts">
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
                Due Date <span className="text-iron-400">(optional)</span>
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
              <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label="Suggested due dates">
                <button
                  type="button"
                  aria-pressed={!dueDate}
                  onClick={() => pickDue("")}
                  className={chipClassName(!dueDate)}
                >
                  Default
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
              <label htmlFor="reason" className="font-size-sm">
                Reason
              </label>
              <TextAreaInput
                className="h-auto"
                rows={3}
                placeholder="Write a short reason for the charge"
                onChange={(value) => setField("reason", value)}
                onValidationChange={onReasonValid}
                validationSchema={reasonSchema}
                value={formData.reason}
              />
              {reasonSuggestions.length > 0 && (
                <div className="d-flex flex-row flex-wrap gap-1" role="group" aria-label="Suggested reasons">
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
                {hasAmount
                  ? `${money(amount)} × ${plural(studentCount, "student")}`
                  : "Total"}
              </span>
              <span className="fw-semibold">{money(total)}</span>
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
            <Button onClick={handleSubmit} loading={isPending} disabled={studentCount === 0}>
              {studentCount > 0 ? `Bill ${plural(studentCount, "Student")}` : "Bill Students"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default BulkBillStudentAdditionalFee;
