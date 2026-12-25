import { Badge, BADGE_CONTEXT, getBadgeLabel } from "@/components/Renderer/badges";
import ParticipantIdentity from "../../components/Election/ParticipantIdentity";
import EmptyState from "../../components/errors/EmptyState";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetParticipantElectionHistory } from "../../hooks/electionOffice/useGetParticipantElectionHistory";
import {
  formatElectionDate,
  serverErrorCopy,
} from "../../utils/election/electionDisplay";

import { CloseButton } from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function Section({ title, empty, children, count }) {
  return (
    <div className="d-flex flex-column gap-2">
      <span className="text-iron-500 font-size-xs fw-semibold text-uppercase" style={{ letterSpacing: "0.04em" }}>
        {title} · {count}
      </span>
      {count === 0 ? <span className="text-iron-400 font-size-sm">{empty}</span> : children}
    </div>
  );
}

function Row({ title, subtitle, pill }) {
  return (
    <div className="d-flex flex-row align-items-center justify-content-between gap-2 border rounded-3 px-2 py-2">
      <div className="d-flex flex-column" style={{ minWidth: 0 }}>
        <span className="fw-medium font-size-sm text-truncate">{title}</span>
        <span className="text-iron-500 font-size-xs text-truncate">{subtitle}</span>
      </div>
      {pill}
    </div>
  );
}

/** Applications, candidacies and offices of one person. rowData: { type, id, name, person } */
export default function ParticipantHistoryDialog({ rowData, handleClose }) {
  const { data, isLoading, error } = useGetParticipantElectionHistory(rowData?.type, rowData?.id);
  const history = data?.data;
  return (
    <div className="w-100 d-flex flex-column">
      <div className="border-bottom rounded-top-4 px-3 py-2 d-flex flex-row align-items-center justify-content-between bg-iron-50">
        <span className="font-size-sm fw-semibold"><T>Election history</T></span>
        <CloseButton onClick={() => handleClose?.()} />
      </div>
      <div className="p-3 d-flex flex-column gap-3">
        <ParticipantIdentity person={rowData?.person} name={rowData?.name ?? history?.name} type={rowData?.type} />
        {isLoading ? (
          [...Array(3)].map((_, index) => <RectangleSkeleton key={index} height="3rem" />)
        ) : error ? (
          <EmptyState mascot="error" height="14rem" mascotHeight="6rem" {...serverErrorCopy(error, tr("Unable to load history"), tr("Something went wrong while loading this person's election history."))} />
        ) : (
          <>
            <Section title={tr("Offices held")} count={history?.offices?.length ?? 0} empty={tr("Has not held an office yet.")}>
              {history?.offices?.map((office) => (
                <Row
                  key={office.id}
                  title={`${office.position?.name} · ${getBadgeLabel(office.appointment_type)}`}
                  subtitle={`${formatElectionDate(office.started_at)} → ${formatElectionDate(office.ended_at ?? office.expected_end_at)}`}
                  pill={<Badge status={office.status} context={BADGE_CONTEXT.OFFICE_HOLDER} />}
                />
              ))}
            </Section>
            <Section title={tr("Candidacies")} count={history?.candidacies?.length ?? 0} empty={tr("Has not stood as a candidate.")}>
              {history?.candidacies?.map((candidacy) => (
                <Row key={candidacy.id} title={candidacy.position?.name} subtitle={candidacy.election?.title} pill={<Badge status={candidacy.status} context={BADGE_CONTEXT.ELECTION_CANDIDATE} />} />
              ))}
            </Section>
            <Section title={tr("Applications")} count={history?.applications?.length ?? 0} empty={tr("Has not applied for a position.")}>
              {history?.applications?.map((application) => (
                <Row key={application.id} title={application.position?.name} subtitle={application.election?.title} pill={<Badge status={application.application_status} context={BADGE_CONTEXT.ELECTION_APPLICATION} />} />
              ))}
            </Section>
            <span className="text-iron-500 font-size-xs">Voted in {history?.elections_voted ?? 0} election(s).</span>
          </>
        )}
      </div>
    </div>
  );
}
