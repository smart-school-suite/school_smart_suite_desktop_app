import { useBulkActivateGradeScaleCategory } from "../../hooks/gradeScale/useBulkActivateGradeScaleCategory";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T from "../../i18n/T";
function BulkActivateGradeScaleCategory({ rowData, handleClose }) {
  const { selectedGradeScales } = rowData;
  const { mutate: bulkActivate, isPending } =
    useBulkActivateGradeScaleCategory(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError("Failed To Bulk Activate Grade Scale Category");
  const handleBulkActivate = () => {
    const payload = {
      grade_scale_category_ids: selectedGradeScales.map((cat) => ({
        category_id: cat.id,
      })),
    };
    clearFormError();
    bulkActivate(payload, { onError: handleServerError });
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
                <T>Activate Grade Scale</T>
              </span>
            </div>
            <CloseButton onClick={() => handleClose()} />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mx-2 mt-2 mb-0"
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
                handleBulkActivate();
              }}
              loading={isPending}
            >
              <T>Yes, Activate All</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default BulkActivateGradeScaleCategory;
