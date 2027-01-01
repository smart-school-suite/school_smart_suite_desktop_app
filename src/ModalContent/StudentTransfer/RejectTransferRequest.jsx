import { UserRoundX } from "lucide-react";
import { useState } from "react";
import { TextAreaInput } from "../../components/FormComponents/InputComponents";
import { branchLabel } from "../../components/Student/TransferParts";
import { useRejectTransferRequest } from "../../hooks/studentTransfer/useRejectTransferRequest";
import StudentActionDialog from "../Student/StudentActionDialog";
import T, { tr } from "../../i18n/T";

/** The receiving branch declines a transfer request, saying why. */
function RejectTransferRequest({ handleClose, rowData }) {
  const request = rowData;
  const [note, setNote] = useState("");
  const { mutate, isPending } = useRejectTransferRequest(() => {
    handleClose?.();
    request.onDone?.();
  });
  return (
    <StudentActionDialog
      students={[request.student]}
      title={tr("Reject transfer")}
      icon={UserRoundX}
      tone="danger"
      description={tr("{{school}} asked you to take this student in.", { school: branchLabel(request.from_school_branch) })}
      outcomes={[
        { tone: "keep", text: tr("The student stays enrolled at {{school}}.", { school: branchLabel(request.from_school_branch) }) },
        { tone: "info", text: tr("They see your reason, and can send a new request later.") },
        { tone: "lose", text: tr("You can no longer see the student's record.") },
      ]}
      confirmLabel={tr("Reject")}
      errorTitle={tr("Failed To Reject Transfer")}
      confirmDisabled={!note.trim()}
      onConfirm={(options) => mutate({ requestId: request.id, note: note.trim() }, options)}
      isPending={isPending}
      handleClose={handleClose}
    >
      <div className="d-flex flex-column gap-1">
        <label className="font-size-xs fw-medium text-iron-500"><T>Reason</T></label>
        <TextAreaInput
          value={note}
          onChange={setNote}
          onValidationChange={() => {}}
          rows={2}
          placeholder={tr("E.g. no place left in Level 100 this year")}
        />
      </div>
    </StudentActionDialog>
  );
}
export default RejectTransferRequest;
