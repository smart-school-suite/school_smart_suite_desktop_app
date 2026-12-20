import { Icon } from "@iconify/react";
import Button from "../../../../../components/Buttons/Button";
import T from "../../../../../i18n/T";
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
          <span className="fw-semibold"><T>Requested Assignments</T></span>
          <span
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div className="modal-content-container pe-1 pb-5">
          <div className="d-flex flex-column gap-2">
            <div className="font-size-sm d-flex flex-row align-items-center justify-content-between">
              <p style={{ width: "450px" }}>
                <T>Reserve important timetable placements before generation.</T>
              </p>
              <p className="text-capitalize">
                step {currentStep} of {fullStep} completed
              </p>
            </div>
            <div className="font-size-sm card p-2 rounded-4 d-flex flex-column gap-2">
              <span className="fw-semibold"><T>Constraint Description</T></span>
              <div>
                <p>
                  <T>Requested Assignments allow you to tell the scheduling engine
                  exactly where you would like specific lessons to appear in the
                  timetable.</T>
                </p>
                <p>
                  <T>You can request a particular teacher, hall, day and time for
                  individual courses that require special handling.</T>
                </p>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2 font-size-sm">
              <div className="d-flex flex-column gap-2">
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span className="font-size-sm fw-semibold">
                    <T>Constraint Type</T>
                  </span>
                  <button
                    className="border-none d-flex flex-row align-items-center gap-1 rounded-pill px-2 py-1 primary-background-100 color-primary"
                    style={{
                      fontSize: "0.7rem",
                    }}
                  >
                    <span><T>Soft Constraint</T></span>
                  </button>
                </div>
                <p>
                  <T>Requested Assignments are treated as preferences rather than
                  absolute requirements.The scheduling engine will attempt to
                  honor every requested assignment while generating the
                  timetable.If a requested placement conflicts with higher
                  priority rules or available resources, the engine may be
                  unable to satisfy it.</T>
                </p>
              </div>
              <div>
                <div>
                  <ul className="d-flex flex-column font-size-sm gap-2">
                    <li><T>Engine will try to honor your request</T></li>
                    <li><T>Engine will explain failures</T></li>
                    <li><T>Alternative solutions will be suggested</T></li>
                    <li><T>Placement is not guaranteed</T></li>
                  </ul>
                </div>
                <div className="d-flex flex-column gap-2">
                  <span className="font-size-sm fw-semibold">
                    <T>Example Requested Assignment</T>
                  </span>
                  <ul className="d-flex flex-column font-size-sm gap-2">
                    <li>
                      <div className="d-flex flex-column">
                        <span className="fw-semibold"><T>Course</T></span>
                        <span><T>Engineering Mathematics</T></span>
                      </div>
                    </li>
                    <li>
                      <div className="d-flex flex-column">
                        <span className="fw-semibold"><T>Teacher</T></span>
                        <span><T>Dr. Smith</T></span>
                      </div>
                    </li>
                    <li>
                      <div className="d-flex flex-column">
                        <span className="fw-semibold"><T>Hall</T></span>
                        <span><T>Computer Lab 1</T></span>
                      </div>
                    </li>
                    <li>
                      <div className="d-flex flex-column">
                        <span className="fw-semibold"><T>Day</T></span>
                        <span><T>Monday</T></span>
                      </div>
                    </li>
                    <li>
                      <div className="d-flex flex-column">
                        <span className="fw-semibold"><T>Time</T></span>
                        <span>09:00 AM - 10:30 AM</span>
                      </div>
                    </li>
                  </ul>
                  <div>
                    <span className="fw-semibold"><T>This tells the engine:</T></span>
                    <p className="font-size-sm ">
                      <T>Attempt to schedule Engineering Mathematics with Dr. Smith
                      in Computer Lab 1 on Monday between 09:00 and 10:30.</T>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-4 font-size-sm">
              <div className="d-flex flex-column">
                <span className="font-size-sm fw-semibold"><T>What to Expect</T></span>
                <span>
                  <T>When timetable generation is completed, each requested
                  assignment will produce one of the following outcomes:</T>
                </span>
              </div>
              <div>
                <div className="d-flex flex-column font-size-sm gap-2">
                  <div className="d-flex flex-row align-items-center gap-2">
                    <span style={{ lineHeight: 0 }}>
                      <Icon
                        icon="material-symbols:check-rounded"
                        width={16}
                        height={16}
                      />
                    </span>
                    <span><T>Successfully honored</T></span>
                  </div>
                  <div className="d-flex flex-row align-items-center gap-2">
                    <span style={{ lineHeight: 0 }}>
                      <Icon
                        icon="material-symbols:warning-outline-rounded"
                        width={16}
                        height={16}
                      />
                    </span>
                    <span><T>Unable to be honored</T></span>
                  </div>
                </div>
              </div>
              <p>
                <T>If a request cannot be satisfied, the generated timetable
                version will include diagnostic feedback explaining the issue
                and possible ways to resolve it.</T>
              </p>
            </div>
            <div className="card p-2 rounded-4 d-flex flex-column gap-2 font-size-sm">
              <div className="d-flex flex-column">
                <span className="font-size-sm fw-semibold">
                  <T>Diagnostic Feedback</T>
                </span>
                <span>
                  <T>When a requested assignment cannot be honored, the system will
                  provide clear feedback to help you understand the issue.</T>
                </span>
              </div>
              <div>
                <span><T>Example</T></span>
                <div className="d-flex flex-column">
                  <span><T>Requested assignment could not be honored.</T></span>
                  <span>
                    <T>Reason: The requested placement is not currently achievable
                    within the available timetable configuration.</T>
                  </span>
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
