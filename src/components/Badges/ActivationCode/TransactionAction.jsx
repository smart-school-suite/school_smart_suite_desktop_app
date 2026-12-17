import { Icon } from "@iconify/react";
import DrawerAction from "./DrawerAction";
import ActivationCodeTransactionDetails from "../../../DrawerContent/ActivationCode/ActivationCodeTransactionDetails";

function TransactionAction(props) {
  return (
    <div className="d-flex flex-row gap-2 align-items-center justify-content-center h-100">
      <DrawerAction
        component={ActivationCodeTransactionDetails}
        title="Transaction Details"
        rowData={props.data}
      >
        <Icon icon="solar:eye-linear" width="16" height="16" />
      </DrawerAction>
    </div>
  );
}
export default TransactionAction;
