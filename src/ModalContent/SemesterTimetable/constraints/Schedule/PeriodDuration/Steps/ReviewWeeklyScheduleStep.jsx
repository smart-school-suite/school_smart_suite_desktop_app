import { Icon } from "@iconify/react";
import RectangleSkeleton from "../../../../../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetSemesterTimetablePeriods } from "../../../../../../hooks/semesterTimetable/useSemesterTimetablePeriodDuration";
import { Fragment } from "react";
import { useSelector, useDispatch } from "react-redux";
import VerticalDashedLine from "../../../../../../components/DashedLine/VerticalDashedLine";
import { daysOfWeek } from "../../../../../../data/data";
import toast from "react-hot-toast";
import Button from "../../../../../../components/Buttons/Button";
import ToastSuccess from "../../../../../../components/Toast/ToastSuccess";
import T, { tr } from "../../../../../../i18n/T";
function ReviewWeeklyScheduleStep({
  handleClose,
  nextStep,
  previousStep,
  fullStep,
  currentStep,
}) {
  const pD = useSelector(
    (state) =>
      state.semesterTimetable.hard_constraints.schedule_period_duration_minutes
        .duration_minutes,
  );
  const operationalPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.operational_period,
  );
  const opDays = operationalPeriod.operational_days;
  return (
    <>
      <div className="px-2 d-flex flex-column gap-3">
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="fw-semibold"><T>Review Weekly Schedule</T></span>
          <span
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div
          className="scroll-bar-sm pe-1 height-auto overflow-x-hidden overflow-y-scroll overflow-y-auto d-flex flex-column gap-2 pb-4"
          style={{ maxHeight: "55dvh" }}
        >
          <div className="d-flex flex-column gap-3">
            <div className="font-size-sm d-flex flex-row align-items-center justify-content-between">
              <p style={{ width: "450px" }}>
                <T>Review how the selected period duration applies across the week.</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-4 font-size-sm">
              <div>
                <span className="fw-semibold"><T>Default Period Duration</T></span>
              </div>
              <div className="d-flex flex-column gap-2 mt-auto">
                <span className="fw-semibold">{pD} Minutes</span>
                <div className="d-flex flex-row align-items-center gap-1">
                  <Icon
                    icon="material-symbols:info-outline-rounded"
                    width={16}
                    height={16}
                  />
                  <span>
                    <T>This duration currently applies to all operating days.</T>
                  </span>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2 font-size-sm">
              <span className="fw-semibold"><T>Weekly Grid</T></span>
              <div className="d-flex flex-column gap-3">
                {opDays.length >= 1
                  ? opDays.map((opDay, index) => (
                      <Fragment key={index}>
                        <div className="d-flex flex-row align-items-center justify-content-between">
                          <span>{opDay}</span>
                          <button className="border-none primary-background-100 color-primary rounded-pill px-2">
                            {pD} Minutes
                          </button>
                        </div>
                      </Fragment>
                    ))
                  : daysOfWeek.map((dWeek, index) => (
                      <Fragment key={index}>
                        <div className="d-flex flex-row align-items-center justify-content-between">
                          <span>{dWeek?.label}</span>
                          <button
                            className="border-none primary-background-100 color-primary rounded-pill px-2 py-1"
                            style={{ fontSize: "0.7rem" }}
                          >
                            {pD} Minutes
                          </button>
                        </div>
                      </Fragment>
                    ))}
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold"><T>Current Policy</T></span>
              </div>
              <div>
                <ul className="d-flex flex-column gap-2 font-size-sm">
                  <li> All days use {pD}-minute periods</li>
                  <li><T>The timetable structure is identical across the week</T></li>
                  <li><T>No custom durations configured</T></li>
                </ul>
              </div>
            </div>
            <div className="p-2 rounded-4 d-flex flex-column gap-2">
              <div className="d-flex flex-column gap-1 font-size-sm">
                <span className="fw-semibold">
                  <T>Do Any Days Use A Different Duration?</T>
                </span>
                <span>
                  <T>Some institutions use longer or shorter periods on specific
                  days.</T>
                </span>
                <span><T>For example:</T></span>
              </div>
              <div>
                <ul className="d-flex flex-column gap-2 font-size-sm">
                  <li><T>Extended practical sessions</T></li>
                  <li><T>Special academic days</T></li>
                  <li><T>Weekly activity schedules</T></li>
                </ul>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2 font-size-sm">
              <span className="fw-semibold"><T>Weekly Duration Analysis</T></span>
              <div className="d-flex flex-column gap-3">
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span><T>Default Duration</T></span>
                  <span className="fw-semibold">{pD} Minutes</span>
                </div>
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span><T>Operating Days</T></span>
                  <span className="fw-semibold">5</span>
                </div>
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span><T>Estimated Weekly Periods</T></span>
                  <span className="fw-semibold">30</span>
                </div>
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span><T>Custom Duration Days</T></span>
                  <span className="fw-semibold">0</span>
                </div>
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
                    title={tr("Configuration Successful")}
                    description={
                      tr("Configuration has been successfully completed.")
                    }
                  />,
                );
              }}
            >
              <div className="d-flex flex-column font-size-sm text-start">
                <span className="fw-semibold">
                  <T>All Days Use The Same Duration</T>
                </span>
                <span style={{ width: "250px" }}>
                  <T>Apply 90-minute periods across all operating days.</T>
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
                <span className="fw-semibold">
                  <T>Some Days Use Different Durations</T>
                </span>
                <span style={{ width: "250px" }}>
                  <T>Configure custom period durations for selected days.</T>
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
export default ReviewWeeklyScheduleStep;
