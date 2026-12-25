import { useReverseAdditionalFeeTransaction } from "../../hooks/additionalFee/useReverseAdditionalFeeTransaction";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function ReverseTransaction({ rowData, handleClose }) {
  const transactionId = rowData.id;
  const { mutate:reverseTransaction, isPending } = useReverseAdditionalFeeTransaction(handleClose, transactionId);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Reverse Transaction"));

  const handleReverseTransaction = async () => {
    clearFormError();
    reverseTransaction(transactionId, { onError: handleServerError });
  };
  return (
    <>
          <div className="w-100">
            <h4 className="fw-semibold"><T>Are you Absolutely sure ?</T></h4>
            <p className="my-3" style={{ fontSize: "0.85rem" }}>
              <T>This action cannot be undone. This will Permanently delete This
              account and remove this account data from our servers</T>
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
                  <T>Cancel</T>
                </Button>
                <Button
                  className="w-50"
                  onClick={() => {
                    handleReverseTransaction();
                  }}
                  loading={isPending}
                >
                  <T>Yes, Delete</T>
                </Button>
              </div>
            </div>
          </div>
    </>
  );
}
export default ReverseTransaction;
