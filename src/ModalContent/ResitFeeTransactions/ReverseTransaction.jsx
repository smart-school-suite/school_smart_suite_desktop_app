import { useReverseResitFeeTransactionMutation } from "../../Slices/Asynslices/deleteSlice";
import { SingleSpinner } from "../../components/Spinners";
import { useState } from "react";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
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
            message: tr("Transaction Reversed Successfully"),
            type: "success",
            loading: false,
          });
        } catch (e) {
          setFeedback({
            message: tr("Oops, Couldn't Reverse Transaction"),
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
          <h4 className="fw-semibold"><T>Are you absolutely sure?</T></h4>
          <p className="my-3" style={{ fontSize: "0.85rem" }}>
            This action cannot be undone. This will permanently delete this
            account and remove this account data from our servers.
            {transactionId}
          </p>
          <div className="alert alert-warning">
            <T>This will permanently delete this account and remove this account
            data from our servers.s</T>
          </div>
          <div className="mt-4 d-flex justify-content-end gap-2">
            <Button
              variant="soft"
              onClick={() => {
                handleClose();
              }}
            >
              <T>Cancel</T>
            </Button>
            <Button onClick={handleReverseTransaction}>
              <T>Reverse Transaction</T>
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
              <T>Close</T>
            </Button>
            {feedback.type === "error" && (
              <Button onClick={handleReverseTransaction}>
                <T>Try Again</T>
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  )
}
export default ReverseTransaction;