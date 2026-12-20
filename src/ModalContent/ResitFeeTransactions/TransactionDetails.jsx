import { useFetchResitFeeTransactionDetialsQuery } from "../../Slices/Asynslices/fetchSlice";
import { SingleSpinner } from "../../components/Spinners";
import T from "../../i18n/T";
function TransactionDetails({ row_id: transactionId, handleClose }) {
  const {
    data: transactionDetails,
    isLoading,
    error,
  } = useFetchResitFeeTransactionDetialsQuery({
    transactionId: transactionId,
  });
  if (isLoading) {
    return <SingleSpinner />;
  }
  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between mb-3 px-2">
        <h5 className="fw-semibold"><T>Transation Details</T></h5>
        <button
          className="border-none text-white primary-background"
          onClick={() => {
            handleClose();
          }}
          style={{
            width: "2rem",
            height: "2rem",
            borderRadius: "2rem",
            fontSize: "0.75rem",
          }}
        >
          <span><T>IC</T></span>
        </button>
      </div>
      <div className="d-flex flex-row align-items-center gap-4">
        <div className="w-100 border-bottom">
          <div className="d-block">
            <p className="my-0">{transactionDetails.data.amount}</p>
            <span className="font-size-sm gainsboro-color">
              <T>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Aperiam,
              iure facilis. Officiis placea</T>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
export default TransactionDetails;
