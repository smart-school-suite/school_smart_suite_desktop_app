import { LayerArrowUp } from "lucide-react";
import PromotionRecordBulkConfirm from "./PromotionRecordBulkConfirm";
import { tr } from "../../i18n/T";

function BulkApprovePromotion(props) {
  return (
    <PromotionRecordBulkConfirm
      {...props}
      action="promote"
      title={tr("Approve Promotions")}
      icon={LayerArrowUp}
      description={tr("Each student moves to the same specialty at the next level and is billed for it. This decision is final.")}
      confirmLabel={tr("Promote")}
      errorTitle={tr("Failed To Approve Promotions")}
    />
  );
}
export default BulkApprovePromotion;
