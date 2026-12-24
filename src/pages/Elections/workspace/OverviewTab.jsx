import { Award } from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../../components/Buttons/Button";
import ElectionTimeline from "../../../components/Election/ElectionTimeline";
import EmptyState from "../../../components/errors/EmptyState";
import Table from "../../../components/Tables/Tables";
import { ELECTION_PHASES, phaseIndexOf } from "../../../utils/election/electionDisplay";
import { electionBallotPositionColDefs } from "../../../utils/table/colDefs/election/electionBallotPositionColDefs";
import ElectionStats from "./ElectionStats";
import ElectionStatusHero from "./ElectionStatusHero";

const HEADING = "m-0 fw-semibold font-size-sm";

const tenureText = (term) =>
  term
    ? `${term.duration_academic_years} academic year${term.duration_academic_years > 1 ? "s" : ""} · ${
        term.allow_reelection ? `up to ${term.maximum_terms ?? "unlimited"} terms` : "no re-election"
      }`
    : "1 academic year · no re-election (default)";

const progressText = (status) => {
  if (status === "cancelled") return "Stopped";
  const current = phaseIndexOf(status);
  return current >= ELECTION_PHASES.length ? "All stages complete" : `Stage ${current + 1} of ${ELECTION_PHASES.length}`;
};

export default function OverviewTab({ details, onTab }) {
  const navigate = useNavigate();
  const election = details?.election;
  const positions = details?.positions ?? [];
  const colDefs = useMemo(() => electionBallotPositionColDefs(), []);
  const rowData = useMemo(
    () =>
      positions.map((position) => ({
        ...position,
        seats: position.seats ?? 1,
        tenure: tenureText(position.office_term),
        applications_count: position.applications_count ?? 0,
        candidates_count: position.candidates_count ?? 0,
      })),
    [positions],
  );

  return (
    <div className="d-flex flex-column gap-4">
      {/* Status and next action, progress and key numbers share one panel. */}
      <section className="bg-white border rounded-4" aria-label="Election status">
        <ElectionStatusHero details={details} onTab={onTab} />

        <div className="border-top d-flex flex-column gap-3 px-4 py-3">
          <div className="d-flex flex-row align-items-baseline justify-content-between gap-2">
            <h3 className={HEADING}>Election progress</h3>
            <span className="text-iron-500 font-size-xs">{progressText(election?.status)}</span>
          </div>
          <ElectionTimeline election={election} />
        </div>

        <div className="border-top px-4 py-3">
          <ElectionStats details={details} />
        </div>
      </section>

      <section className="d-flex flex-column gap-2" aria-label="Positions on the ballot">
        <header className="d-flex flex-row align-items-center justify-content-between gap-2">
          <div className="d-flex flex-row align-items-baseline gap-2" style={{ minWidth: 0 }}>
            <h3 className={HEADING}>Positions on the ballot</h3>
            {positions.length > 0 && <span className="text-iron-500 font-size-xs">{positions.length}</span>}
          </div>
          {positions.length > 0 && (
            <Button variant="secondary" size="sm" className="flex-shrink-0" onClick={() => navigate("/election-roles")}>
              Manage positions
            </Button>
          )}
        </header>
        {positions.length === 0 ? (
          <EmptyState
            mascot="sad"
            height="14rem"
            mascotHeight="6rem"
            title="No positions yet"
            description="Add positions such as President or Secretary to this election type so people can apply."
            actions={<Button variant="secondary" icon={Award} onClick={() => navigate("/election-roles")}>Add Positions</Button>}
          />
        ) : (
          // header + rows + pagination bar, capped so long ballots scroll inside the grid
          <div style={{ height: `${Math.min(positions.length, 8) * 42 + 36 + 45}px` }}>
            <Table colDefs={colDefs} rowData={rowData} rowHeight={42} />
          </div>
        )}
      </section>
    </div>
  );
}
