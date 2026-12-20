import { Badge, BADGE_CONTEXT } from "@/components/Renderer/badges";
import ParticipantIdentity from "../../components/Election/ParticipantIdentity";
import {
  formatElectionDateTime,
} from "../../utils/election/electionDisplay";
import { tr } from "../../i18n/T";

function Block({ label, children }) {
  return (
    <div className="d-flex flex-column gap-1 py-2 border-bottom">
      <span className="text-iron-500 font-size-xs">{label}</span>
      <span className="font-size-sm" style={{ whiteSpace: "pre-line", lineHeight: 1.6 }}>{children || "—"}</span>
    </div>
  );
}

/** Application details from the table row (drawerData: an application). */
function ElectionApplicationDetails({ drawerData: application }) {
  return (
    <div className="drawer-content px-2 pt-2 pb-4 d-flex flex-column gap-2">
      <ParticipantIdentity
        person={application?.applicant}
        name={application?.applicant_name}
        type={application?.applicant_type}
        trailing={<Badge status={application?.application_status} context={BADGE_CONTEXT.ELECTION_APPLICATION} />}
      />
      <div className="d-flex flex-column">
        <Block label={tr("Election")}>{application?.election_title}</Block>
        <Block label={tr("Position")}>{application?.position?.name}</Block>
        <Block label={tr("Manifesto")}>{application?.manifesto}</Block>
        <Block label={tr("Personal vision")}>{application?.personal_vision}</Block>
        <Block label={tr("Commitment statement")}>{application?.commitment_statement}</Block>
        {application?.review_remarks && <Block label={tr("Review remarks")}>{application.review_remarks}</Block>}
        <Block label={tr("Submitted")}>{formatElectionDateTime(application?.created_at)}</Block>
        {application?.reviewed_at && <Block label={tr("Reviewed")}>{formatElectionDateTime(application.reviewed_at)}</Block>}
      </div>
    </div>
  );
}

export default ElectionApplicationDetails;
