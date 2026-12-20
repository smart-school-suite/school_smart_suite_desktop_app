import { useDispatch } from "react-redux";
import { resetUpdateContent } from "../../Slices/announcement/announcementSlice";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T from "../../i18n/T";
function UpdateContentDiscardWarning({ handleClose, rowData }) {
  const { handleCloseDrawer } = rowData;
  const dispatch = useDispatch();
  const handleContinue = () => {
    handleClose();
  };
  const handleDiscard = () => {
    (handleClose(), handleCloseDrawer(), dispatch(resetUpdateContent()));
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
                <T>Dont Loose Progress</T>
              </span>
            </div>
            <CloseButton onClick={() => handleClose()} />
          </div>
        </div>
        <div className="px-1 d-flex flex-column gap-2 font-size-sm pt-3">
          <span className="fw-semibold"><T>Are you Absolutely sure ?</T></span>
          <p>
            <T>This action cannot be undone. This will Permanently delete This
            account and remove this account data from our servers</T>
          </p>
        </div>
        <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
            <Button variant="secondary" className="w-50" onClick={() => handleDiscard()}>
              <T>Discard</T>
            </Button>
            <Button
              className="w-50"
              onClick={() => {
                handleContinue();
              }}
            >
              <T>Yes, Continue</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default UpdateContentDiscardWarning;