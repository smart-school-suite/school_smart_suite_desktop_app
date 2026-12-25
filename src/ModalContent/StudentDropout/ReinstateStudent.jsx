import { UserRoundCheck } from "lucide-react";
import { useReinstateDropOutStudent } from "../../hooks/student/useReinstateDropOutStudent";
import { REINSTATE_OUTCOMES } from "../Student/BulkReinstateDropoutStudent";
import StudentActionDialog from "../Student/StudentActionDialog";
import { tr } from "../../i18n/T";

function ReinistateStudent({ handleClose, rowData }) {
  const studentId = rowData.id;
  const { mutate, isPending } = useReinstateDropOutStudent(handleClose, studentId);
  return (
    <StudentActionDialog
      students={[rowData]}
      title={tr("Reinstate student")}
      icon={UserRoundCheck}
      description={tr("Reinstating brings the drop-out back as a current student.")}
      outcomes={REINSTATE_OUTCOMES}
      confirmLabel={tr("Reinstate")}
      errorTitle={tr("Failed To Reinstate Student")}
      onConfirm={(options) => mutate(studentId, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default ReinistateStudent;
