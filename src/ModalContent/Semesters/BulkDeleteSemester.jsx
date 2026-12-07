import { useBulkDeleteSchoolSemesters } from "../../hooks/schoolSemester/useBulkDeleteSchoolSemesters";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
function BulkDeleteSemester({ handleClose, bulkData, resetAll }) {
  const { mutate: deleteSchoolSemester, isPending } =
    useBulkDeleteSchoolSemesters(handleClose, resetAll);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError("Failed To Bulk Delete Semester");
  const formattedData = bulkData.map((items) => ({
    school_semester_id: items.id,
  }));
  const handleDeleteAllSemester = () => {
    clearFormError();
    deleteSchoolSemester({ schoolSemesterIds: formattedData }, { onError: handleServerError });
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
            className="w-50"
            onClick={() => {
              handleClose();
            }}
          >
            Cancel
          </Button>
          <Button className="w-50" onClick={handleDeleteAllSemester} loading={isPending}>Yes, Delete</Button>
        </div>
      </div>
    </>
  );
}
export default BulkDeleteSemester;
