import { Icon } from "@iconify/react";
import { daysOfWeek } from "../../../../../../data/data";
import { Fragment } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setOperationalPeriodField } from "../../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import Button from "../../../../../../components/Buttons/Button";
import T from "../../../../../../i18n/T";
function ExceptionDaysStep({
  handleClose,
  nextStep,
  previousStep,
  fullStep,
  currentStep,
}) {
  const dispatch = useDispatch();
  const operationalPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.operational_period,
  );
  const opDaysException = operationalPeriod.day_exceptions;
  const opDays = operationalPeriod.operational_days;
  return (
    <>
      <div className="px-2 d-flex flex-column gap-4">
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="fw-semibold"><T>Customize Specific Days</T></span>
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
                <T>Adjust the operating hours for the days you selected.</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>Normal Operating Hours</T>
                </span>
              </div>
              <div className="d-flex flex-column font-size-sm">
                <ul>
                  <li>
                    <div className="d-flex flex-row align-items-center gap-2">
                      <span>
                        {operationalPeriod.start_time.value} -
                        {operationalPeriod.end_time.value}
                      </span>
                    </div>
                  </li>
                  <li><T>Applied to all operating days.</T></li>
                </ul>
              </div>
            </div>
            <div className="d-flex flex-column gap-1">
              <span className="font-size-sm"><T>Which days are different?</T></span>
              <div
                className="border w-100 p-2 rounded-3 d-flex flex-row align-items-center justify-content-start gap-2"
                style={{ height: "3rem" }}
              >
                {opDaysException.map((items, index) => (
                  <Fragment key={index}>
                    <Button shape="pill"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        dispatch(
                          setOperationalPeriodField({
                            field: "day_exceptions",
                            value: {
                              day: items.day.toLowerCase(),
                            },
                          }),
                        );
                      }}
                    >
                      <span className="text-capitalize">{items.day}</span>
                      <Icon icon="iconoir:cancel" width={20} height={20} />
                    </Button>
                  </Fragment>
                ))}
              </div>
              <div className="d-flex flex-row align-items-center gap-1 font-size-sm">
                <span>
                  <Icon icon="material-symbols:info-outline-rounded" />
                </span>
                <span>
                  <T>Only select days that do not follow the normal schedule.</T>
                </span>
              </div>
            </div>
            <div className="d-flex flex-row flex-wrap gap-4 justify-content-center">
              {opDays
                .filter(
                  (items) =>
                    !opDaysException.some(
                      (exception) => exception.day === items,
                    ),
                )
                .map((items, index) => (
                  <Fragment key={index}>
                    <Button shape="pill"
                      variant="secondary"
                      className="text-capitalize"
                      onClick={() => {
                        dispatch(
                          setOperationalPeriodField({
                            field: "day_exceptions",
                            value: {
                              day: items.toLowerCase(),
                            },
                          }),
                        );
                      }}
                    >
                      {items}
                    </Button>
                  </Fragment>
                ))}
            </div>
            {opDaysException.length === 0 ? (
              <div className="d-flex flex-column justify-content-center w-100 align-items-start font-size-sm">
                <ul>
                  <li><T>No Custom Operating Days Selected</T></li>
                  <li>
                    All operating days will use:{" "}
                    {operationalPeriod?.start_time?.value} -{" "}
                    {operationalPeriod?.end_time?.value}
                  </li>
                </ul>
              </div>
            ) : opDaysException.length === 1 ? (
              <div className="d-flex flex-column justify-content-center w-100 align-items-start font-size-sm">
                <ul>
                  <li>1 Custom Operating Day Selected</li>
                  <li className="text-capitalize">
                    {opDaysException[0]?.day} will be configured in the next
                    step
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex flex-column text-start w-100 align-items-start font-size-sm">
                <ul>
                  <span className="fw-medium">
                    {opDaysException.length} Custom Operating Days Selected
                  </span>
                  {opDaysException.map((item, index) => (
                    <li className="text-capitalize" key={index}>
                      {item.day}
                    </li>
                  ))}
                  <span><T>Custom operating hours will be configured next.</T></span>
                </ul>
              </div>
            )}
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
export default ExceptionDaysStep;
