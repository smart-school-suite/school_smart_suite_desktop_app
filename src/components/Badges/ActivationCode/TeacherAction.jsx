import { Icon } from "@iconify/react";
import CustomTooltip from "../../Tooltips/Tooltip";
import DrawerTrigger from "../../drawer/DrawerTrigger";
import ActivateTeacherAccount from "../../../DrawerContent/ActivationCode/ActivateTeacherAccount";
import { DRAWER_SIZE } from "@/constants/ui";
import { tr } from "../../../i18n/T";
function TeacherAction(props) {
  return (
    <div className="d-flex flex-row gap-2 align-items-center justify-content-center h-100">
      <DrawerTrigger
        drawerChildren={ActivateTeacherAccount}
        drawerData={props.data}
        title={tr("Activate Teacher Account")}
        placement="right"
        size={DRAWER_SIZE.MD}
        closeOnOutsideClick={false}
      >
        <CustomTooltip tooltipText={tr("Activate Teacher Account")} placement="bottom">
          <span style={{ lineHeight: 0, cursor: "pointer" }}>
            <Icon icon="material-symbols-light:rocket-outline-rounded" width="22" height="22" />
          </span>
        </CustomTooltip>
      </DrawerTrigger>
    </div>
  );
}
export default TeacherAction;
