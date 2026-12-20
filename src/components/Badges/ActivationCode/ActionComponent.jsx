import { Icon } from "@iconify/react";
import { toast } from "react-hot-toast";
import ToastSuccess from "../../Toast/ToastSuccess";
import ToastWarning from "../../Toast/ToastWarning";
import DrawerAction from "./DrawerAction";
import ActivationCodeDetails from "../../../DrawerContent/ActivationCode/ActivationCodeDetails";
import { tr } from "../../../i18n/T";
function ActionComponent(props) {
  const handleCopy = async () => {
    const codeToCopy = props.data?.code;

    if (codeToCopy) {
      try {
        await navigator.clipboard.writeText(codeToCopy);
        toast.custom(
          <ToastSuccess
            title={tr("Code Copied")}
            description={tr("Activation code {{codeToCopy}} is now on your clipboard.", { codeToCopy })}
          />
        );
      } catch (err) {
        toast.custom(
          <ToastWarning
            title={tr("Copy Failed")}
            description={tr("We couldn't access your clipboard. Please try again or copy the code manually.")}
          />
        );
      }
    }
  };

  return (
    <div className="d-flex flex-row gap-2 align-items-center justify-content-center h-100">
      <span
        style={{ lineHeight: 0, cursor: "pointer" }}
        onClick={handleCopy}
        title={tr("Copy to clipboard")}
      >
        <Icon icon="solar:copy-linear" width="16" height="16" />
      </span>
      <DrawerAction
        component={ActivationCodeDetails}
        title={tr("Activation Code Details")}
        rowData={props.data}
      >
        <Icon icon="solar:eye-linear" width="16" height="16" />
      </DrawerAction>
    </div>
  );
}

export default ActionComponent;
