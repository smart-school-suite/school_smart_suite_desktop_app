import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useBulkDeleteHall } from "../../hooks/hall/useBulkDeleteHall";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T from "../../i18n/T";
function BulkDeleteHall({ handleClose, resetAll, rowData, bulkData }) {
  const selectedHalls = rowData?.selectedHalls ?? bulkData ?? [];
  const { mutate: bulkDeleteHall, isPending } = useBulkDeleteHall(handleClose, resetAll);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError("Failed To Delete Halls");
  const formattedData = selectedHalls.map((items) => ({
    hall_id: items.id,
  }));
  const hallLabel =
    selectedHalls.length === 1
      ? "the selected hall"
      : `the ${selectedHalls.length} selected halls`;
  const handleBulkDelete = () => {
    clearFormError();
    bulkDeleteHall({ hallIds: formattedData }, { onError: handleServerError });
  };
  return (
    <>
      <div className="w-100">
        <div
          className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
          style={{ height: "6dvh", background: "#f9f9f9" }}
        >
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="font-size-sm fw-semibold">
                <T>Delete Halls</T>
              </span>
            </div>
            <CloseButton onClick={() => handleClose()} />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="px-1 d-flex flex-column gap-2 font-size-sm pt-3">
          <span className="fw-semibold"><T>Are you Absolutely sure ?</T></span>
          <p>
            This action cannot be undone. This will permanently delete {hallLabel} and remove their data, including hall type assignments, from our servers.
          </p>
        </div>

        <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
            <Button variant="secondary" className="w-50" onClick={handleClose}>
              <T>Cancel</T>
            </Button>
            <Button
              className="w-50"
              onClick={() => {
                handleBulkDelete();
              }}
              loading={isPending}
            >
              <T>Yes, Delete All</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default BulkDeleteHall;
