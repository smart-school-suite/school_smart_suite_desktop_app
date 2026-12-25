import { Icon } from "@iconify/react";
import RectangleSkeleton from "../../../../../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetSemesterTimetablePeriods } from "../../../../../../hooks/semesterTimetable/useSemesterTimetablePeriodDuration";
import { Fragment } from "react";
import { useSelector, useDispatch } from "react-redux";
import VerticalDashedLine from "../../../../../../components/DashedLine/VerticalDashedLine";
import { daysOfWeek } from "../../../../../../data/data";
import toast from "react-hot-toast";
import ToastSuccess from "../../../../../../components/Toast/ToastSuccess";
import Button from "../../../../../../components/Buttons/Button";
import T, { tr } from "../../../../../../i18n/T";
function ReviewStep({
  handleClose,
  nextStep,
  previousStep,
  fullStep,
  currentStep,
}) {
  const pDState = useSelector(
    (state) =>
      state.semesterTimetable.hard_constraints.schedule_period_duration_minutes,
  );
  const cPds = pDState.day_exceptions;
  const pD = pDState.duration_minutes;
  const operationalPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.operational_period,
  );
  const opDays = operationalPeriod.operational_days;
  const dispatch = useDispatch();
  const resolveDuration = (day) => {
    const eCpd = cPds.find((cPd) => cPd.day === day);
    if (eCpd) {
      return eCpd.duration_minutes;
    }
    return pD;
  };
  return (
    <>
      <div className="px-2 d-flex flex-column gap-3">
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="fw-semibold"><T>Review Period Duration Policy</T></span>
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
                <T>Review your period duration configuration before applying it to
                timetable generation.</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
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
                            {resolveDuration(opDay)} Minutes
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
                            {resolveDuration(dWeek?.label)} Minutes
                          </button>
                        </div>
                      </Fragment>
                    ))}
              </div>
            </div>
            <div className="d-flex flex-column gap-1">
              <span className="font-size-sm fw-semibold">
                <T>Custom Duration Summary</T>
              </span>
              <div className="d-flex flex-column gap-2">
                {cPds.length >= 1 &&
                  cPds.map((cPd, index) => (
                    <Fragment key={index}>
                      <div className="card p-2 rounded-4 d-flex flex-column gap-4 font-size-sm">
                        <div className="d-flex flex-row justify-content-between align-items-center">
                          <span className="fw-semibold text-capitalize">
                            {cPd.day}
                          </span>
                          <button
                            className="border-none  rounded-pill px-2 py-1"
                            style={{
                              fontSize: "0.7rem",
                              background: "#ffebd3",
                              color: "#ff690c",
                            }}
                          >
                            <T>Custom</T>
                          </button>
                        </div>
                        <div className="d-flex flex-row gap-2 align-items-center font-size-sm mt-auto">
                          <span className="fw-semibold">
                            {cPd?.duration_minutes} Minutes
                          </span>
                          {cPd.duration_minutes < pD ? (
                            <button
                              className="border-none d-flex flex-row align-items-center gap-1 rounded-pill px-2 py-1"
                              style={{
                                fontSize: "0.7rem",
                                background: "#ffdddd",
                                color: "#ff2323",
                              }}
                            >
                              <span style={{ lineHeight: 0 }}>
                                <Icon
                                  icon="ic:round-keyboard-double-arrow-down"
                                  width={16}
                                  height={16}
                                />
                              </span>
                              <span>{cPd?.duration_minutes - pD} Minutes</span>
                            </button>
                          ) : (
                            <button
                              className="border-none d-flex flex-row align-items-center gap-1 rounded-pill px-2 py-1"
                              style={{
                                fontSize: "0.7rem",
                                background: "#e3f5e3",
                                color: "#5cb85c",
                              }}
                            >
                              <span style={{ lineHeight: 0 }}>
                                <Icon
                                  icon="ic:round-keyboard-double-arrow-up"
                                  width={16}
                                  height={16}
                                />
                              </span>
                              <span>+{cPd?.duration_minutes - pD} Minutes</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </Fragment>
                  ))}
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>Scheduling Impact</T>
                </span>
              </div>
              <div>
                <div className="font-size-sm">
                  <ul className="d-flex flex-column gap-2">
                    <li><T>Most days will use 90-minute periods</T></li>
                    <li><T>Tuesday will contain fewer, longer lessons</T></li>
                    <li><T>Friday will contain more, shorter lessons</T></li>
                    <li>
                      <T>The timetable grid will automatically adapt to each
                      configured duration</T>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>Duration Policy Summary</T>
                </span>
              </div>
              <div className="d-flex flex-column gap-2 font-size-sm">
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span><T>Default Duration</T></span>
                  <span className="fw-semibold">90 Minutes</span>
                </div>
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span><T>Custom Duration Days</T></span>
                  <span className="fw-semibold">2</span>
                </div>
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span><T>Longest Duration</T></span>
                  <span className="fw-semibold">120 Minutes</span>
                </div>
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span><T>Shortest Duration</T></span>
                  <span className="fw-semibold">60 Minutes</span>
                </div>
              </div>
            </div>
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
          <div>
            <Button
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
              <T>Save Period Policy</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default ReviewStep;
