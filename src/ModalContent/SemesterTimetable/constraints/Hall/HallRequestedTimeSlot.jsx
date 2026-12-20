import { Icon } from "@iconify/react";
import T from "../../../../i18n/T";
function HallRequestedTimeSlot({handleClose}) {
  return (
    <>
      <div className="d-flex flex-column gap-3">
        <div className="d-flex flex-row align-items-center justify-content-between w-100">
          <span className="m-0"><T>Hall Requested Time Slot</T></span>
          <span
            className="m-0"
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
      </div>
    </>
  );
}
export default HallRequestedTimeSlot;
