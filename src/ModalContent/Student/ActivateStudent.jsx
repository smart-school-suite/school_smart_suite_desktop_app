import { CircleCheck } from "lucide-react";
import { useActivateStudent } from "../../hooks/student/useActivateStudent";
import StudentActionDialog from "./StudentActionDialog";
import { tr } from "../../i18n/T";

export const ACTIVATE_OUTCOMES = [
  { tone: "keep", text: "They can sign in to the student app again with their existing password." },
  { tone: "info", text: "Fees, results and other records are unchanged, and their app activation status stays as it is." },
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
      confirmLabel="Activate"
      errorTitle="Failed To Activate Student"
      onConfirm={(options) => mutate(undefined, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default ActivateStudent;
