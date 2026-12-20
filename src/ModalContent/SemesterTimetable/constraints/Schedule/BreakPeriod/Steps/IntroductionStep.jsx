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
      <div className="d-flex flex-column gap-2">
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="fw-semibold"><T>Break Period</T></span>
          <span
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div className="modal-content-container px-1">
          <div className="d-flex flex-column gap-2">
            <div className="font-size-sm d-flex flex-row align-items-center justify-content-between">
              <p style={{ width: "450px" }}>
                <T>Reserve time during the school day when classes should not be
                scheduled.</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>What Is A Break Period?</T>
                </span>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm">
                  <ul>
                    <li>
                      <T>Break periods are protected time blocks where classes
                      cannot be placed.</T>
                    </li>
                    <li>
                      <T>They allow students and staff to pause academic activities
                      before continuing with the rest of the day.</T>
                    </li>
                  </ul>
                </div>
                <div>
                  <span className="font-size-sm fw-semibold"><T>Example</T></span>
                  <p className="font-size-sm ">
                    if your institution operates from 08:00 AM TO 05:00 PM no
                    classes will ever be scheduled before 08:00 AM or After 5:00
                    AM
                  </p>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>Scheduling Impact</T>
                </span>
              </div>
              <div className="d-flex flex-row align-items-center gap-2 w-100">
                <div className="d-flex flex-column gap-1 w-50">
                  <span className="font-size-sm"><T>Without Break Period</T></span>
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
                  <span className="font-size-sm"><T>With Break Period</T></span>
                  <div className="card p-2 rounded-4">
                    <div className="d-flex flex-column font-size-sm align-items-start gap-2 ">
                      <span>08:00 Mathematics</span>
                      <span>09:00 English</span>
                      <span>10:00 Chemistry</span>
                      <span>11:00 Biology</span>
                      <span className="text-primary fw-semibold">
                        12:00 Break Period
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="d-flex flex-column gap-2">
                <span className="font-size-sm fw-semibold">
                  <T>When a break period exists:</T>
                </span>
                <div className="d-flex flex-column gap-2 font-size-sm">
                  <div className="d-flex flex-row align-items-center gap-1">
                    <span>
                      <Icon
                        icon="material-symbols:check-rounded"
                        width={18}
                        height={18}
                      />
                    </span>
                    <span><T>Classes cannot be placed inside it</T></span>
                  </div>
                  <div className="d-flex flex-row align-items-center gap-1">
                    <span>
                      <Icon
                        icon="material-symbols:check-rounded"
                        width={18}
                        height={18}
                      />
                    </span>
                    <span><T>Students receive uninterrupted break time</T></span>
                  </div>
                  <div className="d-flex flex-row align-items-center gap-1">
                    <span>
                      <Icon
                        icon="material-symbols:check-rounded"
                        width={18}
                        height={18}
                      />
                    </span>
                    <span>
                      <T>The scheduling engine automatically respects the
                      restriction</T>
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>Flexible Break Policies</T>
                </span>
                <p className="font-size-sm">
                  <T>Not every day needs to follow the same break schedule. you
                  can:</T>
                </p>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm">
                  <ul>
                    <li><T>Remove breaks from specific days</T></li>
                    <li><T>Use different break times on selected days</T></li>
                    <li><T>Keep a standard break schedule for everyone else</T></li>
                  </ul>
                </div>
                <div>
                  <span className="font-size-sm fw-semibold"><T>Example</T></span>
                  <p className="font-size-sm ">
                    if your institution operates from 08:00 AM TO 05:00 PM no
                    classes will ever be scheduled before 08:00 AM or After 5:00
                    AM
                  </p>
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
                      <T>Default Break Period</T>
                    </span>
                    <p className="font-size-sm text-muted">
                      <T>Define the school's normal break time.</T>
                    </p>
                  </div>
                </li>
                <li>
                  <div className="d-flex flex-column">
                    <span className="font-size-sm fw-medium">
                      <T>Days Without Breaks</T>
                    </span>
                    <p className="font-size-sm text-muted">
                      <T>Select days that should not have a break period.</T>
                    </p>
                  </div>
                </li>
                <li>
                  <div className="d-flex flex-column">
                    <span className="font-size-sm fw-medium">
                      <T>Custom Break Days</T>
                    </span>
                    <p className="font-size-sm text-muted">
                      <T>Configure different break times for specific days.</T>
                    </p>
                  </div>
                </li>
                <li>
                  <div className="d-flex flex-column">
                    <span className="font-size-sm fw-medium">
                      <T>Review & Save</T>
                    </span>
                    <p className="font-size-sm text-muted">
                      <T>Confirm your break policy before saving it.</T>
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
