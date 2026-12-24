import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import {
  ELECTION_PHASES,
  formatElectionDate,
  formatElectionDateTime,
  phaseIndexOf,
  toElectionDate,
} from "../../utils/election/electionDisplay";

// When each phase starts and ends (end may be open).
const phaseWindows = (election) => ({
  setup: [election?.created_at, election?.application_start],
  applications: [election?.application_start, election?.application_end],
  review: [election?.application_end, election?.voting_start],
  voting: [election?.voting_start, election?.voting_end],
  results: [election?.voting_end, election?.results_published_at],
});

const windowText = ([start, end], formatDate) => {
  if (!start) return end ? `Until ${formatDate(end)}` : "Not scheduled";
  if (!end) return `From ${formatDate(start)}`;
  const from = formatDate(start);
  const to = formatDate(end);
  return from === to ? from : `${from} – ${to}`;
};

// Stages that run on a schedule fill up as their time passes; setup and
// results end when an administrator acts, so they are simply marked current.
const SCHEDULED = ["application_open", "application_closed", "voting_open"];
const elapsedShare = (status, [start, end]) => {
  const from = toElectionDate(start);
  const to = toElectionDate(end);
  if (!SCHEDULED.includes(status) || !from || !to || to <= from) return 100;
  // A sliver stays visible so a stage that has just started reads as current.
  return Math.max(6, Math.min(100, ((Date.now() - from) / (to - from)) * 100));
};

// Theme-aware neutral for the part of the track that is still to come.
const TRACK = { height: 4, background: "var(--bs-border-color)" };

/**
 * Lifecycle of an election: Setup → Applications → Review → Voting → Results.
 *
 *   <ElectionTimeline election={election} compact />  // progress bar only (cards)
 *   <ElectionTimeline election={election} />          // slim tracker with dates (overview)
 */
export default function ElectionTimeline({ election, compact = false }) {
  const reduceMotion = useReducedMotion();
  const cancelled = election?.status === "cancelled";
  const current = phaseIndexOf(election?.status);

  if (compact) {
    return (
      <div className="d-flex flex-row gap-1" aria-label={`Phase ${Math.min(current + 1, ELECTION_PHASES.length)} of ${ELECTION_PHASES.length}`}>
        {ELECTION_PHASES.map((phase, index) => (
          <div key={phase.key} title={phase.label} className="flex-grow-1 rounded-pill overflow-hidden bg-iron-200" style={{ height: 4 }}>
            <motion.div
              className={`h-100 ${cancelled ? "bg-iron-400" : "bg-primary-500"}`}
              initial={false}
              animate={{ width: index < current ? "100%" : index === current ? "50%" : "0%" }}
              transition={{ duration: reduceMotion ? 0 : 0.5 }}
            />
          </div>
        ))}
      </div>
    );
  }

  const windows = phaseWindows(election);

  return (
    <ol
      className="list-unstyled m-0 p-0 d-grid gap-2"
      style={{ gridTemplateColumns: "repeat(auto-fit, minmax(5.5rem, 1fr))" }}
      aria-label="Election stages"
    >
      {ELECTION_PHASES.map((phase, index) => {
        const isDone = !cancelled && index < current;
        const isActive = !cancelled && index === current;
        const window = windows[phase.key];
        const state = cancelled ? "Cancelled" : isDone ? "Done" : isActive ? "In progress" : "Up next";
        const fill = isDone ? 100 : isActive ? elapsedShare(election?.status, window) : 0;
        return (
          <li
            key={phase.key}
            aria-current={isActive ? "step" : undefined}
            className="d-flex flex-column gap-2"
            style={{ minWidth: 0 }}
            title={windowText(window, formatElectionDateTime)}
          >
            <div className="rounded-pill overflow-hidden" style={TRACK} aria-hidden="true">
              <motion.div
                className={`h-100 rounded-pill bg-primary-500 ${isDone ? "opacity-50" : ""}`}
                initial={false}
                animate={{ width: `${fill}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.5 }}
              />
            </div>
            <div className="d-flex flex-column" style={{ minWidth: 0 }}>
              <span
                className={`d-flex flex-row align-items-center gap-1 font-size-xs ${
                  isActive ? "fw-semibold text-primary-700" : isDone ? "text-iron-700" : "text-iron-500"
                }`}
              >
                {phase.label}
                {isDone && <Check size={12} className="flex-shrink-0 text-primary-600" aria-hidden="true" />}
                <span className="visually-hidden">({state})</span>
              </span>
              <span className="text-iron-500 font-size-xs">
                {windowText(window, (value) => formatElectionDate(value, "d MMM"))}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
