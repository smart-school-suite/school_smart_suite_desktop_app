import { useReverseResitFeeTransactionMutation } from "../../Slices/Asynslices/deleteSlice";
import { SingleSpinner } from "../../components/Spinners";
import { useState } from "react";
import Button from "../../components/Buttons/Button";
function ReverseTransaction({ row_id:transactionId, handleClose }){
      const [feedback, setFeedback] = useState({
        message: "",
        type: null,
        loading: false,
      });
      const [reverseResitFeeTransaction] =
      useReverseResitFeeTransactionMutation();
    
      const handleReverseTransaction = async () => {
        setFeedback({ message: "", type: null, loading: true });
        try {
          await reverseResitFeeTransaction(transactionId).unwrap();
          setFeedback({
            message: "Transaction Reversed Successfully",
            type: "success",
            loading: false,
          });
        } catch (e) {
          setFeedback({
            message: "Oops, Couldn't Reverse Transaction",
            type: "error",
            loading: false,
          });
        }
      };
  return(
    <>
           {feedback.loading ? (
        <SingleSpinner />
      ) : !feedback.message ? (
        <div className="w-100">
          <h4 className="fw-semibold">Are you absolutely sure?</h4>
          <p className="my-3" style={{ fontSize: "0.85rem" }}>
            This action cannot be undone. This will permanently delete this
            account and remove this account data from our servers.
            {transactionId}
          </p>
          <div className="alert alert-warning">
            This will permanently delete this account and remove this account
            data from our servers.s
          </div>
          <div className="mt-4 d-flex justify-content-end gap-2">
            <Button
              variant="soft"
              onClick={() => {
                handleClose();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleReverseTransaction}>
              Reverse Transaction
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
              <Button onClick={handleReverseTransaction}>
                Try Again
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  )
}
export default ReverseTransaction;