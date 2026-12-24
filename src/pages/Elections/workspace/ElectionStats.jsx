import NumberFlow from "@number-flow/react";
import { FileText, GraduationCap, Percent, UserRoundCheck, UsersRound, Vote } from "lucide-react";
import { PARTICIPANT_TYPES } from "../../../utils/election/electionDisplay";

const VOTING_STARTED = ["voting_open", "voting_closed", "completed"];

// Reading order per stage: the numbers that matter now come first, and the
// first one is set larger. Every metric stays visible at every stage.
const SETUP_ORDER = ["voters", "applicants", "applications", "candidates", "turnout"];
const APPLICATIONS_ORDER = ["applications", "candidates", "applicants", "voters", "turnout"];
const VOTING_ORDER = ["turnout", "votes", "voters", "candidates", "applications", "applicants"];

const orderFor = (status, votingStarted) => {
  if (votingStarted) return VOTING_ORDER;
  return ["application_open", "application_closed"].includes(status) ? APPLICATIONS_ORDER : SETUP_ORDER;
};

const breakdown = (summary, key) =>
  Object.entries(summary ?? {})
    .filter(([, counts]) => (counts?.[key] ?? 0) > 0)
    // non-breaking space: a wrapped line never separates a type from its count
    .map(([type, counts]) => `${PARTICIPANT_TYPES[type]?.plural ?? type}\u00a0${counts[key].toLocaleString()}`)
    .join(" · ");

function Metric({ icon: MetricIcon, label, value, suffix, hint, lead }) {
  return (
    <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
      <dt className="d-flex flex-row align-items-center gap-2 fw-normal font-size-xs text-iron-600">
        <MetricIcon size={14} className="flex-shrink-0 text-iron-500" aria-hidden="true" />
        {label}
      </dt>
      {/* Same height for every value, so the hints share one baseline. */}
      <dd className={`m-0 d-flex align-items-center fw-semibold ${lead ? "text-primary-700" : ""}`} style={{ fontSize: lead ? "1.75rem" : "1.375rem", lineHeight: 1, height: "2.25rem" }}>
        {typeof value === "number" ? <NumberFlow value={value} suffix={suffix} /> : "—"}
      </dd>
      {hint && <dd className="m-0 font-size-xs text-iron-500">{hint}</dd>}
    </div>
  );
}

/** Key numbers of an election, ordered by what matters at its current stage. */
export default function ElectionStats({ details }) {
  const { election, participants, turnout } = details ?? {};
  // A cancelled election keeps the ballots that were already cast.
  const votingStarted = VOTING_STARTED.includes(election?.status) || (turnout?.voters_participated ?? 0) > 0;

  const metrics = {
    voters: {
      icon: UsersRound,
      label: "Eligible voters",
      value: participants?.total_voters ?? 0,
      hint: breakdown(participants?.summary, "voters") || "Not configured",
    },
    applicants: {
      icon: GraduationCap,
      label: "Eligible applicants",
      value: participants?.total_applicants ?? 0,
      hint: breakdown(participants?.summary, "applicants") || "Not configured",
    },
    applications: { icon: FileText, label: "Applications", value: election?.applications_count ?? 0, hint: "Received" },
    candidates: { icon: UserRoundCheck, label: "Candidates", value: election?.candidates_count ?? 0, hint: "Approved applicants" },
    votes: { icon: Vote, label: "Votes cast", value: election?.votes_count, hint: "Across all positions" },
    turnout: votingStarted
      ? {
          icon: Percent,
          label: "Turnout",
          value: turnout?.turnout_percentage ?? 0,
          suffix: "%",
          hint: `${(turnout?.voters_participated ?? 0).toLocaleString()} of ${(turnout?.eligible_voters ?? 0).toLocaleString()} voters`,
        }
      : {
          icon: Percent,
          label: "Turnout",
          hint: election?.status === "cancelled" ? "No votes were cast" : "Counted once voting opens",
        },
  };

  return (
    <dl className="m-0 d-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(8rem, 1fr))", gap: "1.25rem 1.5rem" }} aria-label="Election statistics">
      {orderFor(election?.status, votingStarted).map((key, index) => (
        <Metric key={key} {...metrics[key]} lead={index === 0} />
      ))}
    </dl>
  );
}
