import { useDeleteSchoolEvent } from "../../hooks/schoolEvent/useDeleteSchoolEvent";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
function DeleteEvent({ rowData, handleClose }){
  const { id:schoolEventId } = rowData;
  const { mutate:deleteSchoolEvent, isPending } = useDeleteSchoolEvent(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError("Failed To Delete Event");
  const handleDeleteSchoolEvent = () => {
      clearFormError();
      deleteSchoolEvent(schoolEventId, { onError: handleServerError });
  }
  return(
    <>
          <div className="w-100">
            <h4 className="fw-semibold"><T>Are you Absolutely sure ?</T></h4>
            <p className="my-3" style={{ fontSize: "0.85rem" }}>
              <T>This action cannot be undone. This will permanently delete this
              school event, its images and its likes, and invitees will no
              longer see it.</T>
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
                    handleDeleteSchoolEvent();
                  }}
                  loading={isPending}
                >
                  <T>Yes, Delete</T>
                </Button>
              </div>
            </div>
          </div>
    </>
  ) 
}
export default DeleteEvent;