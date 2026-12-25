import { CircleCheck } from "lucide-react";
import { useActivateStudent } from "../../hooks/student/useActivateStudent";
import StudentActionDialog from "./StudentActionDialog";
import { tr } from "../../i18n/T";

export const ACTIVATE_OUTCOMES = [
  { tone: "keep", get text() { return tr("They can sign in to the student app again with their existing password."); } },
  { tone: "info", get text() { return tr("Fees, results and other records are unchanged, and their app activation status stays as it is."); } },
];

function ActivateStudent({ handleClose, rowData }) {
  const studentId = rowData.id;
  const { mutate, isPending } = useActivateStudent(studentId, handleClose);
  return (
    <StudentActionDialog
      students={[rowData]}
      title={tr("Activate student")}
      icon={CircleCheck}
      description={tr("Activating restores access to the student's account.")}
      outcomes={ACTIVATE_OUTCOMES}
      confirmLabel={tr("Activate")}
      errorTitle={tr("Failed To Activate Student")}
      onConfirm={(options) => mutate(undefined, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default ActivateStudent;
