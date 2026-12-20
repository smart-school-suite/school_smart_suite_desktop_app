import { useDeleteAdditionalFeeTransaction } from "../../hooks/additionalFee/useDeleteAdditionalFeeTransaction";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
function DeleteTransaction({ rowData, handleClose }) {
  const { id:transactionId } = rowData;
  const { mutate:deleteTransaction, isPending } = useDeleteAdditionalFeeTransaction(handleClose)
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError("Failed To Delete Transaction");
  const handleDeleteTuitionFeeTransaction =  () => {
      clearFormError();
      deleteTransaction(transactionId, { onError: handleServerError });
  };
  return (
    <>
    <div className="w-100">
          <h4 className="fw-semibold"><T>Are you absolutely sure?</T></h4>
          <p className="my-3" style={{ fontSize: "0.85rem" }}>
            <T>This action cannot be undone. This will permanently delete this
            account and remove this account data from our servers.</T>
          </p>
          <FormErrorBanner
            ref={errorBannerRef}
            error={formError}
            onDismiss={clearFormError}
            className="mb-2"
          />
          <div className="mt-4 d-flex justify-content-end gap-2">
            <Button
              variant="soft"
              className="w-50"
              onClick={() => {
                handleClose();
              }}
            >
              <T>Cancel</T>
            </Button>
            <Button
              className="w-50"
              onClick={handleDeleteTuitionFeeTransaction}
              loading={isPending}
            >
              <T>Yes, Delete</T>
            </Button>
          </div>
        </div>
    </>
  );
}
export default DeleteTransaction;
