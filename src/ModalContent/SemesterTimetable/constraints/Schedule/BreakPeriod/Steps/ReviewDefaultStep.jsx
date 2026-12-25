import { useSelector, useDispatch } from "react-redux";
import { Icon } from "@iconify/react";
import { daysOfWeek } from "../../../../../../data/data";
import toast from "react-hot-toast";
import ToastSuccess from "../../../../../../components/Toast/ToastSuccess";
import VerticalDashedLine from "../../../../../../components/DashedLine/VerticalDashedLine";
import { parse, format, differenceInMinutes } from "date-fns";
import Button from "../../../../../../components/Buttons/Button";
import T, { tr } from "../../../../../../i18n/T";
function ReviewDefaultStep({
  handleClose,
  nextStep,
  previousStep,
  fullStep,
  currentStep,
}) {
  const breakPeriodState = useSelector(
    (state) => state.semesterTimetable.hard_constraints.break_period,
  );
  const operationalPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.operational_period,
  );
  const opDays = operationalPeriod.operational_days;
  const dispatch = useDispatch();

  // Helper: Safely format standard "HH:mm" strings to readable "h:mm a"
  const formatTimeToAmPm = (timeString) => {
    if (!timeString) return "N/A";
    try {
      const parsedDate = parse(timeString, "HH:mm", new Date());
      return format(parsedDate, "h:mm a");
    } catch (error) {
      return timeString;
    }
  };

  // Helper: Computes the precise minute delta for the break slot summary text
  const calculateBreakDurationText = (start, end) => {
    if (!start || !end) return "0 Min";
    try {
      const referenceDate = new Date();
      const startTime = parse(start, "HH:mm", referenceDate);
      const endTime = parse(end, "HH:mm", referenceDate);
      
      const totalMinutes = differenceInMinutes(endTime, startTime);
      if (totalMinutes <= 0 || isNaN(totalMinutes)) return "0 Min";

      return `${totalMinutes} Min`;
    } catch (error) {
      return "0 Min";
    }
  };

  return (
    <>
      <div className="d-flex flex-column gap-2">
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="fw-semibold"><T>Review Default Schedule</T></span>
          <span
            onClick={() => {
              handleClose();
            }}
            style={{ cursor: "pointer" }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div
          className="scroll-bar-sm pe-1 height-auto overflow-x-hidden overflow-y-scroll overflow-y-auto d-flex flex-column gap-2"
          style={{ maxHeight: "55dvh" }}
        >
          <div className="d-flex flex-column gap-3">
            <div className="font-size-sm d-flex flex-row align-items-center justify-content-between">
              <p style={{ width: "500px" }}>
                <T>Here's how the break period will be applied across your
                operating days.</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
            </div>
            <div className="card font-size-sm rounded-4 p-2 d-flex flex-column gap-2 text-capitalize">
              <div className="d-flex flex-row align-items-center justify-content-between">
                <span className="fw-semibold"><T>Break Policy Summary</T></span>
              </div>
              <div className="d-flex flex-row align-items-end justify-content-between">
                <div className="d-flex flex-column gap-2 justify-content-center ">
                  <span className="fw-semibold">
                    {formatTimeToAmPm(breakPeriodState?.start_time?.value)}
                  </span>
                  <div
                    style={{ height: "4rem" }}
                    className="d-flex flex-row align-items-center gap-2 justify-content-center"
                  >
                    <VerticalDashedLine thickness={1} />
                    <span className="fw-semibold text-muted font-size-xs">
                      {calculateBreakDurationText(
                        breakPeriodState?.start_time?.value,
                        breakPeriodState?.end_time?.value,
                      )}
                    </span>
                  </div>
                  <span className="fw-semibold">
                    {formatTimeToAmPm(breakPeriodState?.end_time?.value)}
                  </span>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold"><T>Current Policy</T></span>
              </div>
              <div className="d-flex flex-column font-size-sm">
                <ul>
                  <li><T>All operating days use the same break period</T></li>
                  <li><T>Students receive a consistent lunch schedule</T></li>
                  <li>
                    <T>The timetable generator will reserve this time automatically</T>
                  </li>
                </ul>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div className="d-flex flex-column gap-1 font-size-sm">
                <span>
                  <T>Some schools use different break policies for specific days.</T>
                </span>
                <span><T>For example:</T></span>
              </div>
              <div className="d-flex flex-column font-size-sm">
                <ul>
                  <li><T>No break on certain days</T></li>
                  <li><T>Different break times on Fridays</T></li>
                  <li><T>Special schedules for selected days</T></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="d-flex flex-column">
          <p className="font-size-sm fw-medium"><T>Do Any Days Need Exceptions?</T></p>
          <div className="d-flex flex-row align-items-center w-100 gap-4">
            <button
              className="d-flex flex-row align-items-center justify-content-between w-100 border-none bg-transparent"
              onClick={() => {
                handleClose();
                toast.custom(
                  <ToastSuccess
                    title={tr("Configuration Successfully Completed")}
                    description={
                      tr("Configuration has been successfully completed.")
                    }
                  />,
                );
              }}
            >
              <div className="d-flex flex-column font-size-sm text-start">
                <span className="fw-semibold">
                  <T>All Days Follow This Schedule</T>
                </span>
                <span>
                  <T>Use the same break period across all operating days.</T>
                </span>
              </div>
              <div>
                <Icon
                  icon="tabler:circle-check-filled"
                  width={24}
                  height={24}
                  className="green-color"
                />
              </div>
            </button>
            <button
              className="d-flex flex-row align-items-center justify-content-between w-100 border-none bg-transparent"
              onClick={nextStep}
            >
              <div className="d-flex flex-column font-size-sm text-start">
                <span className="fw-semibold"><T>Some Days Are Different</T></span>
                <span>
                  <T>Configure days without breaks or days with custom break
                  periods.</T>
                </span>
              </div>
              <div>
                <div
                  style={{ height: "2rem", width: "2rem" }}
                  className="border-none rounded-circle d-flex align-items-center justify-content-center bg-light"
                >
                  <Icon icon="tabler:arrow-right" />
                </div>
              </div>
            </button>
          </div>
        </div>
        <div className="w-100 d-flex flex-row align-items-center justify-content-between">
          <div className="d-flex flex-column gap-1">
            <Button variant="ghost" onClick={previousStep}>
              <span>
                <Icon icon="material-symbols:arrow-back-rounded" />
              </span>
              <span><T>Back</T></span>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default ReviewDefaultStep;