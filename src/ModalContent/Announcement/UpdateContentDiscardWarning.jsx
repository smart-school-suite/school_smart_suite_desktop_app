import { TriangleAlert } from "lucide-react";
import { useDispatch } from "react-redux";
import { resetUpdateContent } from "../../Slices/announcement/announcementSlice";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { tr } from "../../i18n/T";

/** Closing the edit-content drawer with unsaved changes: keep editing, or discard them. */
function UpdateContentDiscardWarning({ handleClose, rowData }) {
  const { handleCloseDrawer } = rowData;
  const dispatch = useDispatch();

  const handleDiscard = () => {
    handleClose();
    handleCloseDrawer();
    dispatch(resetUpdateContent());
  };

  return (
    <ConfirmDialog
      icon={TriangleAlert}
      tone="danger"
      title={tr("Discard your changes?")}
      description={tr("Your edits to this announcement haven't been saved. Discard them, or keep editing and save.")}
      confirmLabel={tr("Discard changes")}
      cancelLabel={tr("Keep editing")}
      onConfirm={handleDiscard}
      onCancel={handleClose}
    />
  );
}
export default UpdateContentDiscardWarning;
