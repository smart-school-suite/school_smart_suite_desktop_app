import { useSelector } from "react-redux";
import { useDeleteAdditionalFee } from "../../hooks/additionalFee/useDeleteAdditionalFee";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import { formatMoney } from "../../utils/finance/additionalFeePayment";
import { DeleteConsequences, FeeRow, Notice, paidOn } from "./DeleteFeeParts";
import T, { tr } from "../../i18n/T";

function DeleteAdditionalFees({ handleClose, rowData }) {
  const fee = rowData ?? {};
  const { id: additionalFeeId } = fee;
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(value, currency);
  const paid = paidOn(fee);
  const hasPayments = paid > 0;
  const { mutate: deleteAdditionalFee, isPending } = useDeleteAdditionalFee(
    handleClose,
    additionalFeeId,
  );
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Delete Additional Fee"));
  const handleDelete = () => {
    clearFormError();
    deleteAdditionalFee(additionalFeeId, { onError: handleServerError });
  };
  return (
    <div className="w-100 d-flex flex-column">
      <div className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between" style={{ background: "#f9f9f9" }}>
        <span className="font-size-sm fw-semibold"><T>Delete Additional Fee</T></span>
        <CloseButton onClick={() => handleClose()} />
      </div>
      <div className="d-flex flex-column gap-2 p-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-0"
        />
        <div className="border rounded-3">
          <FeeRow fee={fee} money={money} />
        </div>
        {hasPayments ? (
          <Notice>
            {money(paid)} has been paid towards this fee, so it can&apos;t be deleted. Reverse its
            payments in Additional Fee Transactions first, or update the fee instead.
          </Notice>
        ) : (
          <>
            <span className="font-size-sm fw-semibold"><T>What happens when you delete it</T></span>
            <DeleteConsequences count={1} />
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
          onClick={handleDelete}
          loading={isPending}
          disabled={hasPayments}
        >
          {hasPayments ? tr("Can't Delete") : tr("Delete Fee")}
        </Button>
      </div>
    </div>
  );
}
export default DeleteAdditionalFees;
