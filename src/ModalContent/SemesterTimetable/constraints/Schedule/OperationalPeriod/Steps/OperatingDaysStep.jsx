import { Icon } from "@iconify/react";
import { daysOfWeek } from "../../../../../../data/data";
import { Fragment } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setOperationalPeriodField } from "../../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import Button from "../../../../../../components/Buttons/Button";
import T from "../../../../../../i18n/T";
function OperatingDaysStep({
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
  return (
    <>
      <div className="px-2 d-flex flex-column gap-4">
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="fw-semibold"><T>Operational Days Setup</T></span>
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
                <T>Define the hours during which your institution is generally
                available for scheduling classes</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>Why is this important</T>
                </span>
              </div>
              <div className="d-flex flex-column font-size-sm">
                <ul>
                  <li>
                    <T>These hours establish the scheduling window used by the
                    timetable generator.</T>
                  </li>
                  <li><T>Classes cannot be placed outside these hours.</T></li>
                </ul>
              </div>
            </div>
            <div className="d-flex flex-column gap-1">
              <span className="font-size-sm"><T>Operational Days</T></span>
              <div
                className="border w-100 p-2 rounded-3 d-flex flex-row align-items-center justify-content-start gap-2"
                style={{ height: "3rem" }}
              >
                {opDays.map((items, index) => (
                  <Fragment key={index}>
                    <Button shape="pill"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        dispatch(
                          setOperationalPeriodField({
                            field: "operational_days",
                            value: items,
                          }),
                        );
                      }}
                    >
                      <span className="text-capitalize">{items}</span>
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
              {daysOfWeek.filter((items) => !opDays.includes(items.value)).map((items, index) => (
                <Fragment>
                  <Button shape="pill"
                    variant="secondary"
                    onClick={() => {
                      dispatch(
                        setOperationalPeriodField({
                          field: "operational_days",
                          value: items.value,
                        }),
                      );
                    }}
                  >
                    {items.label}
                  </Button>
                </Fragment>
              ))}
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
export default OperatingDaysStep;
