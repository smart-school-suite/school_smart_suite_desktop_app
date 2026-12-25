import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useBulkDeactivateHall } from "../../hooks/hall/useBulkDeactivateHall";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function BulkDeactivateHall({ handleClose, resetAll, rowData, bulkData }) {
  const selectedHalls = rowData?.selectedHalls ?? bulkData ?? [];
  const { mutate: bulkDeactivateHall, isPending } = useBulkDeactivateHall(handleClose, resetAll);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Deactivate Halls"));
  const formattedData = selectedHalls.map((items) => ({
    hall_id: items.id,
  }));
  const hallLabel =
    selectedHalls.length === 1
      ? "the selected hall"
      : tr("the {{selectedHallsCount}} selected halls", { selectedHallsCount: selectedHalls.length });
  const handleBulkDeactivate = () => {
    clearFormError();
    bulkDeactivateHall({ hallIds: formattedData }, { onError: handleServerError });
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
                <T>Deactivate Halls</T>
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
            This will mark {hallLabel} as unavailable. They will no longer be offered when scheduling timetables and exams until reactivated.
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
                handleBulkDeactivate();
              }}
              loading={isPending}
            >
              <T>Yes, Deactivate</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default BulkDeactivateHall;
