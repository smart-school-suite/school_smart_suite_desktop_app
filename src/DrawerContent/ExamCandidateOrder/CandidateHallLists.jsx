import { ChevronDown, TriangleAlert, Users } from "lucide-react";
import { format } from "date-fns";
import { useMemo, useState } from "react";
import Button from "../../components/Buttons/Button";
import { FlowNote, FlowSkeleton } from "../../components/CreationFlow/CreationFlow";
import { Fact } from "../../components/Details/DetailParts";
import EmptyState from "../../components/errors/EmptyState";
import QueryErrorState from "../../components/errors/QueryErrorState";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import { Badge, BADGE_CONTEXT } from "../../components/Renderer/badges";
import { useCandidateOrder, useCandidateOrderSource } from "../../hooks/examCandidateOrder";
import T, { tr } from "../../i18n/T";
import { groupPapers, HallLine, methodLabel, paperDate, papersLabel } from "./candidateOrder";

export const matches = (candidate, query) =>
  !query ||
  candidate.name?.toLowerCase().includes(query) ||
  candidate.matricule?.toLowerCase().includes(query);

/**
 * Which candidates sit in which hall, paper by paper. Papers with the same
 * halls share one list. A search finds the hall a candidate sits in.
 */
function CandidateHallLists({ drawerData, handleClose }) {
  const examId = useCandidateOrderSource().idOf(drawerData);
  const { data, isLoading, error, refetch } = useCandidateOrder(examId);
  const order = data?.data;
  const groups = useMemo(() => groupPapers(order?.papers), [order?.papers]);
  const [groupKey, setGroupKey] = useState(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState({});

  if (isLoading) return <FlowSkeleton />;
  if (error) {
    return (
      <div className="p-2">
        <QueryErrorState error={error} fallbackTitle={tr("Couldn't load the hall lists")} onRetry={refetch} />
      </div>
    );
  }

  const state = order?.order ?? {};
  if (state.status === "not_configured") {
    return (
      <EmptyState
        mascot="empty"
        height="50dvh"
        mascotHeight="7rem"
        title={tr("No hall lists yet")}
        description={tr("Configure the candidate order to see who sits in each hall.")}
      />
    );
  }

  const group = groups.find((item) => item.key === groupKey) ?? groups[0];
  const needle = query.trim().toLowerCase();
  const halls = group?.halls ?? [];
  // Where the candidates found sit, for every set of papers, not only the one shown.
  const whereabouts = needle
    ? groups
        .map((item) => {
          const seated = item.halls.filter((hall) => hall.candidates.some((c) => matches(c, needle)));
          const label = seated.length
            ? seated.map((hall) => hall.hall_name).join(", ")
            : item.unplaced.some((c) => matches(c, needle))
              ? tr("no hall")
              : null;
          return label && (groups.length > 1 ? `${papersLabel(item.papers, 1)}: ${label}` : label);
        })
        .filter(Boolean)
    : [];
  const unplaced = group?.unplaced ?? [];
  const savedAt = state.configured_at ? format(new Date(state.configured_at), "d MMM yyyy, HH:mm") : null;
  const hallCount = new Set((order?.papers ?? []).flatMap((paper) => paper.halls.map((hall) => hall.hall_id))).size;
  const notSeated = Math.max(0, ...(order?.papers ?? []).map((paper) => paper.unplaced.length)) + (order?.unordered?.length ?? 0);

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pt-3 pb-2 d-flex flex-column gap-3 font-size-sm">
        <section className="border rounded-3 d-flex flex-column" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
          <div className="d-flex align-items-start gap-2 p-2">
            <span
              className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0"
              style={{ width: "2.5rem", height: "2.5rem" }}
            >
              <Users size={18} strokeWidth={1.75} />
            </span>
            <div className="d-flex flex-column gap-1 flex-grow-1" style={{ minWidth: 0 }}>
              <span className="fs-6 fw-semibold text-break lh-sm">{order?.exam?.exam_name}</span>
              <span className="font-size-xs text-iron-500 text-truncate">
                {[order?.exam?.specialty_name, order?.exam?.level_name].filter(Boolean).join(" · ")}
              </span>
              <span className="font-size-xs text-iron-500 text-truncate">
                {[methodLabel(state.method), savedAt && tr("saved {{date}}", { date: savedAt })].filter(Boolean).join(" · ")}
              </span>
            </div>
            <Badge status={state.status} context={BADGE_CONTEXT.CANDIDATE_ORDER} />
          </div>
          <div className="d-flex flex-row border-top">
            <Fact label={tr("Candidates")} value={order?.candidate_count} />
            <Fact label={tr("Papers")} value={order?.papers?.length} />
            <Fact label={tr("Halls")} value={hallCount} />
            <Fact label={tr("Without a hall")} value={notSeated} last />
          </div>
        </section>

        {state.status === "outdated" && (
          <FlowNote>
            {state.added_since > 0
              ? tr("{{count}} candidates were added after this order and have no hall. Configure the order again to place them.", { count: state.added_since })
              : tr("Candidates were removed after this order. Configure it again to close the gaps.")}
          </FlowNote>
        )}

        <SearchInput placeholder={tr("Find a candidate by name or matricule")} value={query} onChange={setQuery} />
        {needle && (
          <span className="font-size-xs text-iron-500" aria-live="polite">
            {whereabouts.length ? whereabouts.join(" · ") : tr("No candidate matches")}
          </span>
        )}

        {groups.length > 1 && (
          <div className="d-flex flex-column gap-1">
            <span className="font-size-xs text-iron-500"><T>Papers</T></span>
            <div className="d-flex flex-wrap gap-2" role="tablist" aria-label={tr("Papers")}>
              {groups.map((item) => {
                const selected = item.key === group?.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setGroupKey(item.key)}
                    className={`semester-choice border rounded-pill px-2 py-1 font-size-xs text-truncate ${selected ? "semester-choice--selected" : ""}`}
                    style={{ maxWidth: "100%" }}
                    title={item.papers.map((paper) => `${paper.course_title} · ${paperDate(paper)}`).join("\n")}
                  >
                    {papersLabel(item.papers, 1)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {group && (
          <span className="font-size-xs text-iron-500">
            {group.papers.length === 1
              ? `${group.papers[0].course_title} · ${paperDate(group.papers[0])} · ${group.papers[0].start_time} – ${group.papers[0].end_time}`
              : tr("Same halls for {{papers}}", { papers: group.papers.map((paper) => paper.course_title).join(", ") })}
          </span>
        )}

        <div className="d-flex flex-column gap-2">
          {halls.map((hall) => {
            const list = hall.candidates.filter((c) => matches(c, needle));
            const expanded = needle ? list.length > 0 : Boolean(open[hall.id]);
            const first = hall.candidates[0]?.position;
            const last = hall.candidates[hall.candidates.length - 1]?.position;
            return (
              <HallCard
                key={hall.id}
                hall={hall}
                summary={
                  hall.candidates.length
                    ? tr("No. {{first}} – {{last}} in the order · {{count}} candidates", { first, last, count: hall.candidates.length })
                    : tr("No candidates")
                }
                list={list}
                expanded={expanded}
                onToggle={() => setOpen((current) => ({ ...current, [hall.id]: !current[hall.id] }))}
                searching={Boolean(needle)}
              />
            );
          })}
          {unplaced.length > 0 && (
            <div className="rounded-4 border p-2 d-flex flex-column gap-2" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
              <span className="d-flex align-items-center gap-1 fw-medium text-old-lace-700">
                <TriangleAlert size={14} />
                {tr("{{count}} without a hall", { count: unplaced.length })}
              </span>
              <span className="font-size-xs text-iron-500">
                <T>These papers' halls hold fewer candidates than sit them. Generate the timetable again with more halls to give everyone a hall.</T>
              </span>
              <CandidateList list={unplaced.filter((c) => matches(c, needle))} />
            </div>
          )}
        </div>
      </div>
      <div className="drawer-footer border-top px-3 py-2 font-size-sm">
        <Button variant="secondary" className="ms-auto" onClick={handleClose}>
          <T>Done</T>
        </Button>
      </div>
    </>
  );
}

// While searching, the halls with a match open by themselves and the others stay shut.
export function HallCard({ hall, summary, list, expanded, onToggle, searching }) {
  return (
    <div className="rounded-4 border d-flex flex-column" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
      <button
        type="button"
        className="transparent-bg border-0 p-2 text-start w-100"
        onClick={searching ? undefined : onToggle}
        aria-expanded={expanded}
      >
        <HallLine
          hall={hall}
          trailing={
            <span className="d-flex align-items-center gap-1 flex-shrink-0 font-size-xs text-iron-500 tabular-nums">
              {summary}
              {!searching && (
                <ChevronDown
                  size={14}
                  className="transition-four-sec"
                  style={{ transform: expanded ? "rotate(180deg)" : "none" }}
                />
              )}
            </span>
          }
        />
      </button>
      {expanded && (
        <div className="border-top px-2 pb-2 pt-1">
          <CandidateList list={list} />
        </div>
      )}
    </div>
  );
}

export function CandidateList({ list }) {
  if (!list.length) return null;
  return (
    <ol className="list-unstyled m-0 d-flex flex-column scrollbar-sm overflow-auto" style={{ maxHeight: "16rem" }}>
      {list.map((candidate) => (
        <li key={candidate.candidate_id} className="d-flex align-items-center gap-2 py-1 font-size-xs" style={{ minWidth: 0 }}>
          <span className="text-iron-400 tabular-nums text-end flex-shrink-0" style={{ width: "2rem" }} title={tr("Place in the order")}>
            {candidate.position}
          </span>
          <span className="text-truncate flex-grow-1" title={candidate.name}>{candidate.name}</span>
          {candidate.matricule && (
            <span className="text-iron-500 tabular-nums flex-shrink-0">{candidate.matricule}</span>
          )}
        </li>
      ))}
    </ol>
  );
}

export default CandidateHallLists;
