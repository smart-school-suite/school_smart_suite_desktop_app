import { CalendarDays, Clock, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import Button from "../../components/Buttons/Button";
import { FlowNote, FlowSkeleton } from "../../components/CreationFlow/CreationFlow";
import { Fact } from "../../components/Details/DetailParts";
import EmptyState from "../../components/errors/EmptyState";
import QueryErrorState from "../../components/errors/QueryErrorState";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import { useCandidateOrder, useCandidateOrderSource } from "../../hooks/examCandidateOrder";
import T, { tr } from "../../i18n/T";
import { CandidateList, HallCard, matches } from "./CandidateHallLists";
import { paperDate } from "./candidateOrder";

/** The exam's papers by date, each date's papers in timetable order. */
function papersByDate(papers = []) {
  const dates = new Map();
  papers.forEach((paper) => {
    const key = paper.date ?? "no-date";
    if (!dates.has(key)) dates.set(key, { key, label: paperDate(paper), papers: [] });
    dates.get(key).papers.push(paper);
  });
  return [...dates.values()];
}

/**
 * Who sits in which hall, for each course on each exam date. Pick a date to
 * see its papers; every paper lists its halls and their candidates. A search
 * finds the paper and hall a candidate sits in on every date.
 */
function PaperSeating({ drawerData, handleClose }) {
  const examId = useCandidateOrderSource().idOf(drawerData);
  const { data, isLoading, error, refetch } = useCandidateOrder(examId);
  const order = data?.data;
  const dates = useMemo(() => papersByDate(order?.papers), [order?.papers]);
  const [dateKey, setDateKey] = useState(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState({});

  if (isLoading) return <FlowSkeleton />;
  if (error) {
    return (
      <div className="p-2">
        <QueryErrorState error={error} fallbackTitle={tr("Couldn't load the halls")} onRetry={refetch} />
      </div>
    );
  }

  const state = order?.order ?? {};
  if (state.status === "not_configured" || dates.length === 0) {
    return (
      <EmptyState
        mascot="empty"
        height="50dvh"
        mascotHeight="7rem"
        title={tr("No halls yet")}
        description={tr("Configure the candidate order to see who sits in each hall for every paper.")}
      />
    );
  }

  const needle = query.trim().toLowerCase();
  const day = dates.find((item) => item.key === dateKey) ?? dates[0];
  // Where the candidates found sit: "Algorithms · Mon 12 Jan · Hall A", on every date.
  const whereabouts = needle
    ? dates.flatMap((item) =>
        item.papers.flatMap((paper) => {
          const halls = paper.halls.filter((hall) => hall.candidates.some((c) => matches(c, needle)));
          const where = halls.length
            ? halls.map((hall) => hall.hall_name).join(", ")
            : paper.unplaced.some((c) => matches(c, needle))
              ? tr("no hall")
              : null;
          return where ? [`${paper.course_title ?? paper.course_code} · ${item.label} · ${where}`] : [];
        }),
      )
    : [];
  const paperCount = order?.papers?.length ?? 0;

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pt-3 pb-2 d-flex flex-column gap-3 font-size-sm">
        <section className="border rounded-3 d-flex flex-column" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
          <div className="d-flex flex-column gap-1 p-2">
            <span className="fs-6 fw-semibold text-break lh-sm">{order?.exam?.exam_name}</span>
            <span className="font-size-xs text-iron-500 text-truncate">
              {[order?.exam?.specialty_name, order?.exam?.level_name].filter(Boolean).join(" · ")}
            </span>
          </div>
          <div className="d-flex flex-row border-top">
            <Fact label={tr("Exam dates")} value={dates.length} />
            <Fact label={tr("Papers")} value={paperCount} />
            <Fact label={tr("Candidates")} value={order?.candidate_count} last />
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
          <ul className="list-unstyled m-0 d-flex flex-column gap-1 font-size-xs text-iron-500" aria-live="polite">
            {whereabouts.length ? whereabouts.map((line) => <li key={line}>{line}</li>) : <li>{tr("No candidate matches")}</li>}
          </ul>
        )}

        <div className="d-flex flex-column gap-1">
          <span className="font-size-xs text-iron-500"><T>Exam dates</T></span>
          <div className="d-flex flex-wrap gap-2" role="tablist" aria-label={tr("Exam dates")}>
            {dates.map((item) => {
              const selected = item.key === day.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setDateKey(item.key)}
                  className={`semester-choice border rounded-pill px-2 py-1 font-size-xs d-flex align-items-center gap-1 ${selected ? "semester-choice--selected" : ""}`}
                >
                  <CalendarDays size={12} />
                  {item.label}
                  <span className="text-iron-500">· {item.papers.length}</span>
                </button>
              );
            })}
          </div>
        </div>

        {day.papers.map((paper) => (
          <section key={paper.id} className="d-flex flex-column gap-2" aria-label={paper.course_title ?? paper.course_code}>
            <div className="d-flex align-items-start justify-content-between gap-2">
              <div className="d-flex flex-column" style={{ minWidth: 0 }}>
                <span className="fw-semibold text-truncate" title={paper.course_title ?? undefined}>
                  {paper.course_title ?? paper.course_code ?? tr("Paper")}
                </span>
                <span className="font-size-xs text-iron-500 d-flex align-items-center gap-1">
                  {paper.course_code && <span>{paper.course_code} ·</span>}
                  <Clock size={12} />
                  <span className="tabular-nums">{`${paper.start_time} – ${paper.end_time}`}</span>
                </span>
              </div>
              <span className="font-size-xs text-iron-500 text-nowrap tabular-nums">
                {[
                  paper.halls.length === 1 ? tr("1 hall") : tr("{{count}} halls", { count: paper.halls.length }),
                  paper.seat_count === 1 ? tr("1 seat") : tr("{{count}} seats", { count: paper.seat_count }),
                ].join(" · ")}
              </span>
            </div>

            {paper.halls.map((hall) => {
              const list = hall.candidates.filter((c) => matches(c, needle));
              const key = `${paper.id}:${hall.id}`;
              const first = hall.candidates[0]?.position;
              const last = hall.candidates[hall.candidates.length - 1]?.position;
              return (
                <HallCard
                  key={key}
                  hall={hall}
                  summary={
                    hall.candidates.length
                      ? tr("No. {{first}} – {{last}} in the order · {{count}} candidates", { first, last, count: hall.candidates.length })
                      : tr("No candidates")
                  }
                  list={list}
                  expanded={needle ? list.length > 0 : Boolean(open[key])}
                  onToggle={() => setOpen((current) => ({ ...current, [key]: !current[key] }))}
                  searching={Boolean(needle)}
                />
              );
            })}

            {paper.unplaced.length > 0 && (
              <div className="rounded-4 border p-2 d-flex flex-column gap-2" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
                <span className="d-flex align-items-center gap-1 fw-medium text-old-lace-700">
                  <TriangleAlert size={14} />
                  {tr("{{count}} without a hall", { count: paper.unplaced.length })}
                </span>
                <CandidateList list={paper.unplaced.filter((c) => matches(c, needle))} />
              </div>
            )}
          </section>
        ))}
      </div>
      <div className="drawer-footer border-top px-3 py-2 font-size-sm">
        <Button variant="secondary" className="ms-auto" onClick={handleClose}>
          <T>Done</T>
        </Button>
      </div>
    </>
  );
}

export default PaperSeating;
