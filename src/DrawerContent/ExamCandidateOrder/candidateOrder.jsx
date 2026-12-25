import { ArrowDownAZ, MapPin, Shuffle } from "lucide-react";
import { format } from "date-fns";
import { toDate } from "../../components/CreationFlow/CreationFlow";
import T, { tr } from "../../i18n/T";

/** The two ways an exam's candidates can be ordered before they fill the halls. */
export const ORDER_METHODS = [
  {
    key: "alphabetical",
    icon: ArrowDownAZ,
    get title() { return tr("Alphabetical"); },
    get description() { return tr("By last name, A to Z. Easy to find a name on the hall list."); },
  },
  {
    key: "random",
    icon: Shuffle,
    get title() { return tr("Random"); },
    get description() { return tr("Shuffled, so classmates who usually sit together are split across halls."); },
  },
];

export const methodLabel = (method) => ORDER_METHODS.find((option) => option.key === method)?.title ?? "—";

export const paperDate = (paper) => {
  const date = toDate(paper?.date);
  return date ? format(date, "EEE d MMM") : "—";
};

/**
 * Papers with the same halls and seat counts get the same candidates in each
 * hall, so they are shown once. Each group keeps its papers in timetable order.
 * A resit paper (with its own `candidate_count`) seats only its course's
 * students, so it is never grouped with another.
 */
export function groupPapers(papers = []) {
  const groups = new Map();
  papers.forEach((paper) => {
    const halls = paper.halls.map((hall) => `${hall.hall_id}:${hall.seats}`).join("|");
    const key = paper.candidate_count != null || !halls ? `paper-${paper.id}` : halls;
    if (!groups.has(key)) groups.set(key, { key, papers: [], halls: paper.halls, unplaced: paper.unplaced ?? [] });
    groups.get(key).papers.push(paper);
  });
  return [...groups.values()];
}

/** "Algorithms, Databases +3": the papers of a group, for a chip or a heading. */
export function papersLabel(papers, shown = 2) {
  const names = papers.map((paper) => paper.course_title ?? paper.course_code ?? tr("Paper"));
  const rest = names.length - shown;
  return rest > 0 ? `${names.slice(0, shown).join(", ")} +${rest}` : names.join(", ");
}

/** Each hall's place in the order: hall 1 takes candidates 1–120, hall 2 the next ones… */
export function hallRanges(halls, candidateCount) {
  let start = 1;
  return halls.map((hall) => {
    const first = start;
    const last = Math.min(start + hall.seats - 1, candidateCount);
    start += hall.seats;
    return { ...hall, first, last, filled: Math.max(0, last - first + 1) };
  });
}

/** One hall of a paper: its name and location, and which places of the order it takes. */
export function HallLine({ hall, trailing }) {
  return (
    <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
      <span
        className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0"
        style={{ width: "2rem", height: "2rem" }}
      >
        <MapPin size={14} />
      </span>
      <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
        <span className="fw-medium text-truncate" title={hall.hall_name ?? undefined}>
          {hall.hall_name ?? <T>Unnamed hall</T>}
        </span>
        <span className="font-size-xs text-iron-500 text-truncate" title={hall.hall_location ?? undefined}>
          {hall.hall_location || tr("{{count}} seats", { count: hall.seats })}
        </span>
      </div>
      {trailing}
    </div>
  );
}
