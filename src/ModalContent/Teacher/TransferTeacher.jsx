import { ArrowRightLeft } from "lucide-react";
import { useState } from "react";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetTeacherBranches } from "../../hooks/teacher/useGetTeacherBranches";
import { useTransferTeacher } from "../../hooks/teacher/useTransferTeacher";
import T, { tr } from "../../i18n/T";

/** Moves a teacher to another branch of the same school. */
function TransferTeacher({ rowData, handleClose }) {
  const [branchId, setBranchId] = useState(null);
  const { data, isLoading, error } = useGetTeacherBranches(rowData?.id);
  const { mutate, isPending } = useTransferTeacher(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(
    tr("Failed To Transfer Teacher"),
  );
  const branches = data?.data?.transfer_branches ?? [];

  const choose = (id) => {
    clearFormError();
    setBranchId(id);
  };

  return (
    <ConfirmDialog
      title={tr("Transfer teacher")}
      icon={ArrowRightLeft}
      description={tr(
        "{{name}} leaves this branch and starts in the one you choose, with the same levels and qualifications.",
        { name: rowData?.name || tr("This teacher") },
      )}
      confirmLabel={tr("Transfer")}
      cancelLabel={tr("Cancel")}
      onConfirm={() => {
        clearFormError();
        mutate({ teacherId: rowData.id, branchId }, { onError: handleServerError });
      }}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
      confirmDisabled={!branchId}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    >
      {isLoading ? (
        <RectangleSkeleton width="100%" height="5rem" />
      ) : error ? (
        <span className="text-red-700"><T>Unable to load the branches.</T></span>
      ) : branches.length === 0 ? (
        <span className="border rounded-3 p-2 text-iron-500">
          <T>Your school has no other branch this teacher could move to.</T>
        </span>
      ) : (
        <>
          <fieldset className="d-flex flex-column gap-1 m-0 p-0 border-0">
            <legend className="font-size-xs fw-medium text-iron-500 m-0"><T>Move to</T></legend>
            {branches.map((branch) => (
              <label
                key={branch.id}
                className={`border rounded-3 p-2 d-flex flex-row align-items-center gap-2 pointer-cursor ${
                  branchId === branch.id ? "primary-background-50 color-primary" : ""
                }`}
              >
                <input
                  type="radio"
                  name="transfer-branch"
                  checked={branchId === branch.id}
                  onChange={() => choose(branch.id)}
                />
                {branch.name}
              </label>
            ))}
          </fieldset>
          <span className="font-size-xs text-iron-500">
            <T>Their account needs an activation in the new branch before they can open it.</T>
          </span>
        </>
      )}
    </ConfirmDialog>
  );
}

export default TransferTeacher;
