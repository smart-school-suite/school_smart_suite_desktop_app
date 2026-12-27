import { CircleCheck, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { FlowFooter, FlowNote, FlowSkeleton, FlowStep } from "../../components/CreationFlow/CreationFlow";
import QueryErrorState from "../../components/errors/QueryErrorState";
import { useCandidateOrder, useCandidateOrderSource, useConfigureCandidateOrder } from "../../hooks/examCandidateOrder";
import T, { tr } from "../../i18n/T";
import CandidateHallLists from "./CandidateHallLists";
import { groupPapers, HallLine, hallRanges, ORDER_METHODS, paperDate, papersLabel } from "./candidateOrder";

const STEPS = ["Order", "Hall split"];

/**
 * Gives an exam's candidates their halls: choose how they are ordered, check
 * how many each hall of each paper takes, then save. Once saved the drawer
 * shows the hall lists.
 */
function ConfigureCandidateOrder({ drawerData, handleClose }) {
  const source = useCandidateOrderSource();
  const examId = source.idOf(drawerData);
  const { data, isLoading, error, refetch } = useCandidateOrder(examId);
  const { mutate: configure, isPending } = useConfigureCandidateOrder();
  const order = data?.data;
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState(null);
  const [saved, setSaved] = useState(false);
  const chosen = method ?? order?.order?.method ?? "alphabetical";
  const groups = useMemo(() => groupPapers(order?.papers), [order?.papers]);

  if (saved) return <CandidateHallLists drawerData={drawerData} handleClose={handleClose} />;
  if (isLoading) return <FlowSkeleton />;
  if (error) {
    return (
      <div className="p-2">
        <QueryErrorState error={error} fallbackTitle={tr("Couldn't load this exam's halls")} onRetry={refetch} />
      </div>
    );
  }

  const candidateCount = order?.candidate_count ?? 0;
  // A resit paper is sat only by the students resitting its course.
  const short = (order?.papers ?? []).filter((paper) => paper.seat_count < (paper.candidate_count ?? candidateCount));
  const state = order?.order ?? {};
  const context = [order?.exam?.exam_name, order?.exam?.specialty_name].filter(Boolean).join(" · ");
  const save = () =>
    configure({ examId, method: chosen }, { onSuccess: () => setSaved(true) });

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pt-3 pb-2 d-flex flex-column gap-4 font-size-sm">
        {step === 1 && (
          <FlowStep number={1} total={STEPS.length} title={tr("How should candidates be ordered?")} context={context}>
            <div className="d-flex flex-column gap-3">
              <span className="text-iron-500">
                {source.perPaper
                  ? tr(
                      "{{count}} students resit at least one course. Each paper's halls take the students resitting it, in this order: the first hall takes the first ones up to its capacity, then the next hall. The invigilators seat them inside each hall.",
                      { count: candidateCount },
                    )
                  : tr(
                      "{{count}} candidates fill each paper's halls in this order: the first hall takes the first ones up to its capacity, then the next hall. The invigilators seat them inside each hall.",
                      { count: candidateCount },
                    )}
              </span>
              <div className="d-flex flex-column gap-2" role="radiogroup" aria-label={tr("Candidate order")}>
                {ORDER_METHODS.map((option) => (
                  <MethodCard
                    key={option.key}
                    option={option}
                    selected={chosen === option.key}
                    onSelect={() => setMethod(option.key)}
                  />
                ))}
              </div>
              {state.status === "outdated" && (
                <FlowNote>
                  {state.added_since > 0
                    ? tr("{{count}} candidates were added since the last order. Saving gives them a hall.", { count: state.added_since })
                    : tr("Candidates were removed since the last order. Saving closes the gaps.")}
                </FlowNote>
              )}
              {state.status === "configured" && (
                <FlowNote>
                  {chosen === "random"
                    ? tr("Saving shuffles the candidates again and replaces the current hall lists.")
                    : tr("Saving replaces the current hall lists.")}
                </FlowNote>
              )}
            </div>
          </FlowStep>
        )}

        {step === 2 && (
          <FlowStep number={2} total={STEPS.length} title={tr("Check the hall split")} context={context}>
            <div className="d-flex flex-column gap-3">
              {short.length > 0 && <ShortNote papers={short} candidateCount={candidateCount} />}
              {groups.map((group) => (
                <HallSplit key={group.key} group={group} candidateCount={candidateCount} />
              ))}
            </div>
          </FlowStep>
        )}
      </div>

      <FlowFooter
        backLabel={step === 1 ? tr("Cancel") : tr(STEPS[0])}
        onBack={() => (step === 1 ? handleClose?.() : setStep(1))}
        primaryLabel={step === 1 ? tr("Next") : tr("Save order")}
        onPrimary={() => (step === 1 ? setStep(2) : save())}
        canContinue={candidateCount > 0 && groups.length > 0 && !isPending}
        isPending={isPending}
      />
    </>
  );
}

function MethodCard({ option, selected, onSelect }) {
  const Icon = option.icon;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`rounded-4 p-2 d-flex align-items-start gap-2 text-start w-100 transparent-bg ${selected ? "" : "semester-choice border"}`}
      style={{
        backgroundColor: "var(--surface-card, #fff)",
        ...(selected && { border: "1px solid var(--primary-color-500)" }),
      }}
    >
      <span
        className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0"
        style={{ width: "2.25rem", height: "2.25rem" }}
      >
        <Icon size={16} />
      </span>
      <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
        <span className="fw-semibold">{option.title}</span>
        <span className="font-size-xs text-iron-500">{option.description}</span>
      </span>
      {selected && <CircleCheck size={16} className="text-primary-500 flex-shrink-0" />}
    </button>
  );
}

/** One set of papers that use the same halls, and which places of the order each hall takes. */
export function HallSplit({ group, candidateCount: examCount }) {
  // A resit paper counts only its own students.
  const candidateCount = group.papers[0]?.candidate_count ?? examCount;
  const ranges = hallRanges(group.halls, candidateCount);
  const seats = group.halls.reduce((sum, hall) => sum + hall.seats, 0);
  const unplaced = Math.max(0, candidateCount - seats);
  const dates = [...new Set(group.papers.map(paperDate))];

  return (
    <section
      className="rounded-4 border p-2 d-flex flex-column gap-2"
      style={{ backgroundColor: "var(--surface-card, #fff)" }}
    >
      <div className="d-flex flex-column" style={{ minWidth: 0 }}>
        <span className="fw-semibold text-truncate" title={group.papers.map((paper) => paper.course_title).join("\n")}>
          {papersLabel(group.papers)}
        </span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {group.papers.length === 1
            ? [
                dates[0],
                `${group.papers[0].start_time} – ${group.papers[0].end_time}`,
                group.papers[0].candidate_count != null ? tr("{{count}} candidates", { count: group.papers[0].candidate_count }) : null,
              ].filter(Boolean).join(" · ")
            : tr("{{count}} papers · {{dates}}", { count: group.papers.length, dates: dates.join(", ") })}
        </span>
      </div>
      <div className="d-flex flex-column gap-2 border-top pt-2">
        {ranges.map((hall) => (
          <HallLine
            key={hall.id}
            hall={hall}
            trailing={
              <span className="d-flex flex-column align-items-end flex-shrink-0 font-size-xs">
                <span className="fw-semibold tabular-nums">
                  {hall.filled > 0 ? `${hall.first} – ${hall.last}` : "—"}
                </span>
                <span className="text-iron-500 tabular-nums">
                  {tr("{{filled}} of {{seats}} seats", { filled: hall.filled, seats: hall.seats })}
                </span>
              </span>
            }
          />
        ))}
        {unplaced > 0 && (
          <span className="d-flex align-items-center gap-1 font-size-xs text-old-lace-700">
            <TriangleAlert size={13} className="flex-shrink-0" />
            {tr("The last {{count}} candidates have no hall on these papers.", { count: unplaced })}
          </span>
        )}
      </div>
    </section>
  );
}

function ShortNote({ papers, candidateCount: examCount }) {
  const fewest = Math.min(...papers.map((paper) => paper.seat_count));
  // With resits, the paper short of seats the most says how many it has.
  const candidateCount = papers.find((paper) => paper.seat_count === fewest)?.candidate_count ?? examCount;
  return (
    <div className="d-flex align-items-start gap-2 rounded-3 border p-2 font-size-xs" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
      <TriangleAlert size={14} className="text-old-lace-500 flex-shrink-0 mt-1" />
      <span className="text-iron-500">
        <T>Some papers' halls hold fewer candidates than sit them.</T>{" "}
        {tr("{{papers}} papers hold as few as {{seats}} of {{count}}. Generate the timetable again with more halls, or the last candidates in the order sit without a hall.", {
          papers: papers.length,
          seats: fewest,
          count: candidateCount,
        })}
      </span>
    </div>
  );
}

export default ConfigureCandidateOrder;
