import { UserRoundCheck } from "lucide-react";
import { useReinstateDropOutStudent } from "../../hooks/student/useReinstateDropOutStudent";
import { REINSTATE_OUTCOMES } from "../Student/BulkReinstateDropoutStudent";
import StudentActionDialog from "../Student/StudentActionDialog";

function ReinistateStudent({ handleClose, rowData }) {
  const studentId = rowData.id;
  const { mutate, isPending } = useReinstateDropOutStudent(handleClose, studentId);
  return (
    <StudentActionDialog
      students={[rowData]}
      title="Reinstate student"
      icon={UserRoundCheck}
      description="Reinstating brings the drop-out back as a current student."
      outcomes={REINSTATE_OUTCOMES}
      confirmLabel="Reinstate"
      errorTitle="Failed To Reinstate Student"
      onConfirm={(options) => mutate(studentId, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default ReinistateStudent;
