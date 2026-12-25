import { UserRoundArrowLeft } from "lucide-react";
import { useState } from "react";
import { TextAreaInput } from "../../components/FormComponents/InputComponents";
import { useMarkStudentAsDropout } from "../../hooks/student/useMarkStudentAsDropout";
import StudentActionDialog from "./StudentActionDialog";
import T, { tr } from "../../i18n/T";

export const DROPOUT_OUTCOMES = [
  { tone: "lose", get text() { return tr("They leave the Students list and appear on the Drop-outs page."); } },
  { tone: "lose", get text() { return tr("They can’t sign in, aren’t billed tuition for new school years and stop receiving notifications sent to their specialty."); } },
  { tone: "keep", get text() { return tr("Fees, payments, results and other records are kept."); } },
  { tone: "info", get text() { return tr("You can reinstate them from the Drop-outs page later."); } },
];

function MarkAsDropout({ handleClose, rowData }) {
  const studentId = rowData.id;
  const [reason, setReason] = useState("");
  const { mutate, isPending } = useMarkStudentAsDropout(handleClose, studentId);
  return (
    <StudentActionDialog
      students={[rowData]}
      title={tr("Mark as drop-out")}
      icon={UserRoundArrowLeft}
      tone="danger"
      description={tr("Use this when the student has left the school. Nothing is deleted.")}
      outcomes={DROPOUT_OUTCOMES}
      confirmLabel={tr("Mark as drop-out")}
      errorTitle={tr("Failed To Mark As Drop-out")}
      onConfirm={(options) => mutate({ studentId, reason: reason.trim() }, options)}
      isPending={isPending}
      handleClose={handleClose}
    >
      <div className="d-flex flex-column gap-1">
        <label className="font-size-xs fw-medium text-iron-500">
          <T>Reason</T> <span className="fw-light">(optional)</span>
        </label>
        <TextAreaInput
          value={reason}
          onChange={setReason}
          onValidationChange={() => {}}
          rows={2}
          placeholder={tr("E.g. transferred to another school")}
        />
      </div>
    </StudentActionDialog>
  );
}
export default MarkAsDropout;
