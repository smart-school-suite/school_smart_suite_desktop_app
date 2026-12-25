import { useMemo } from "react";
import { useSelector } from "react-redux";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import Button from "../../components/Buttons/Button";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetTuitionFeeTransactions } from "../../hooks/FeePayment/useGetTuitionFeeTransactions";
import { useGetAdditionalFeeTransactions } from "../../hooks/additionalFee/useGetAdditionalFeeTransactions";
import { useGetRegistrationFeeTransations } from "../../hooks/registrationFee/useGetRegistrationFeeTransations";
import { useGetResitTransactions } from "../../hooks/studentResit/useGetResitTransactions";
import { assetUrl } from "../../utils/assets";
import { SECTION_HEADING_CLASS, formatMoney } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate, methodLabel } from "./FeeTransactionDetails";
import T, { tr } from "../../i18n/T";

/*
 * One read-only drawer for a student's fee (tuition, registration,
 * additional or resit). The fee itself comes from the table row; its
 * payments come from that fee type's transactions list (already cached when
 * the transactions page has been opened), filtered to this fee.
 *
 * Spacing: gap-3 between sections, gap-2 between items, p-2 inside cards.
 */

const toNumber = (value) => Number(value) || 0;

function ProgressBar({ percent, settled }) {
  return (
    <div
      className="progress rounded-pill"
      style={{ height: "0.375rem" }}
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`progress-bar rounded-pill ${settled ? "bg-success" : "primary-background"}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function Payments({ payments, isLoading, money }) {
  if (isLoading) {
    return (
      <div className="border rounded-3 d-flex flex-column gap-2 p-2">
        {[0, 1].map((key) => (
          <RectangleSkeleton key={key} width="100%" height="2rem" />
        ))}
      </div>
    );
  }
  if (payments.length === 0) {
    return (
      <div className="border rounded-3 p-2 font-size-sm text-iron-500 text-center">
        <T>No payments recorded yet.</T>
      </div>
    );
  }
  return (
    <div className="border rounded-3 d-flex flex-column">
      {payments.map((payment, index) => (
        <div
          key={payment.id}
          className={`d-flex flex-row align-items-center justify-content-between gap-2 p-2 ${
            index < payments.length - 1 ? "border-bottom" : ""
          }`}
        >
          <div className="d-flex flex-column overflow-hidden">
            <span className="font-size-sm">{methodLabel(payment.payment_method)}</span>
            <span className="font-size-xs text-iron-500 text-truncate">
              {formatDate(payment.created_at)}
              {payment.transaction_id && (
                <span className="font-monospace"> · {payment.transaction_id}</span>
              )}
            </span>
          </div>
          <span className="font-size-sm fw-semibold flex-shrink-0">
            {money(payment.amount)}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * @param fee       the table row (student fields, profile picture, dates)
 * @param feeLabel  what the fee is ("Tuition fee", a category, a course...)
 * @param feeRows   [{ label, value }] describing the fee; empty values are hidden
 * @param amounts   { amount, paid, balance, status } of the fee
 * @param payments  { list, isLoading } of this fee's transactions
 */
export function FeeDetails({ fee, feeLabel, feeRows = [], amounts, payments, handleClose }) {
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(toNumber(value), currency);
  const f = fee ?? {};
  const total = toNumber(amounts.amount);
  const paid = toNumber(amounts.paid);
  const balance = amounts.balance === undefined || amounts.balance === null
    ? Math.max(total - paid, 0)
    : toNumber(amounts.balance);
  const settled = total > 0 && balance <= 0;
  const percent = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  const studentName = f.student_name || f.name;
  const place = [f.specialty_name, f.level_name].filter(Boolean).join(" · ");
  const rows = feeRows.filter((row) => row.value);

  return (
    <>
      <div className="drawer-content ps-2 pt-2">
        <div className="d-flex flex-column gap-3">
          <section className="border rounded-3 d-flex flex-column">
            <div className="d-flex flex-row align-items-center gap-2 p-2 border-bottom">
              <ProfileAvatar
                src={[assetUrl(f.profile_picture), f.profile_picture_url]}
                initials={getInitials(f.first_name, f.last_name, studentName)}
                size="2.25rem"
                alt={studentName || ""}
              />
              <div className="d-flex flex-column overflow-hidden flex-grow-1">
                <span className="font-size-sm fw-semibold text-truncate">{studentName || "—"}</span>
                <span className="font-size-xs text-iron-500 text-truncate">
                  {[f.username && `@${f.username}`, place].filter(Boolean).join(" · ") || "—"}
                </span>
              </div>
              {amounts.status && <Badge status={amounts.status} />}
            </div>
            <div className="d-flex flex-column gap-2 p-2">
              <div className="d-flex flex-row align-items-end justify-content-between gap-2">
                <div className="d-flex flex-column">
                  <span className="font-size-xs text-iron-500">
                    {settled ? tr("Fully paid") : tr("Balance")}
                  </span>
                  <span className="fs-4 fw-semibold lh-sm">
                    {money(settled ? total : balance)}
                  </span>
                </div>
                <span className="font-size-xs text-iron-500 text-end">
                  {money(paid)} of {money(total)}
                  <br />
                  {percent}% paid
                </span>
              </div>
              <ProgressBar percent={percent} settled={settled} />
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Fee</T></span>
            <div className="border rounded-3 d-flex flex-column">
              <div className="p-2 border-bottom font-size-sm fw-semibold">{feeLabel}</div>
              <div className="d-flex flex-column gap-2 p-2">
                {rows.map((row) => (
                  <Row key={row.label} label={row.label}>
                    {row.value}
                  </Row>
                ))}
                <Row label={tr("Amount")} strong>
                  {money(total)}
                </Row>
              </div>
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}>
              Payments
              {!payments.isLoading && payments.list.length > 0 && ` · ${payments.list.length}`}
            </span>
            <Payments payments={payments.list} isLoading={payments.isLoading} money={money} />
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Record</T></span>
            <div className="border rounded-3 d-flex flex-column gap-2 p-2">
              <Row label={tr("Created")}>{formatDate(f.created_at)}</Row>
              {f.updated_at && f.updated_at !== f.created_at && (
                <Row label={tr("Updated")}>{formatDate(f.updated_at)}</Row>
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

/**
 * This fee's payments, newest first. A transactions list that answers 404
 * (no transactions at all yet) simply means no payments.
 */
function usePaymentsFor(query, linkField, feeId) {
  const { data, isLoading, failureCount } = query;
  const list = useMemo(
    () =>
      (data?.data ?? [])
        .filter((transaction) => feeId && transaction[linkField] === feeId)
        .sort((a, b) => String(b.created_at ?? "").localeCompare(String(a.created_at ?? ""))),
    [data, linkField, feeId],
  );
  // Stop showing the skeleton after the first failed attempt: an empty
  // list is answered with a 404, and retries would only delay "no payments".
  return { list, isLoading: isLoading && failureCount === 0 };
}

export function TuitionFeeDetails({ drawerData, handleClose }) {
  const f = drawerData ?? {};
  const payments = usePaymentsFor(useGetTuitionFeeTransactions(), "tuition_id", f.id);
  const oneTime = /^one[\s_-]?time$/i.test(String(f.payment_format ?? ""));
  return (
    <FeeDetails
      fee={f}
      handleClose={handleClose}
      feeLabel={tr("Tuition fee")}
      feeRows={[
        { label: tr("Department"), value: f.department },
        { label: tr("Academic year"), value: f.school_year },
        { label: tr("Payment format"), value: f.payment_format ? (oneTime ? tr("One time") : tr("Installments")) : null },
      ]}
      amounts={{ amount: f.tuition_fee_total, paid: f.amount_paid, balance: f.amount_left, status: f.status }}
      payments={payments}
    />
  );
}

export function RegistrationFeeDetails({ drawerData, handleClose }) {
  const f = drawerData ?? {};
  const payments = usePaymentsFor(
    useGetRegistrationFeeTransations(),
    "registration_fee_id",
    f.id,
  );
  return (
    <FeeDetails
      fee={f}
      handleClose={handleClose}
      feeLabel={f.title || tr("Registration fee")}
      feeRows={[{ label: tr("Academic year"), value: f.school_year }]}
      amounts={{ amount: f.amount, paid: f.amount_paid, balance: f.balance, status: f.status }}
      payments={payments}
    />
  );
}

export function AdditionalFeeDetails({ drawerData, handleClose }) {
  const f = drawerData ?? {};
  const payments = usePaymentsFor(useGetAdditionalFeeTransactions(), "fee_id", f.id);
  return (
    <FeeDetails
      fee={f}
      handleClose={handleClose}
      feeLabel={f.category || tr("Additional fee")}
      feeRows={[
        { label: tr("Reason"), value: f.reason },
        { label: tr("Due date"), value: f.due_date ? formatDate(f.due_date, "dd MMM yyyy") : null },
      ]}
      amounts={{ amount: f.amount, paid: f.amount_paid, balance: f.balance, status: f.status }}
      payments={payments}
    />
  );
}

export function ResitFeeDetails({ drawerData, handleClose }) {
  const f = drawerData ?? {};
  const payments = usePaymentsFor(useGetResitTransactions(), "resit_id", f.id);
  return (
    <FeeDetails
      fee={f}
      handleClose={handleClose}
      feeLabel={[f.course_code, f.course_title].filter(Boolean).join(" · ") || tr("Resit fee")}
      feeRows={[
        {
          label: tr("Exam"),
          value:
            f.semester && !String(f.exam_name ?? "").toLowerCase().includes(String(f.semester).toLowerCase())
              ? [f.exam_name, f.semester].filter(Boolean).join(" · ")
              : f.exam_name,
        },
        { label: tr("Credit"), value: f.course_credit ? String(f.course_credit) : null },
        { label: tr("Attempts"), value: f.attempts ? String(f.attempts) : null },
        { label: tr("Academic year"), value: f.school_year },
      ]}
      amounts={{ amount: f.resit_fee, paid: f.amount_paid, balance: f.balance, status: f.payment_status }}
      payments={payments}
    />
  );
}
