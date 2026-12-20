import { Icon } from "@iconify/react";
import { NumberInput } from "../../../../components/FormComponents/InputComponents";
import T, { tr } from "../../../../i18n/T";
function CourseDailyFrequency({ handleClose }) {
  return (
    <>
      <div className="d-flex flex-column gap-3">
        <div className="d-flex flex-row align-items-center justify-content-between w-100">
          <span className="m-0"><T>Course Daily Frequency</T></span>
          <span
            className="m-0"
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div className="d-flex flex-column gap-2">
          <div className="d-flex flex-row align-items-center gap-2">
            <div className="w-50">
              <label htmlFor="minFrequency" className="font-size-sm">
                <T>Min Frequency</T>
              </label>
              <NumberInput placeholder={tr("Enter Min Frequency")} />
            </div>
            <div className="w-50">
              <label htmlFor="maxPeriods" className="font-size-sm">
                <T>Max Frequency</T>
              </label>
              <NumberInput placeholder={tr("Enter Max Frequency")} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
export default CourseDailyFrequency;
