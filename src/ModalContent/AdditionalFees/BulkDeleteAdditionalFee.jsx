import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useBulkDeleteAdditionalFee } from "../../hooks/additionalFee/useBulkDeleteAdditionalFee";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import { formatMoney } from "../../utils/finance/additionalFeePayment";
import { DeleteConsequences, FeeRow, Notice, paidOn } from "./DeleteFeeParts";
import T, { tr } from "../../i18n/T";

/*
 * Fees with payments can't be deleted (the API refuses the whole batch), so
 * they are listed as kept and only the others are sent.
 */
function BulkDeleteAdditionalFee({ handleClose, resetAll, bulkData }) {
  const fees = useMemo(() => (Array.isArray(bulkData) ? bulkData : []), [bulkData]);
  const deletable = fees.filter((fee) => paidOn(fee) === 0);
  const kept = fees.length - deletable.length;
  const studentCount = new Set(deletable.map((fee) => fee.student_name)).size;
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(value, currency);
  const total = deletable.reduce((sum, fee) => sum + (Number(fee.amount) || 0), 0);
  const { mutate: deleteAdditionalFees, isPending } = useBulkDeleteAdditionalFee(
    handleClose,
    resetAll,
  );
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Delete Additional Fees"));
  const handleBulkDelete = () => {
    clearFormError();
    deleteAdditionalFees(
      { feeIds: deletable.map((fee) => ({ fee_id: fee.id })) },
      { onError: handleServerError },
    );
  };
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  return (
    <div className="w-100 d-flex flex-column">
      <div className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between" style={{ background: "#f9f9f9" }}>
        <span className="font-size-sm fw-semibold"><T>Delete Additional Fees</T></span>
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
          <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom font-size-sm">
            <span>
              {plural(deletable.length, "fee")} · {plural(studentCount, "student")}
            </span>
            <span className="text-iron-500">
              <T>Total</T> <span className="fw-semibold text-body">{money(total)}</span>
            </span>
          </div>
          <div className="overflow-auto" style={{ maxHeight: "16rem" }}>
            {fees.map((fee, index) => (
              <FeeRow
                key={fee.id}
                fee={fee}
                money={money}
                bordered={index < fees.length - 1}
                note={paidOn(fee) > 0 ? tr("{{money}} paid · kept", { money: money(paidOn(fee)) }) : ""}
              />
            ))}
          </div>
        </div>
        {kept > 0 && (
          <Notice>
            {plural(kept, "fee")} {kept === 1 ? "has" : "have"} payments recorded and will be kept.
            Reverse {kept === 1 ? "its" : "their"} payments in Additional Fee Transactions first to
            delete {kept === 1 ? "it" : "them"}.
          </Notice>
        )}
        {deletable.length > 0 && (
          <>
            <span className="font-size-sm fw-semibold"><T>What happens when you delete them</T></span>
            <DeleteConsequences count={deletable.length} />
          </>
        )}
      </div>
      <div className="border-top p-2 d-flex flex-row align-items-center gap-2">
        <Button variant="secondary" className="w-50" onClick={handleClose}>
          <T>Cancel</T>
        </Button>
        <Button
          danger
          className="w-50"
          onClick={handleBulkDelete}
          loading={isPending}
          disabled={deletable.length === 0}
        >
          {deletable.length === 0
            ? tr("Nothing To Delete")
            : `Delete ${plural(deletable.length, "Fee")}`}
        </Button>
      </div>
    </div>
  );
}
export default BulkDeleteAdditionalFee;
