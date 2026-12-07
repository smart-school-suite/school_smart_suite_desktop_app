import { useBulkDeleteAdditionalFeeTransaction } from "../../hooks/additionalFee/useBulkDeleteAdditionalFeeTransaction";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
function BulkDeleteAdditionalFeeTransaction({
  handleClose,
  resetAll,
  bulkData,
}) {
  const formattedData = bulkData.map((items) => ({ transaction_id: items.id }));
  const { mutate: deleteTransaction, isPending } =
    useBulkDeleteAdditionalFeeTransaction(handleClose, resetAll);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError("Failed To Bulk Delete Additional Fee Transaction");
  const handleDeleteTransaction = () => {
    clearFormError();
    deleteTransaction({ transactionIds: formattedData }, { onError: handleServerError });
  };
  return (
    <>
      <div className="w-100">
        <h4 className="fw-semibold">Are you Absolutely sure ?</h4>
        <p className="my-3" style={{ fontSize: "0.85rem" }}>
          This action cannot be undone. This will Permanently delete This
          account and remove this account data from our servers
        </p>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="mt-4">
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
            <Button variant="soft" className="w-50" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              className="w-50"
              onClick={() => {
                handleDeleteTransaction();
              }}
              loading={isPending}
            >
              Yes, Delete
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default BulkDeleteAdditionalFeeTransaction;
