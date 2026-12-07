import { useDispatch } from "react-redux";
import { resetUpdateContent } from "../../Slices/schoolEvent/schoolEventSlice";
import Button, { CloseButton } from "../../components/Buttons/Button";
// Confirms leaving the update school event content drawer with unsaved changes.
function UpdateEventDiscardWarning({ handleClose, rowData }) {
  const { handleCloseDrawer } = rowData;
  const dispatch = useDispatch();
  const handleDiscard = () => {
    handleClose();
    handleCloseDrawer();
    dispatch(resetUpdateContent());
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
                Dont Loose Progress
              </span>
            </div>
            <CloseButton onClick={() => handleClose()} />
          </div>
        </div>
        <div className="px-1 d-flex flex-column gap-2 font-size-sm pt-3">
          <span className="fw-semibold">Discard Your Changes?</span>
          <p>
            You have unsaved changes to this school event. Discarding them
            keeps the event as it was.
          </p>
        </div>
        <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
            <Button variant="secondary" className="w-50" onClick={() => handleDiscard()}>
              Discard
            </Button>
            <Button className="w-50" onClick={() => handleClose()}>
              Keep Editing
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default UpdateEventDiscardWarning;
