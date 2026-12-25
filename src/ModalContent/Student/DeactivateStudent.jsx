import { CircleOff } from "lucide-react";
import { useDeactivateStudent } from "../../hooks/student/useDeactivateStudent";
import StudentActionDialog from "./StudentActionDialog";
import { tr } from "../../i18n/T";

export const DEACTIVATE_OUTCOMES = [
  { tone: "lose", get text() { return tr("They can’t sign in to the student app, and anyone already signed in is signed out on their next request."); } },
  { tone: "keep", get text() { return tr("They stay on the Students list. Fees, payments, results and other records are kept."); } },
  { tone: "info", get text() { return tr("You can activate the account again at any time."); } },
];

function DeactivateStudent({ handleClose, rowData }) {
  const studentId = rowData.id;
  const { mutate, isPending } = useDeactivateStudent(handleClose, studentId);
  return (
    <StudentActionDialog
      students={[rowData]}
      title={tr("Deactivate student")}
      icon={CircleOff}
      tone="danger"
      description={tr("Deactivating blocks the student's account without removing anything.")}
      outcomes={DEACTIVATE_OUTCOMES}
      confirmLabel={tr("Deactivate")}
      errorTitle={tr("Failed To Deactivate Student")}
      onConfirm={(options) => mutate(studentId, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeactivateStudent;
