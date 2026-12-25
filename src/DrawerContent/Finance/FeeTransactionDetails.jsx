import { format, isValid as isValidDate, parseISO } from "date-fns";
import { useSelector } from "react-redux";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import Button from "../../components/Buttons/Button";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import { paymentMethods } from "../../data/data";
import { assetUrl } from "../../utils/assets";
import { SECTION_HEADING_CLASS, formatMoney } from "../../utils/finance/additionalFeePayment";
import T, { tr } from "../../i18n/T";

/*
 * One read-only drawer for a fee payment (resit, additional or registration
 * fee). It reads the table row, which the lists refresh after every payment,
 * reversal or deletion, so there is no extra request and nothing to load.
 *
 * Same spacing as the payment drawers: gap-3 between sections, gap-2
 * between items, p-2 inside cards.
 */

export const formatDate = (value, pattern = "dd MMM yyyy, HH:mm") => {
  if (!value) return "—";
  const date = parseISO(String(value));
  return isValidDate(date) ? format(date, pattern) : String(value);
};

export const methodLabel = (value) =>
  paymentMethods.find((method) => method.value === value)?.label ??
  (value ? String(value).replace(/_/g, " ") : "—");

export function Row({ label, children, strong = false }) {
  return (
    <div className="d-flex flex-row align-items-start justify-content-between gap-2 font-size-sm">
      <span className="text-iron-500 flex-shrink-0">{label}</span>
      <span className={`text-end text-break ${strong ? "fw-semibold" : ""}`}>{children ?? "—"}</span>
    </div>
  );
}

/**
 * @param transaction  the table row
 * @param feeLabel     what was paid for ("Resit fee", ...)
 * @param feeRows      [{ label, value }] describing the fee (course, category, ...)
 * @param fee          { amount, paid, balance, status } of the fee after this payment
 */
export function FeeTransactionDetails({ transaction, feeLabel, feeRows = [], fee = {}, handleClose }) {
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) =>
    value === null || value === undefined || value === "" ? "—" : formatMoney(Number(value) || 0, currency);
  const t = transaction ?? {};
  const place = [t.specialty_name, t.level_name].filter(Boolean).join(" · ");

  return (
    <>
      <div className="drawer-content ps-2 pt-2">
        <div className="d-flex flex-column gap-3">
          <section className="d-flex flex-column align-items-center gap-1 border rounded-3 p-2 text-center">
            <span className="font-size-xs text-iron-500"><T>Amount paid</T></span>
            <span className="fs-4 fw-semibold">{money(t.amount)}</span>
            <span className="font-size-xs text-iron-500">
              {methodLabel(t.payment_method)} · {formatDate(t.created_at)}
            </span>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Paid by</T></span>
            <div className="border rounded-3 d-flex flex-row align-items-center gap-2 p-2">
              <ProfileAvatar
                src={[assetUrl(t.profile_picture), t.profile_picture_url]}
                initials={getInitials(t.first_name, t.last_name, t.student_name)}
                size="2.25rem"
                alt={t.student_name || ""}
              />
              <div className="d-flex flex-column overflow-hidden flex-grow-1">
                <span className="font-size-sm fw-semibold text-truncate">{t.student_name || "—"}</span>
                <span className="font-size-xs text-iron-500 text-truncate">
                  {[t.username && `@${t.username}`, place].filter(Boolean).join(" · ") || "—"}
                </span>
              </div>
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Paid towards</T></span>
            <div className="border rounded-3 d-flex flex-column">
              <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom">
                <span className="font-size-sm fw-semibold">{feeLabel}</span>
                {fee.status && <Badge status={fee.status} />}
              </div>
              {feeRows.some((row) => row.value) && (
                <div className="d-flex flex-column gap-2 p-2 border-bottom">
                  {feeRows
                    .filter((row) => row.value)
                    .map((row) => (
                      <Row key={row.label} label={row.label}>
                        {row.value}
                      </Row>
                    ))}
                </div>
              )}
              <div className="d-flex flex-column gap-2 p-2">
                <Row label={tr("Fee")}>{money(fee.amount)}</Row>
                <Row label={tr("Paid so far")}>{money(fee.paid)}</Row>
                <Row label={tr("Balance")} strong>
                  {money(fee.balance)}
                </Row>
              </div>
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Record</T></span>
            <div className="border rounded-3 d-flex flex-column gap-2 p-2">
              <Row label={tr("Transaction")}>
                <span className="font-monospace">{t.transaction_id || "—"}</span>
              </Row>
              <Row label={tr("Recorded")}>{formatDate(t.created_at)}</Row>
              {t.updated_at && t.updated_at !== t.created_at && (
                <Row label={tr("Updated")}>{formatDate(t.updated_at)}</Row>
              )}
            </div>
          </section>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-end p-2">
            <Button variant="ghost" onClick={() => handleClose?.()}>
              <T>Close</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export function ResitFeeTransactionDetails({ drawerData, handleClose }) {
  const t = drawerData ?? {};
  return (
    <FeeTransactionDetails
      transaction={t}
      handleClose={handleClose}
      feeLabel={tr("Resit fee")}
      feeRows={[
        { label: tr("Course"), value: [t.course_code, t.course_title].filter(Boolean).join(" · ") },
        { label: tr("Exam"), value: t.exam_name },
      ]}
      fee={{ amount: t.resit_fee, paid: t.amount_paid, balance: t.balance, status: t.payment_status }}
    />
  );
}

export function AdditionalFeeTransactionDetails({ drawerData, handleClose }) {
  const t = drawerData ?? {};
  return (
    <FeeTransactionDetails
      transaction={t}
      handleClose={handleClose}
      feeLabel={tr("Additional fee")}
      feeRows={[
        { label: tr("Category"), value: t.category },
        { label: tr("Reason"), value: t.reason },
        { label: tr("Due date"), value: t.due_date ? formatDate(t.due_date, "dd MMM yyyy") : null },
      ]}
      fee={{ amount: t.additional_fees, paid: t.amount_paid, balance: t.balance, status: t.fee_status }}
    />
  );
}

export function RegistrationFeeTransactionDetails({ drawerData, handleClose }) {
  const t = drawerData ?? {};
  return (
    <FeeTransactionDetails
      transaction={t}
      handleClose={handleClose}
      feeLabel={tr("Registration fee")}
      feeRows={[{ label: tr("Academic year"), value: t.school_year }]}
      fee={{ amount: t.registration_fee, paid: t.amount_paid, balance: t.balance, status: t.fee_status }}
    />
  );
}

export function TuitionFeeTransactionDetails({ drawerData, handleClose }) {
  const t = drawerData ?? {};
  return (
    <FeeTransactionDetails
      transaction={t}
      handleClose={handleClose}
      feeLabel={tr("Tuition fee")}
      feeRows={[
        { label: tr("Department"), value: t.department_name },
        { label: tr("Academic year"), value: t.school_year },
      ]}
      fee={{ amount: t.tuition_fee, paid: t.amount_paid, balance: t.balance, status: t.fee_status }}
    />
  );
}
