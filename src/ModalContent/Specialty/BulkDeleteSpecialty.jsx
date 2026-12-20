import { useBulkDeleteSpecialty } from "../../hooks/specialty/useBulkDeleteSpecialties";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
function BulkDeleteSpecialty({ handleClose, bulkData, resetAll }){
    const { mutate:bulkDeleteSpecialty, isPending } = useBulkDeleteSpecialty({ handleClose, resetAll });
    const { formError, errorBannerRef, handleServerError, clearFormError } =
      useFormError("Failed To Bulk Delete Specialty");
    const formattedData = bulkData.map((items) => ({ specialty_id:items.id }))
    const handleBulkDeleteSpecialty = () => {
         clearFormError();
         bulkDeleteSpecialty({ specialtyIds:formattedData }, { onError: handleServerError })
    }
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
          <div className="d-flex flex-row align-items-center gap-2 w-100">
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
              onClick={() => {
                handleBulkDeleteSpecialty();
              }}
              loading={isPending}
            >
              <T>Yes, Delete All</T>
            </Button>
          </div>
        </div>
      </div>
         </>
     )
}
export default BulkDeleteSpecialty;