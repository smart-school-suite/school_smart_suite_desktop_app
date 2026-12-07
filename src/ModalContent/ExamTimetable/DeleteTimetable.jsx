import { useDeleteTimetable } from "../../hooks/examTimetable/useDeleteTimetable";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
function DeleteTimetable({ handleClose, rowData }) {
  const { id: examId } = rowData;
  const { mutate: deleteTimetable, isPending: isDeleting } =
    useDeleteTimetable(examId);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError("Failed To Delete Timetable");
  const handleDeleteTimetable = () => {
    clearFormError();
    deleteTimetable(examId, { onError: handleServerError });
  };
  return (
    <>
      <div className="w-100">
        <h4 className="fw-semibold">Are you absolutely sure?</h4>
        <p className="my-3" style={{ fontSize: "0.85rem" }}>
          This action cannot be undone. This will permanently delete this
          account and remove this account data from our servers.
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
            onClick={() => {
              handleClose();
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleDeleteTimetable} loading={isDeleting}>Yes, Delete</Button>
        </div>
      </div>
    </>
  );
}
export default DeleteTimetable;
