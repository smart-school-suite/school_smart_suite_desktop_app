import { useSelector } from "react-redux";
import Button, { CloseButton } from "../../components/Buttons/Button";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { useFormError } from "../../hooks/form/useFormError";
import { assetUrl } from "../../utils/assets";
import { formatMoney } from "../../utils/finance/additionalFeePayment";

/**
 * One layout for the reverse and delete modals of resit fee transactions,
 * single and bulk: the payments involved, then in plain words what will happen.
 *
 * Both actions take the money off the resit and recompute its status from
 * what is left (paid, partially paid or unpaid). Reversing also tells the
 * student their payment was reversed; deleting removes the record quietly,
 * for payments entered by mistake.
 */

const MAX_ROWS = 6;
const methodLabel = (value) =>
  value ? String(value).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "—";

function TransactionRow({ transaction, money, bordered }) {
  return (
    <div className={`d-flex flex-row align-items-center gap-2 p-2 ${bordered ? "border-bottom" : ""}`}>
      <ProfileAvatar
        src={[assetUrl(transaction.profile_picture), transaction.profile_picture_url]}
        initials={getInitials(transaction.first_name, transaction.last_name, transaction.student_name)}
        size="2rem"
        alt={transaction.student_name || ""}
      />
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="font-size-sm fw-semibold text-truncate">
          {transaction.student_name || "—"}
        </span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[transaction.course_code || transaction.course_title, methodLabel(transaction.payment_method)]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
      <span className="font-size-sm fw-semibold flex-shrink-0">
        {money(Number(transaction.amount) || 0)}
      </span>
    </div>
  );
}

const COPY = {
  reverse: {
    title: (single) => (single ? "Reverse Payment" : "Reverse Payments"),
    confirm: (single) => (single ? "Reverse Payment" : "Reverse Payments"),
    error: "Failed To Reverse Resit Fee Payment",
    consequences: (single) => [
      `${single ? "The amount is" : "The amounts are"} taken off the resit fee, and the resit goes back to unpaid or partially paid.`,
      `${single ? "The student is" : "Each student is"} notified that the payment was reversed.`,
      "The transaction is removed and can't be restored. To take the money again, record a new payment.",
    ],
  },
  delete: {
    title: (single) => (single ? "Delete Transaction" : "Delete Transactions"),
    confirm: (single) => (single ? "Delete Transaction" : "Delete Transactions"),
    error: "Failed To Delete Resit Fee Transaction",
    consequences: (single) => [
      `${single ? "The record is" : "The records are"} removed and the resit's balance and status are recalculated from the payments left.`,
      "No notification is sent. Use this for payments entered by mistake; to undo a real payment, reverse it.",
      "This can't be undone.",
    ],
  },
};

export default function ResitTransactionModal({ action, transactions, onConfirm, isPending, handleClose }) {
  const copy = COPY[action];
  const list = (transactions ?? []).filter(Boolean);
  const single = list.length === 1;
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(value, currency);
  const total = list.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const studentCount = new Set(list.map((t) => t.student_name)).size;
  const shown = list.slice(0, MAX_ROWS);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(copy.error);

  const handleConfirm = () => {
    clearFormError();
    onConfirm({ onError: handleServerError });
  };

  return (
    <div className="w-100 d-flex flex-column">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between"
        style={{ background: "#f9f9f9" }}
      >
        <span className="font-size-sm fw-semibold">{copy.title(single)}</span>
        <CloseButton onClick={() => handleClose()} />
      </div>
      <div className="d-flex flex-column gap-2 p-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-0"
        />
        <div className="border rounded-3 d-flex flex-column">
          {!single && (
            <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom font-size-sm">
              <span>
                {list.length} payments · {studentCount} {studentCount === 1 ? "student" : "students"}
              </span>
              <span className="text-iron-500">
                Total <span className="fw-semibold text-body">{money(total)}</span>
              </span>
            </div>
          )}
          {list.length === 0 && (
            <span className="p-2 font-size-sm text-iron-500">No transactions selected.</span>
          )}
          {shown.map((transaction, index) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              money={money}
              bordered={index < shown.length - 1 || list.length > MAX_ROWS}
            />
          ))}
          {list.length > MAX_ROWS && (
            <span className="p-2 font-size-xs text-iron-500">
              and {list.length - MAX_ROWS} more
            </span>
          )}
        </div>
        <span className="font-size-sm fw-semibold">What happens</span>
        <ul className="d-flex flex-column gap-1 font-size-sm m-0 ps-3">
          {copy.consequences(single).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <div className="border-top p-2 d-flex flex-row align-items-center gap-2">
        <Button variant="secondary" className="w-50" onClick={handleClose}>
          Cancel
        </Button>
        <Button
          danger
          className="w-50"
          onClick={handleConfirm}
          loading={isPending}
          disabled={list.length === 0}
        >
          {copy.confirm(single)}
        </Button>
      </div>
    </div>
  );
}
