import { Undo2 } from "lucide-react";
import { useState } from "react";
import { TextAreaInput } from "../../components/FormComponents/InputComponents";
import { branchLabel } from "../../components/Student/TransferParts";
import { useCancelTransferRequest } from "../../hooks/studentTransfer/useCancelTransferRequest";
import StudentActionDialog from "../Student/StudentActionDialog";
import T, { tr } from "../../i18n/T";

/** The sending branch withdraws a pending transfer request. */
function CancelTransferRequest({ handleClose, rowData }) {
  const request = rowData;
  const [note, setNote] = useState("");
  const { mutate, isPending } = useCancelTransferRequest(() => {
    handleClose?.();
    request.onDone?.();
  });
  return (
    <StudentActionDialog
      students={[request.student]}
      title={tr("Cancel transfer request")}
      icon={Undo2}
      tone="danger"
      description={tr("The request to {{school}} is withdrawn.", { school: branchLabel(request.to_school_branch) })}
      outcomes={[
        { tone: "keep", text: tr("The student stays enrolled in your branch.") },
        { tone: "lose", text: tr("{{school}} can no longer see the student's record.", { school: branchLabel(request.to_school_branch) }) },
        { tone: "info", text: tr("You can send a new request later.") },
      ]}
      confirmLabel={tr("Cancel request")}
      errorTitle={tr("Failed To Cancel Transfer Request")}
      onConfirm={(options) => mutate({ requestId: request.id, note: note.trim() }, options)}
      isPending={isPending}
      handleClose={handleClose}
    >
      <div className="d-flex flex-column gap-1">
        <label className="font-size-xs fw-medium text-iron-500">
          <T>Reason</T> <span className="fw-light">(optional)</span>
        </label>
        <TextAreaInput value={note} onChange={setNote} onValidationChange={() => {}} rows={2} placeholder={tr("E.g. the family decided to stay")} />
      </div>
    </StudentActionDialog>
  );
}
export default CancelTransferRequest;
