import { Icon } from "@iconify/react";
import HorizontalDashedLine from "../../../../../../components/DashedLine/HorizonetalDashedLine";
import Button from "../../../../../../components/Buttons/Button";
import T from "../../../../../../i18n/T";
function IntroductionStep({ handleClose, nextStep, previousStep, fullStep, currentStep }) {
  return (
    <>
      <div className="px-2 d-flex flex-column gap-3">
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="fw-semibold"><T>Operational Period</T></span>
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
              <p style={{ width:"450px" }}>
                <T>Define When your institution is available for teaching and
                learning activities</T>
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
              <div className="d-flex flex-row align-items-center gap-2">
                <span>
                  <Icon
                    icon="material-symbols:check-rounded"
                    width="20"
                    height="20"
                  />
                </span>
                <div className="d-flex flex-column">
                  <span className="font-size-sm fw-medium">
                    <T>Operational Hours</T>
                  </span>
                  <p className="font-size-sm text-muted">
                    <T>Select the days classes can be scheduled</T>
                  </p>
                </div>
              </div>
              <div className="d-flex flex-row align-items-center gap-2">
                <span style={{ lineHeight: 0 }}>
                  <Icon
                    icon="material-symbols:check-rounded"
                    width="20"
                    height="20"
                  />
                </span>
                <div className="d-flex flex-column">
                  <span className="font-size-sm fw-medium">
                    <T>Special Exceptions</T>
                  </span>
                  <p className="font-size-sm text-muted">
                    <T>Customize Days that do not follow the default days set</T>
                  </p>
                </div>
              </div>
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
