import { Icon } from "@iconify/react";
import Button from "../../../../../../components/Buttons/Button";
import T from "../../../../../../i18n/T";
function IntroductionStep({
  handleClose,
  nextStep,
  previousStep,
  fullStep,
  currentStep,
}) {
  return (
    <>
      <div className="px-2 d-flex flex-column gap-3">
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="fw-semibold"><T>Requested Free Periods</T></span>
          <span
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div className="modal-content-container px-1">
          <div className="d-flex flex-column gap-3">
            <div className="font-size-sm d-flex flex-row align-items-center justify-content-between">
              <p style={{ width: "450px" }}>
                <T>Create intentional gaps in student timetables to reduce
                scheduling load.</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>What Are Requested Free Periods?</T>
                </span>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm">
                  <ul>
                    <li>
                      <T>Requested free periods are specific times where students
                      should not be assigned classes.</T>
                    </li>
                    <li>
                      <T>The institution remains operational, but the timetable
                      generator leaves the selected periods empty.</T>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="d-flex flex-row align-items-center gap-2 w-100">
                <div className="d-flex flex-column gap-1 w-50">
                  <span className="font-size-sm"><T>Without Requested Free</T></span>
                  <div className="card p-2 rounded-4">
                    <div className="d-flex flex-column font-size-sm align-items-start gap-2 ">
                      <span>08:00 Mathematics</span>
                      <span>09:00 English</span>
                      <span>10:00 Chemistry</span>
                      <span>11:00 Biology</span>
                      <span>12:00 Physics</span>
                    </div>
                  </div>
                </div>
                <div className="d-flex flex-column gap-1 w-50">
                  <span className="font-size-sm">
                    <T>With Requested Free Periods</T>
                  </span>
                  <div className="card p-2 rounded-4">
                    <div className="d-flex flex-column font-size-sm align-items-start gap-2 ">
                      <span>08:00 Mathematics</span>
                      <span>09:00 English</span>
                      <span className="text-primary fw-semibold">
                        10:00 Free Period
                      </span>
                      <span>11:00 Biology</span>
                      <span className="text-primary fw-semibold">
                        12:00 Free Period
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>Why is this important</T>
                </span>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm">
                  <ul>
                    <li>
                      <T>The Timetable generator will only place classes during the
                      operational periods you defined</T>
                    </li>
                    <li>
                      <T>Anytime outside these hours will be considered unavailable</T>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>How This Affects Scheduling</T>
                </span>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm">
                  <ul>
                    <li>
                      <T>Students will not be assigned classes during requested
                      free periods</T>
                    </li>
                    <li><T>The institution remains operational</T></li>
                    <li><T>Teachers and rooms may still be scheduled elsewhere</T></li>
                    <li>
                      <T>Requested free periods help control timetable density</T>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>Why Configure Free Periods?</T>
                </span>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm">
                  <ul>
                    <li><T>Reduce student workload</T></li>
                    <li><T>Avoid back-to-back classes</T></li>
                    <li><T>Improve timetable flexibility</T></li>
                    <li><T>Create breathing room in schedules</T></li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="d-flex flex-column gap-2">
              <span className="font-size-sm fw-medium">
                <T>What you will configure</T>
              </span>
              <ul>
                <li>
                  <div className="d-flex flex-column">
                    <span className="font-size-sm fw-medium">
                      <T>Operational Hours</T>
                    </span>
                    <p className="font-size-sm text-muted">
                      <T>Select the days that contain free periods</T>
                    </p>
                  </div>
                </li>
                <li>
                  <div className="d-flex flex-column">
                    <span className="font-size-sm fw-medium">
                      <T>Special Exceptions</T>
                    </span>
                    <p className="font-size-sm text-muted">
                      <T>Define the time ranges that should remain free</T>
                    </p>
                  </div>
                </li>
                <li>
                  <div className="d-flex flex-column">
                    <span className="font-size-sm fw-medium">
                      <T>Special Exceptions</T>
                    </span>
                    <p className="font-size-sm text-muted">
                      <T>Review your schedule before saving</T>
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="w-100 d-flex flex-row align-items-center justify-content-end">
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
export default IntroductionStep;
