import { Icon } from "@iconify/react";
import { NumberInput } from "../../../../components/FormComponents/InputComponents";
import T, { tr } from "../../../../i18n/T";
function TeacherDailyHour({ handleClose }) {
  return (
    <>
      <div className="d-flex flex-column gap-3">
        <div className="d-flex flex-row align-items-center justify-content-between w-100">
          <span className="m-0"><T>Teacher Daily Hour</T></span>
          <span
            className="m-0"
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div className="d-flex flex-column gap-3 modal-content-container px-2">
          <div className="d-flex flex-row align-items-center w-100 gap-2">
            <div className="d-flex flex-row align-items-center w-75 gap-2">
              <div className="w-50">
                <label htmlFor="DailyFreePeriod" className="font-size-sm">
                  <T>Min Hours</T>
                </label>
                <NumberInput placeholder={tr("Enter Min Daily Free Period")} />
              </div>
              <div className="w-50">
                <label htmlFor="DailyFreePeriod" className="font-size-sm">
                  <T>Max Hours</T>
                </label>
                <NumberInput placeholder={tr("Enter Max Daily Free Period")} />
              </div>
            </div>
          </div>
          <div className="d-flex flex-column gap-2">
            <label htmlFor="breakPeriodDaysException" className="font-size-sm">
              <T>Teacher Daily Hour Exception (optional)</T>
            </label>
            <div className="d-flex flex-column">
              <div className="d-flex flex-row gap-2">
                <div className="d-flex flex-row align-items-center gap-2 w-25">
                  <div>
                    <img
                      src="./images/user.png"
                      alt="user-image"
                      style={{
                        width: "2.5rem",
                        height: "2.5rem",
                      }}
                    />
                  </div>
                  <div className="d-flex flex-column">
                    <span className="font-size-sm fw-bold">
                      <T>Chongong Precious</T>
                    </span>
                    <span className="font-size-sm">@keron</span>
                  </div>
                </div>
                <div className="d-flex flex-row align-items-center w-75 gap-2">
                  <div className="w-50">
                    <label htmlFor="DailyFreePeriod" className="font-size-sm">
                      <T>Min Hours</T>
                    </label>
                    <NumberInput placeholder={tr("Enter Min Daily Free Period")} />
                  </div>
                  <div className="w-50">
                    <label htmlFor="DailyFreePeriod" className="font-size-sm">
                      <T>Max Hours</T>
                    </label>
                    <NumberInput placeholder={tr("Enter Max Daily Free Period")} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
export default TeacherDailyHour;
