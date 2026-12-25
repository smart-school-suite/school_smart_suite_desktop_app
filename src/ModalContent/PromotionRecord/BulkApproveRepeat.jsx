import { RotateCcw } from "lucide-react";
import PromotionRecordBulkConfirm from "./PromotionRecordBulkConfirm";
import { tr } from "../../i18n/T";

function BulkApproveRepeat(props) {
  return (
    <PromotionRecordBulkConfirm
      {...props}
      action="repeat"
      title={tr("Approve Repeats")}
      icon={RotateCcw}
      description={tr("Each student stays in their current specialty and level for another year. This decision is final.")}
      confirmLabel={tr("Repeat")}
      errorTitle={tr("Failed To Approve Repeats")}
    />
  );
}
export default BulkApproveRepeat;
