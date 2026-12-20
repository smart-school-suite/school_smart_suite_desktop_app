import { useDeleteStudentResit } from "../../hooks/studentResit/useDeleteResit";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
function DeleteResitFee({ handleClose, rowData }) {
  const { id: feeId } = rowData;
  const { mutate: deleteStudentResit, isPending } =
    useDeleteStudentResit(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError("Failed To Delete Resit Fee");
  const handleDeleteResitFee = () => {
    clearFormError();
    deleteStudentResit(feeId, { onError: handleServerError });
  };
  return (
    <>
      <div className="w-100">
        <h4 className="fw-semibold">
          <T>Are you absolutely sure about deleting admins?</T>
        </h4>
        <p className="my-3" style={{ fontSize: "0.85rem" }}>
          <T>This action cannot be undone. This will permanently delete this
          account and remove this account bulkData from our servers.</T>
        </p>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="mt-2 w-100 d-flex justify-content-end gap-2">
          <Button
            variant="soft"
            className="w-50"
            onClick={() => {
              handleClose();
            }}
          >
            <T>Cancel</T>
          </Button>
          <Button className="w-50" onClick={handleDeleteResitFee} loading={isPending}><T>Yes, Delete All</T></Button>
        </div>
      </div>
    </>
  );
}
export default DeleteResitFee;
