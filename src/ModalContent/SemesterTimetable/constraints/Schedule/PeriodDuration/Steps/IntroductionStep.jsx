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
          <span className="fw-semibold"><T>Period Duration</T></span>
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
                <T>Define how long each teaching period should last in your
                timetable.</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold">
                  <T>What Is Period Duration?</T>
                </span>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm">
                  <ul>
                    <li>
                      <T>Period duration determines how much time is allocated to
                      each teaching slot.</T>
                    </li>
                    <li>
                      <T>The scheduling engine uses this value when creating the
                      timetable structure for each school day.</T>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div>
                <span className="font-size-sm fw-semibold"><T>Why It Matters</T></span>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm">
                  <ul className="d-flex flex-column gap-2">
                    <li>
                      <div className="d-flex flex-column">
                        <span className="fw-medium">
                          <T>Controls Lesson Length</T>
                        </span>
                        <span className="text-muted">
                          <T>Determine how much teaching time is allocated to each
                          class session.</T>
                        </span>
                      </div>
                    </li>
                    <li>
                      <div className="d-flex flex-column">
                        <span className="fw-medium"><T>Shapes The Timetable</T></span>
                        <span className="text-muted">
                          <T>The duration affects how many periods fit into a
                          school day.</T>
                        </span>
                      </div>
                    </li>
                    <li>
                      <div className="d-flex flex-column">
                        <span className="fw-medium"><T>Guides Scheduling</T></span>
                        <span className="text-muted">
                          <T>The timetable generator uses this value to build the
                          timetable grid.</T>
                        </span>
                      </div>
                    </li>
                    <li>
                      <div className="d-flex flex-column">
                        <span className="fw-medium">
                          <T>Supports Different Policies</T>
                        </span>
                        <span className="text-muted">
                          <T>Different days can use different period durations if
                          required.</T>
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2">
              <div className="d-flex flex-column">
                <span className="font-size-sm fw-semibold">
                  <T>How This Affects Scheduling</T>
                </span>
                <span className="font-size-sm">
                  <T>The selected period duration influences:</T>
                </span>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm">
                  <ul className="d-flex flex-column gap-2">
                    <li><T>The number of periods per day</T></li>
                    <li><T>The structure of the timetable grid</T></li>
                    <li><T>How courses are distributed</T></li>
                    <li><T>Overall timetable flexibility</T></li>
                  </ul>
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
