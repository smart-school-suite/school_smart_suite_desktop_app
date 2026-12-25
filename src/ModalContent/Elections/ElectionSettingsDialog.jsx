import { Pencil } from "lucide-react";
import {
  formatElectionDateTime,
} from "../../utils/election/electionDisplay";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
const LOCKED = ["voting_open", "voting_closed", "completed", "cancelled"];

function Row({ label, hint, children }) {
  return (
    <div className="d-flex flex-row align-items-start justify-content-between gap-3 py-2 border-bottom">
      <div className="d-flex flex-column" style={{ minWidth: 0 }}>
        <span className="font-size-sm fw-medium">{label}</span>
        {hint && <span className="text-iron-500 font-size-xs">{hint}</span>}
      </div>
      <span className="font-size-sm text-end text-iron-800 flex-shrink-0" style={{ maxWidth: "55%" }}>{children ?? "—"}</span>
    </div>
  );
}

/**
 * Election settings at a glance. rowData: an election. `onEdit` (optional)
 * opens the edit drawer; shown while the election can still be edited.
 */
export default function ElectionSettingsDialog({ rowData: election, handleClose, onEdit }) {
  const editable = onEdit && !LOCKED.includes(election?.status);
  return (
    <div className="w-100 d-flex flex-column">
      <div className="border-bottom rounded-top-4 px-3 py-2 d-flex flex-row align-items-center justify-content-between bg-iron-50">
        <div className="d-flex flex-column" style={{ minWidth: 0 }}>
          <span className="font-size-sm fw-semibold"><T>Election settings</T></span>
          <span className="text-iron-500 font-size-xs text-truncate">{election?.title ?? election?.election_type?.election_title}</span>
        </div>
        <CloseButton className="flex-shrink-0" onClick={() => handleClose?.()} />
      </div>
      <div className="px-3 pt-1 pb-2 d-flex flex-column">
        <Row label={tr("Election type")}>{election?.election_type?.election_title}</Row>
        <Row label={tr("Academic year")} hint={tr("Office terms begin in this academic year.")}>{election?.system_academic_year?.name}</Row>
        <Row label={tr("Positions per applicant")} hint={tr("How many positions one person may apply for.")}>{election?.max_applications_per_participant ?? 1}</Row>
        <Row label={tr("Self-votes")} hint={tr("Whether candidates may vote for themselves.")}>{election?.allow_candidate_self_vote ? tr("Allowed") : tr("Not allowed")}</Row>
        <Row label={tr("Results")}>{election?.results_published_at ? `Published ${formatElectionDateTime(election.results_published_at)}` : tr("Not published")}</Row>
        {election?.description && (
          <div className="d-flex flex-column gap-1 py-2">
            <span className="font-size-sm fw-medium"><T>Description</T></span>
            <RichTextContent content={election.description} className="m-0 text-iron-600 font-size-sm" />
          </div>
        )}
      </div>
      <div className="border-top px-3 py-2 d-flex flex-row align-items-center justify-content-between gap-2">
        <span className="text-iron-500 font-size-xs">
          {editable ? tr("Settings can change until voting starts.") : tr("Settings are locked once voting starts.")}
        </span>
        <div className="d-flex flex-row gap-2">
          <Button variant="secondary" onClick={() => handleClose?.()}>
            <T>Close</T>
          </Button>
          {editable && (
            <Button onClick={onEdit}>
              <Pencil size={13} /> <T>Edit settings</T>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
