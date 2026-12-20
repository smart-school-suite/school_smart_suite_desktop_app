import { Icon } from "@iconify/react";
import "../../../styles/jointCourseAssignment.css";
import TeacherAvatar from "./TeacherAvatar";
import Button from "../../../components/Buttons/Button";
import T from "../../../i18n/T";
function CurrentAssignment({ teacher, onChange, onAssign, justUpdatedId }) {
  if (!teacher) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center text-center gap-2 p-3 rounded-4"
        style={{ border: "1px dashed var(--bs-border-color)" }}
      >
        <div
          style={{ width: "2.25rem", height: "2.25rem" }}
          className="bg-white rounded-circle shadow-sm d-flex align-items-center justify-content-center text-primary-500 border border-iron-200"
        >
          <Icon icon="lucide:user-round-plus" width={18} height={18} />
        </div>

        <div className="d-flex flex-column gap-1">
          <span className="fw-semibold text-iron-800 font-size-sm">
            <T>No teacher assigned yet</T>
          </span>
          <p
            className="text-iron-500 font-size-xs mb-0 px-2"
            style={{ lineHeight: "1.4" }}
          >
            <T>Assign the teacher responsible for this joint course. Its weekly
            times can only be set once it has one.</T>
          </p>
        </div>

        <Button className="mt-1" onClick={onAssign}>
          <T>Assign Teacher</T>
        </Button>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-2">
        <div className="card border-none border rounded-4 p-2">
          <div className="d-flex flex-column gap-3">
            <div className="d-flex flex-row align-items-center">
              <TeacherAvatar teacher={teacher} size="lg" />
              <div className="d-flex flex-column font-size-sm">
                <span className="text-truncate fw-medium">{teacher.name}</span>
                <span className="text-truncate text-iron-500 fw-light">
                  @{teacher.username}
                </span>
              </div>
            </div>
            <Button shape="pill" variant="secondary" block onClick={onChange}>
              <Icon icon="lucide:repeat-2" width={16} height={16} />
              <span><T>Change Teacher</T></span>
            </Button>
          </div>
        </div>
    </div>
  );
}

export default CurrentAssignment;
