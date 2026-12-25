import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useBulkDeactivateDepartment } from "../../hooks/department/useBulkDeactivateDepartment";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function BulkDeactivateDepartment({ handleClose, rowData, resetAll }) {
  const { selectedDepartments } = rowData;
  const { mutate: deactivateDepartment, isPending } =
    useBulkDeactivateDepartment(handleClose, resetAll);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Deactivate Department"));
  const formattedData = selectedDepartments.map((items) => ({
    department_id: items.id,
  }));
  const handleBulkDeactivate = () => {
    clearFormError();
    deactivateDepartment(
      { departmentIds: formattedData },
      { onError: handleServerError },
    );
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
                <T>Deactivate Department</T>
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
            <T>This action cannot be undone. This will Permanently delete This
            account and remove this account data from our servers</T>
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
export default BulkDeactivateDepartment;
