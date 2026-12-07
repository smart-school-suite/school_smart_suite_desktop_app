import { useDeleteResitFeeTransactionMutation } from "../../Slices/Asynslices/deleteSlice";
import { useState } from "react";
import { SingleSpinner } from "../../components/Spinners";
import Button from "../../components/Buttons/Button";
function DeleteTransaction({ row_id: transactionId, handleClose }) {
  const [feedback, setFeedback] = useState({
    message: "",
    type: null,
    loading: false,
  });
  const [deleteResitFeeTransaction] = useDeleteResitFeeTransactionMutation();

  const handleDeleteTuitionFeeTransaction = async () => {
    setFeedback({ message: "", type: null, loading: true });
    try {
      await deleteResitFeeTransaction(transactionId).unwrap();
      setFeedback({
        message: "Delete Tuition Fee Transactions",
        type: "success",
        loading: false,
      });
    } catch (e) {
      setFeedback({
        message: "Oops, Couldn't Delete Tuition Fee Transaction",
        type: "error",
        loading: false,
      });
    }
  };
  return (
    <>
      {feedback.loading ? (
        <SingleSpinner />
      ) : !feedback.message ? (
        <div className="w-100">
          <h4 className="fw-semibold">Are you absolutely sure?</h4>
          <p className="my-3" style={{ fontSize: "0.85rem" }}>
            This action cannot be undone. This will permanently delete this
            account and remove this account data from our servers.
          </p>
          <div className="mt-4 d-flex justify-content-end gap-2">
            <Button
              variant="soft"
              onClick={() => {
                handleClose();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleDeleteTuitionFeeTransaction}>
              Continue
            </Button>
          </div>
        </div>
      ) : (
        <div className="w-100">
          {feedback.message && (
            <div
              className={`alert ${
                feedback.type === "error" ? "alert-warning" : "alert-success"
              } font-size-sm`}
            >
              {feedback.message}
            </div>
          )}
          <div className="mt-4 d-flex justify-content-end gap-2">
            <Button variant="soft" onClick={handleClose}>
              Close
            </Button>
            {feedback.type === "error" && (
              <Button onClick={handleDeleteTuitionFeeTransaction}>
                Try Again
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
export default DeleteTransaction;
