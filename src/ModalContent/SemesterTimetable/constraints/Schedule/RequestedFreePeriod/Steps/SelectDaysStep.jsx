import { Icon } from "@iconify/react";
import { daysOfWeek } from "../../../../../../data/data";
import { Fragment } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addRequestedFreePeriodDays,
  removeRequestedFreePeriodDays,
} from "../../../../../../Slices/SemesterTimetable/semesterTimetableSlice";

import Button from "../../../../../../components/Buttons/Button";
import T from "../../../../../../i18n/T";
function SelectDaysStep({
  handleClose,
  nextStep,
  previousStep,
  fullStep,
  currentStep,
}) {
  const dispatch = useDispatch();
  const opDays = useSelector(
    (state) =>
      state.semesterTimetable.hard_constraints.operational_period
        .operational_days,
  );
  const rFDays = useSelector(
    (state) =>
      state.semesterTimetable.soft_constraints.requested_free_periods.days,
  );

  return (
    <>
      <div className="px-2 d-flex flex-column gap-4">
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="fw-semibold"><T>Select Days</T></span>
          <span
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div className="modal-content-container">
          <div className="d-flex flex-column gap-3">
            <div className="font-size-sm d-flex flex-row align-items-center justify-content-between">
              <p style={{ width: "500px" }}>
                <T>Choose the days where students should have intentional free
                periods.</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>What happens next?</T>
                </span>
              </div>
              <div className="d-flex flex-column font-size-sm">
                <ul>
                  <li>
                    <T>After selecting days, you'll define the exact times that
                    should remain unassigned.</T>
                  </li>
                </ul>
              </div>
            </div>
            <div className="d-flex flex-column gap-1">
              <span className="font-size-sm">
                <T>Only select days where students should have Free Period</T>
              </span>
              <div
                className="border w-100 p-2 rounded-3 d-flex flex-row align-items-center justify-content-start gap-2"
                style={{ height: "3rem" }}
              >
                {rFDays.map((day, index) => (
                  <Fragment key={index}>
                    <Button shape="pill"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        dispatch(
                          removeRequestedFreePeriodDays({
                            day: day,
                          }),
                        );
                      }}
                    >
                      <span className="text-capitalize">{day}</span>
                      <Icon icon="iconoir:cancel" width={20} height={20} />
                    </Button>
                  </Fragment>
                ))}
              </div>
              <div className="d-flex flex-row align-items-center gap-1 font-size-sm">
                <span>
                  <Icon icon="material-symbols:info-outline-rounded" />
                </span>
                <span><T>You can select multiple</T></span>
              </div>
            </div>
            <div className="d-flex flex-row flex-wrap gap-4 justify-content-center">
              {opDays.length >= 1
                ? opDays
                    .filter((items) => !rFDays.includes(items))
                    .map((items, index) => {
                      return (
                        <Fragment key={index}>
                          <Button shape="pill"
                            variant="secondary"
                            className="text-capitalize"
                            onClick={() => {
                              dispatch(
                                addRequestedFreePeriodDays({
                                  day: items,
                                }),
                              );
                            }}
                          >
                            {items}
                          </Button>
                        </Fragment>
                      );
                    })
                : daysOfWeek
                    .filter((items) => !rFDays.includes(items.value))
                    .map((items, index) => {
                      return (
                        <Fragment key={index}>
                          <Button shape="pill"
                            variant="secondary"
                            className="text-capitalize"
                            onClick={() => {
                              dispatch(
                                addRequestedFreePeriodDays({
                                  day: items.value,
                                }),
                              );
                            }}
                          >
                            {items.label}
                          </Button>
                        </Fragment>
                      );
                    })}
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
            <Button onClick={nextStep}>
              <T>Next Step</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default SelectDaysStep;
