import { useSelector } from "react-redux";
import Button, { CloseButton } from "../../components/Buttons/Button";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { useFormError } from "../../hooks/form/useFormError";
import { assetUrl } from "../../utils/assets";
import { formatMoney } from "../../utils/finance/additionalFeePayment";
import T, { tr } from "../../i18n/T";

/**
 * One layout for the reverse and delete modals of fee transactions (resit
 * and registration fees), single and bulk: the payments involved, then in
 * plain words what will happen.
 *
 * Both actions take the money off the fee and recompute its status from
 * what is left (paid, partially paid or unpaid). Reversing also tells the
 * student their payment was reversed; deleting removes the record quietly,
 * for payments entered by mistake.
 *
 * feeNoun names the fee in the copy ("resit", "registration fee"); describe
 * gives each row's second line. balanceSynced={false} is for fees whose
 * delete leaves the paid amount unchanged (tuition and additional fees).
 */

const MAX_ROWS = 6;
const methodLabel = (value) =>
  value ? String(value).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "—";

function TransactionRow({ transaction, money, bordered, describe }) {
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
          {[describe(transaction), methodLabel(transaction.payment_method)]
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
    title: (single) => (single ? tr("Reverse Payment") : tr("Reverse Payments")),
    confirm: (single) => (single ? tr("Reverse Payment") : tr("Reverse Payments")),
    get error() { return tr("Failed To Reverse Payment"); },
    consequences: (single, fee) => [
      single
        ? tr("The amount is taken off the {{fee}}, which goes back to unpaid or partially paid.", { fee })
        : tr("The amounts are taken off their {{fee}}s, which go back to unpaid or partially paid.", { fee }),
      tr("{{value}} notified that the payment was reversed.", { value: single ? tr("The student is") : tr("Each student is") }),
      tr("The transaction is removed and can't be restored. To take the money again, record a new payment."),
    ],
  },
  delete: {
    title: (single) => (single ? tr("Delete Transaction") : tr("Delete Transactions")),
    confirm: (single) => (single ? tr("Delete Transaction") : tr("Delete Transactions")),
    get error() { return tr("Failed To Delete Transaction"); },
    consequences: (single, fee, balanceSynced = true) => [
      balanceSynced
        ? single
          ? tr("The record is removed and the {{fee}}'s balance and status are recalculated from the payments left.", { fee })
          : tr("The records are removed and each {{fee}}'s balance and status are recalculated from the payments left.", { fee })
        : single
          ? tr("Only the record is removed: the amount already counted as paid on the {{fee}} stays as it is. To take the money off the {{fee}}, reverse the payment instead.", { fee })
          : tr("Only the records are removed: the amounts already counted as paid on the {{fee}}s stay as they are. To take the money off the {{fee}}s, reverse the payments instead.", { fee }),
      tr("No notification is sent. Use this for payments entered by mistake; to undo a real payment, reverse it."),
      tr("This can't be undone."),
    ],
  },
};

const defaultDescribe = (transaction) =>
  transaction.course_code || transaction.course_title || transaction.school_year || transaction.level_name;

export default function FeeTransactionModal({
  action,
  transactions,
  onConfirm,
  isPending,
  handleClose,
  feeNoun = "fee",
  describe = defaultDescribe,
  balanceSynced = true,
}) {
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
                <T>Total</T> <span className="fw-semibold text-body">{money(total)}</span>
              </span>
            </div>
          )}
          {list.length === 0 && (
            <span className="p-2 font-size-sm text-iron-500"><T>No transactions selected.</T></span>
          )}
          {shown.map((transaction, index) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              money={money}
              describe={describe}
              bordered={index < shown.length - 1 || list.length > MAX_ROWS}
            />
          ))}
          {list.length > MAX_ROWS && (
            <span className="p-2 font-size-xs text-iron-500">
              and {list.length - MAX_ROWS} more
            </span>
          )}
        </div>
        <span className="font-size-sm fw-semibold"><T>What happens</T></span>
        <ul className="d-flex flex-column gap-1 font-size-sm m-0 ps-3">
          {copy.consequences(single, feeNoun, balanceSynced).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <div className="border-top p-2 d-flex flex-row align-items-center gap-2">
        <Button variant="secondary" className="w-50" onClick={handleClose}>
          <T>Cancel</T>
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
