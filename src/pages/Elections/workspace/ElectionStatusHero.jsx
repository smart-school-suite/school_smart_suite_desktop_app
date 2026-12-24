import { ArrowRight, Circle, CircleCheck, Clock, Rocket, UsersRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "../../../components/Buttons/Button";
import { ModalButton } from "../../../components/DataTableComponents/ActionComponent";
import DrawerTrigger from "../../../components/drawer/DrawerTrigger";
import ConfigureParticipants from "../../../DrawerContent/Election/ConfigureParticipants";
import { PublishElectionDialog } from "../../../ModalContent/Elections/ElectionLifecycleDialogs";
import {
  electionStatusMeta,
  formatElectionDateTime,
  relativeTo,
} from "../../../utils/election/electionDisplay";

/** A draft moves through three steps before it can be published. */
function draftStatus(details, navigate) {
  const election = details?.election;
  const participants = details?.participants;
  const hasPositions = (details?.positions ?? []).some((position) => position.status === "active");

  if (!hasPositions) {
    return {
      title: "Add positions to contest",
      description: `The ${election?.election_type?.election_title ?? "election"} type has no active positions yet.`,
      action: <Button iconRight={ArrowRight} onClick={() => navigate("/election-roles")}>Manage positions</Button>,
    };
  }
  if (!participants?.total_voters || !participants?.total_applicants) {
    return {
      title: "Choose who takes part",
      description: "Decide who can vote and who can apply for candidacy.",
      action: (
        <DrawerTrigger title="Election Participants" drawerChildren={ConfigureParticipants} drawerData={{ election }}>
          <Button icon={UsersRound}>Configure participants</Button>
        </DrawerTrigger>
      ),
    };
  }
  return {
    title: "Ready to publish",
    description: "Everything is set up. Publishing makes the election visible to its participants.",
    action: (
      <ModalButton action={{ modalContent: PublishElectionDialog }} rowData={election}>
        <Button icon={Rocket}>Publish election</Button>
      </ModalButton>
    ),
  };
}

/**
 * Where the election is and the single most useful thing to do now:
 * { title, description, deadline?, action? }.
 */
function statusFor(details, { navigate, onTab }) {
  const election = details?.election;

  switch (election?.status) {
    case "draft":
      return draftStatus(details, navigate);
    case "upcoming":
      return {
        title: "Waiting for applications to open",
        description: "Make sure the right people can vote and apply before then.",
        deadline: { label: "Applications open", at: election.application_start },
        action: <Button iconRight={ArrowRight} onClick={() => onTab("participants")}>View participants</Button>,
      };
    case "application_open":
      return {
        title: "Applications are open",
        description: "Review applications as they arrive so candidates are ready before voting opens.",
        deadline: { label: "Applications close", at: election.application_end },
        action: <Button iconRight={ArrowRight} onClick={() => onTab("applications")}>Review applications</Button>,
      };
    case "application_closed":
      return {
        title: "Applications are closed",
        description: "Approve or reject them before voting opens. Approved applicants appear on the ballot.",
        deadline: { label: "Voting opens", at: election.voting_start },
        action: <Button iconRight={ArrowRight} onClick={() => onTab("applications")}>Review applications</Button>,
      };
    case "voting_open":
      return {
        title: "Voting is live",
        description: "Results update as ballots are cast.",
        deadline: { label: "Voting closes", at: election.voting_end },
        action: <Button iconRight={ArrowRight} onClick={() => onTab("results")}>Live results</Button>,
      };
    case "voting_closed":
      // The results tab has nothing to publish when nobody was on the ballot.
      if (election.candidates_count === 0) {
        return {
          title: "No results to publish",
          description: "Voting ended without any candidates on the ballot, so there are no votes to review.",
          action: <Button variant="secondary" iconRight={ArrowRight} onClick={() => onTab("results")}>View results</Button>,
        };
      }
      return {
        title: "Results are ready for review",
        description: "All votes are counted. Confirm the winners, resolving any ties, then publish.",
        action: <Button iconRight={ArrowRight} onClick={() => onTab("results")}>Review & publish</Button>,
      };
    case "completed": {
      const published = relativeTo(election.results_published_at);
      return {
        title: "Election completed",
        description: `Results were published${published ? ` ${published}` : ""}. Winners serve from the start of the academic year.`,
        action: <Button iconRight={ArrowRight} onClick={() => navigate("/election-office-holders")}>Office holders</Button>,
      };
    }
    case "cancelled":
      return {
        title: "Election cancelled",
        description: "Nobody can apply or vote. Applications, candidates and ballots are kept for history.",
      };
    default:
      return { title: electionStatusMeta(election?.status).label };
  }
}

function SetupChecklist({ details }) {
  const participants = details?.participants;
  const items = [
    { label: "Schedule set", done: Boolean(details?.election?.voting_end) },
    { label: "Positions on the ballot", done: (details?.positions ?? []).some((p) => p.status === "active") },
    { label: "Voters chosen", done: (participants?.total_voters ?? 0) > 0 },
    { label: "Applicants chosen", done: (participants?.total_applicants ?? 0) > 0 },
  ];
  return (
    <ul className="list-unstyled m-0 mt-2 p-0 d-flex flex-row flex-wrap gap-3" aria-label="Setup checklist">
      {items.map((item) => (
        <li key={item.label} className={`d-flex flex-row align-items-center gap-1 font-size-xs ${item.done ? "text-iron-700" : "text-iron-500"}`}>
          {item.done ? (
            <CircleCheck size={16} className="flex-shrink-0 text-fern-600" aria-hidden="true" />
          ) : (
            <Circle size={16} className="flex-shrink-0 text-iron-500" aria-hidden="true" />
          )}
          {item.label}
          <span className="visually-hidden">{item.done ? "(done)" : "(to do)"}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Top of the election overview: the current situation on the left, the next
 * action on the right. The status badge lives in the page header.
 */
export default function ElectionStatusHero({ details, onTab }) {
  const navigate = useNavigate();
  const { title, description, deadline, action } = statusFor(details, { navigate, onTab });

  return (
    <div className="d-flex flex-row flex-wrap align-items-center justify-content-between gap-3 p-4">
      <div className="d-flex flex-column gap-1" style={{ flex: "1 1 20rem", minWidth: 0 }}>
        <h2 className="m-0 fw-semibold" style={{ fontSize: "1.25rem", lineHeight: 1.3 }}>{title}</h2>
        {description && <p className="m-0 text-iron-600 font-size-sm">{description}</p>}
        {deadline?.at && (
          <div className="d-flex flex-row flex-wrap align-items-center gap-2 mt-1 font-size-sm">
            <Clock size={14} className="text-primary-600 flex-shrink-0" aria-hidden="true" />
            <span className="fw-medium text-primary-700">{deadline.label} {relativeTo(deadline.at)}</span>
            <span className="text-iron-500 font-size-xs">{formatElectionDateTime(deadline.at)}</span>
          </div>
        )}
        {details?.election?.status === "draft" && <SetupChecklist details={details} />}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
