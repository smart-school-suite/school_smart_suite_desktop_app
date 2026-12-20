import { useDeleteResitTimetableMutation } from "../../Slices/Asynslices/deleteSlice";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
function DeleteTimetable({ handleClose, row_id: examId }) {
  const { formError, errorBannerRef, setClientError, clearFormError } =
    useFormError("Failed To Delete Timetable");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteResitTimetable] = useDeleteResitTimetableMutation();
  const handleDeleteTimetable = async () => {
    try {
      await deleteResitTimetable(examId).unwrap();
      handleClose();
      setIsDeleting(false);
      toast.custom(
        <ToastSuccess
          title={"Delete Successfull ✅"}
          description={"The Exam time table has been deleted successfully "}
        />
      );
    } catch (e) {
      setIsDeleting(false);
      setClientError("Delete Failed ❌", "❌ Something went wrong! The Exam time table delete failed due to an error. Please try again later.");
    }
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
            onClick={() => {
              handleClose();
            }}
          >
            <T>Cancel</T>
          </Button>
          <Button onClick={handleDeleteTimetable} loading={isDeleting}><T>Delete Time</T></Button>
        </div>
      </div>
    </>
  );
}
export default DeleteTimetable;
