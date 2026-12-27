import { useMemo, useState } from "react";
import Button from "../../components/Buttons/Button";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import { SegmentedTabs } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import T, { tr } from "../../i18n/T";
import "../../styles/constraintWizard.css";
import { entranceRows, groupTitle, listName, sittingDate, sittingTime } from "./candidateSheetsPdf";

// The segmented tabs take their look from the wizard's .cw scope: keep only that, not its frame.
const TABS_SCOPE = { height: "auto", background: "transparent" };
// An entrance list can run to hundreds of names: the first ones, then the rest on demand.
const FIRST_ROWS = 40;

const specialtyOf = (group) => [group.specialty_name, group.level_name].filter(Boolean).join(" ");

/**
 * The lists of the download before it is made, across the drawer's width.
 * Tabs pick the sitting (when there are several) and the sheet; door lists
 * then show a tab per hall. `pages` come from sheetPages(), the list the PDF
 * is built from, so only what will print can be picked here.
 */
function SheetPreview({ pages, examLabel }) {
  const sittings = useMemo(() => {
    const byKey = new Map();
    pages.forEach((page) => {
      if (!byKey.has(page.sitting.key)) byKey.set(page.sitting.key, { sitting: page.sitting, entrance: false, halls: [] });
      const entry = byKey.get(page.sitting.key);
      if (page.kind === "entrance") entry.entrance = true;
      else entry.halls.push(page.hall);
    });
    return [...byKey.values()];
  }, [pages]);

  const [sittingKey, setSittingKey] = useState(null);
  const [kind, setKind] = useState(null);
  const [hallId, setHallId] = useState(null);
  const current = sittings.find((entry) => entry.sitting.key === sittingKey) ?? sittings[0];
  if (!current) return null;

  const kinds = [
    ...(current.entrance ? [{ key: "entrance", label: tr("Where to sit") }] : []),
    ...(current.halls.length ? [{ key: "door", label: tr("Door lists"), count: current.halls.length }] : []),
  ];
  const shownKind = kinds.some((item) => item.key === kind) ? kind : kinds[0].key;
  const hall = current.halls.find((item) => item.hall_id === hallId) ?? current.halls[0];
  const { sitting } = current;

  return (
    <div className="d-flex flex-column gap-2">
      <div className="cw d-flex flex-row flex-wrap align-items-center gap-2" style={TABS_SCOPE}>
        {sittings.length > 1 && (
          <div className="d-flex" style={{ minWidth: 0, maxWidth: "100%" }}>
          <SegmentedTabs
            ariaLabel={tr("Sittings")}
            activeKey={sitting.key}
            onChange={setSittingKey}
            tabs={sittings.map((entry) => ({
              key: entry.sitting.key,
              label: `${sittingDate(entry.sitting, "EEE d MMM")} · ${entry.sitting.start_time}`,
              fullLabel: `${sittingDate(entry.sitting)}, ${sittingTime(entry.sitting)}`,
            }))}
          />
          </div>
        )}
        {kinds.length > 1 && (
          <div className="d-flex">
            <SegmentedTabs ariaLabel={tr("Sheet")} activeKey={shownKind} onChange={setKind} tabs={kinds} />
          </div>
        )}
      </div>

      {shownKind === "door" && current.halls.length > 1 && (
        <div className="cw d-flex flex-row" style={TABS_SCOPE}>
          <SegmentedTabs
            ariaLabel={tr("Halls")}
            activeKey={hall.hall_id}
            onChange={setHallId}
            tabs={current.halls.map((item) => ({
              key: item.hall_id,
              label: item.hall_name ?? tr("Hall"),
              fullLabel: tr("{{hall}}: {{count}} candidates", { hall: item.hall_name ?? tr("Hall"), count: item.candidate_count }),
              count: item.candidate_count,
            }))}
          />
        </div>
      )}

      <article
        className="border rounded-3 p-2 d-flex flex-column gap-2"
        style={{ backgroundColor: "var(--surface-card, #fff)" }}
      >
        {shownKind === "entrance" ? (
          <EntrancePage key={sitting.key} examLabel={examLabel} sitting={sitting} />
        ) : (
          <DoorPage examLabel={examLabel} sitting={sitting} hall={hall} />
        )}
      </article>
    </div>
  );
}

function PageHeader({ examLabel, title, lines, aside }) {
  return (
    <header className="d-flex align-items-end justify-content-between gap-2 border-bottom pb-2">
      <div className="d-flex flex-column" style={{ minWidth: 0 }}>
        <span className="font-size-xs text-iron-500 text-truncate">{examLabel}</span>
        <span className="fw-semibold" style={{ fontSize: "1.375rem" }}>{title}</span>
        {lines.filter(Boolean).map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
      {aside}
    </header>
  );
}

const Th = ({ children, className = "", style }) => (
  <th className={`font-size-xs fw-medium text-nowrap ${className}`} style={style}>{children}</th>
);

/** Which exam a row is for, short: the specialty, then the course code. The full name is on hover. */
function ExamCell({ group }) {
  return (
    <td title={groupTitle(group)} style={{ maxWidth: "16rem" }}>
      <span className="d-flex flex-column" style={{ minWidth: 0 }}>
        <span className="text-truncate">{specialtyOf(group) || tr("Exam")}</span>
        <span className="font-size-xs text-iron-500 text-truncate">{group.course_code ?? group.course_title}</span>
      </span>
    </td>
  );
}

function EntrancePage({ examLabel, sitting }) {
  const rows = useMemo(() => entranceRows(sitting), [sitting]);
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const needle = query.trim().toLowerCase();
  const found = needle
    ? rows.filter((row) => `${row.list_name} ${row.matricule ?? ""}`.toLowerCase().includes(needle))
    : rows;
  const shown = showAll || needle ? found : found.slice(0, FIRST_ROWS);

  return (
    <>
      <PageHeader
        examLabel={examLabel}
        title={tr("Where to sit")}
        lines={[`${sittingDate(sitting)}, ${sittingTime(sitting)}`, tr("Find your name, then go to your hall and seat.")]}
        aside={
          <div className="flex-shrink-0" style={{ width: "15rem" }}>
            <SearchInput
              size="sm"
              value={query}
              onChange={setQuery}
              enableShortcut={false}
              placeholder={tr("Find a candidate")}
            />
          </div>
        }
      />
      {found.length === 0 ? (
        <span className="text-iron-500 py-2"><T>No candidate matches this search.</T></span>
      ) : (
        <table className="table table-sm table-bordered mb-0 font-size-sm align-middle">
          <thead>
            <tr>
              <Th><T>Name</T></Th>
              <Th><T>Matricule</T></Th>
              <Th><T>Exam</T></Th>
              <Th><T>Hall</T></Th>
              <Th className="text-center"><T>Seat</T></Th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={`${row.student_id}-${row.hall_name}-${row.seat}`}>
                <td className="fw-semibold text-nowrap">{row.list_name}</td>
                <td className="text-nowrap">{row.matricule ?? "—"}</td>
                <ExamCell group={row.group} />
                <td className="fw-semibold text-nowrap">{row.hall_name ?? "—"}</td>
                <td className="fw-semibold text-center">{row.seat}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {shown.length < found.length && (
        <Button variant="link" size="sm" className="align-self-start px-0" onClick={() => setShowAll(true)}>
          {tr("Show all {{count}} candidates", { count: found.length })}
        </Button>
      )}
    </>
  );
}

function DoorPage({ examLabel, sitting, hall }) {
  return (
    <>
      <PageHeader
        examLabel={examLabel}
        title={hall.hall_name ?? tr("Hall")}
        lines={[
          [hall.hall_location, `${sittingDate(sitting)}, ${sittingTime(sitting)}`].filter(Boolean).join("  ·  "),
          tr("{{count}} candidates", { count: hall.candidate_count }),
        ]}
      />
      {hall.groups.map((group) => (
        <section key={`${group.exam_id}-${group.course_code}`} className="d-flex flex-column gap-1">
          <span className="d-flex flex-column">
            <span className="fw-semibold">{groupTitle(group) || tr("Exam")}</span>
            <span className="font-size-xs text-iron-500">
              {group.candidates.length
                ? tr("Seats {{first}}–{{last}}", { first: group.first_seat, last: group.first_seat + group.candidates.length - 1 })
                : tr("{{count}} seats · candidate order not set yet", { count: group.seats })}
            </span>
          </span>
          {group.candidates.length > 0 && (
            <table className="table table-sm table-bordered mb-0 font-size-sm align-middle">
              <thead>
                <tr>
                  <Th className="text-center" style={{ width: "4rem" }}><T>Seat</T></Th>
                  <Th style={{ width: "10rem" }}><T>Matricule</T></Th>
                  <Th><T>Name</T></Th>
                </tr>
              </thead>
              <tbody>
                {group.candidates.map((candidate) => (
                  <tr key={candidate.student_id}>
                    <td className="fw-semibold text-center">{candidate.seat}</td>
                    <td>{candidate.matricule ?? "—"}</td>
                    <td>{listName(candidate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ))}
    </>
  );
}

export default SheetPreview;
