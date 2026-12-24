import { Badge, BADGE_CONTEXT } from "@/components/Renderer/badges";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import EmptyState from "../../components/errors/EmptyState";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetElectionDetails } from "../../hooks/election/useGetElectionDetail";
import {
  serverErrorCopy,
} from "../../utils/election/electionDisplay";
import ApplicationsTab from "./workspace/ApplicationsTab";
import CandidatesTab from "./workspace/CandidatesTab";
import OverviewTab from "./workspace/OverviewTab";
import ParticipantsTab from "./workspace/ParticipantsTab";
import ResultsTab from "./workspace/ResultsTab";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
const LOCKED = ["voting_open", "voting_closed", "completed", "cancelled"];

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "applications", label: "Applications", count: (e) => e?.applications_count },
  { key: "candidates", label: "Candidates", count: (e) => e?.candidates_count },
  { key: "results", label: "Results" },
  { key: "participants", label: "Participants" },
];


function ElectionWorkspace() {
  const { electionId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS.some((t) => t.key === searchParams.get("tab")) ? searchParams.get("tab") : "overview";
  const setTab = (key) => setSearchParams({ tab: key }, { replace: true });

  const { data, isLoading, error } = useGetElectionDetails(electionId, {
    refetchInterval: (query) => (query.state.data?.data?.election?.status === "voting_open" ? 15000 : false),
  });
  const details = data?.data;
  const election = details?.election;
  const locked = LOCKED.includes(election?.status);


  if (isLoading) {
    return (
      <div className="d-flex flex-column gap-3 h-100">
        <RectangleSkeleton height="9rem" />
        <RectangleSkeleton height="3rem" />
        <RectangleSkeleton height="60%" />
      </div>
    );
  }

  if (error) {
    const notFound = error?.response?.status === 404;
    const copy = serverErrorCopy(
      error,
      notFound ? "Election not found" : "Unable to load this election",
      notFound ? "It may have been deleted, or it belongs to another school branch." : "Something went wrong while loading the election.",
    );
    return (
      <EmptyState
        mascot={notFound ? "notFound" : "error"}
        height="100%"
        mascotHeight="7rem"
        {...copy}
        actions={
          <Button icon={ArrowLeft} onClick={() => navigate("/elections")}>
            Back to elections
          </Button>
        }
      />
    );
  }

  const title = election?.title || election?.election_type?.election_title || "Election";
  // Titles default to "<type> <year>": only show the parts the title leaves out.
  const context = [election?.election_type?.election_title, election?.system_academic_year?.name]
    .filter((part) => part && !title.toLowerCase().includes(part.toLowerCase()))
    .join(" · ");

  return (
    <div className="d-flex flex-column gap-2 h-100" style={{ minHeight: 0 }}>
      {/* Same header bar as the other election pages: flush with the sidebar,
          the title row matches the sidebar's logo row and the tabs sit on its
          bottom border. */}
      <div className="page-head">
        <div className="d-flex flex-row align-items-center justify-content-between gap-3">
          <div className="d-flex flex-row align-items-center gap-2" style={{ minWidth: 0 }}>
            <Button
              variant="secondary"
              size="sm"
              className="flex-shrink-0"
              icon={ArrowLeft}
              onClick={() => navigate("/elections")}
              aria-label={tr("Back to all elections")}
              title={tr("All elections")}
            />
            <span className="fw-semibold font-size-sm text-truncate" title={title}>{title}</span>
            {context && <span className="text-iron-500 font-size-xs text-truncate d-none d-lg-inline">{context}</span>}
            <Badge status={election?.status} context={BADGE_CONTEXT.ELECTION} className="flex-shrink-0" />
          </div>
        </div>
        <div className="page-head__tabs d-flex flex-row align-items-center gap-4 font-size-sm" role="tablist" aria-label={tr("Election sections")}>
        {TABS.map((item) => {
          const active = item.key === tab;
          const count = item.count?.(election);
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.key)}
              className={`border-none bg-transparent position-relative pb-2 d-flex flex-row align-items-center gap-1 ${active ? "color-primary fw-medium" : "text-iron-500"}`}
            >
              <span><T>{item.label}</T></span>
              {count > 0 && (
                <span className={`rounded-pill px-1 font-size-xs ${active ? "bg-primary-50 text-primary-600" : "bg-iron-100 text-iron-600"}`}>{count}</span>
              )}
              {active && (
                <motion.span
                  layoutId="election-workspace-tab"
                  className="position-absolute start-0 end-0 bottom-0 bg-primary-500"
                  style={{ height: 2 }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          );
        })}
        </div>
      </div>

      <div className="flex-grow-1 scroll-bar-sm over-flow-y-auto over-flow-x-hidden pe-1 pb-3" style={{ minHeight: 0 }}>
        {tab === "overview" && <OverviewTab details={details} onTab={setTab} />}
        {tab === "applications" && <ApplicationsTab election={election} />}
        {tab === "candidates" && <CandidatesTab election={election} positions={details?.positions} />}
        {tab === "results" && <ResultsTab election={election} />}
        {tab === "participants" && <ParticipantsTab election={election} locked={locked} />}
      </div>
    </div>
  );
}

export default ElectionWorkspace;
