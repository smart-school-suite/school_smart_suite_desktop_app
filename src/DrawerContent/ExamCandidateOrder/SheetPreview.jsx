import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { entranceRows, groupTitle, listName, sittingDate, sittingTime } from "./candidateSheetsPdf";

const pageTitle = (page) => (page.kind === "entrance" ? tr("Where to sit") : page.hall.hall_name ?? tr("Hall"));

/**
 * The pages of the download before it is made: a list of every page on the
 * left, the chosen page on the right, laid out as it prints. `pages` come
 * from sheetPages(), the same list the PDF is built from.
 */
function SheetPreview({ pages, examLabel }) {
  const [index, setIndex] = useState(0);
  // The pages change when a sitting or sheet is unticked: stay in range.
  useEffect(() => setIndex((current) => Math.min(current, Math.max(pages.length - 1, 0))), [pages.length]);
  const page = pages[index];
  if (!page) return null;

  let lastSitting = null;
  return (
    <div className="d-flex gap-3 align-items-start">
      <nav
        aria-label={tr("Lists")}
        className="d-flex flex-column flex-shrink-0 position-sticky top-0"
        style={{ width: "13rem" }}
      >
        {pages.map((item, at) => {
          const heading = item.sitting.key !== lastSitting;
          lastSitting = item.sitting.key;
          return (
            <div key={item.key} className="d-flex flex-column">
              {heading && (
                <span className={`font-size-xs text-iron-500 px-2 pb-1 ${at ? "pt-2" : ""}`}>
                  {sittingDate(item.sitting, "EEE d MMM")} · {item.sitting.start_time}
                </span>
              )}
              <button
                type="button"
                onClick={() => setIndex(at)}
                aria-current={at === index ? "page" : undefined}
                className={`transparent-bg border-0 rounded-3 px-2 py-1 text-start d-flex align-items-center justify-content-between gap-2 ${
                  at === index ? "primary-background-50 color-primary fw-medium" : ""
                }`}
              >
                <span className="text-truncate">{pageTitle(item)}</span>
                <span className="font-size-xs text-iron-500 flex-shrink-0">{at + 1}</span>
              </button>
            </div>
          );
        })}
      </nav>

      <div className="flex-grow-1 d-flex flex-column gap-2" style={{ minWidth: 0 }}>
        <div className="d-flex align-items-center justify-content-between">
          <span className="font-size-xs text-iron-500">
            {tr("List {{page}} of {{total}}", { page: index + 1, total: pages.length })}
          </span>
          <div className="d-flex gap-1">
            <Button
              variant="secondary"
              size="sm"
              icon={ChevronLeft}
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
              aria-label={tr("Previous list")}
            />
            <Button
              variant="secondary"
              size="sm"
              icon={ChevronRight}
              disabled={index === pages.length - 1}
              onClick={() => setIndex(index + 1)}
              aria-label={tr("Next list")}
            />
          </div>
        </div>
        <article
          className="border rounded-3 p-2 d-flex flex-column gap-2"
          style={{ backgroundColor: "var(--surface-card, #fff)" }}
          aria-label={pageTitle(page)}
        >
          {page.kind === "entrance" ? (
            <EntrancePage examLabel={examLabel} sitting={page.sitting} />
          ) : (
            <DoorPage examLabel={examLabel} sitting={page.sitting} hall={page.hall} />
          )}
        </article>
      </div>
    </div>
  );
}

function PageHeader({ examLabel, title, lines }) {
  return (
    <header className="d-flex flex-column border-bottom pb-2">
      <span className="font-size-xs text-iron-500">{examLabel}</span>
      <span className="fw-semibold" style={{ fontSize: "1.375rem" }}>{title}</span>
      {lines.filter(Boolean).map((line) => (
        <span key={line}>{line}</span>
      ))}
    </header>
  );
}

function EntrancePage({ examLabel, sitting }) {
  const rows = entranceRows(sitting);
  return (
    <>
      <PageHeader
        examLabel={examLabel}
        title={tr("Where to sit")}
        lines={[`${sittingDate(sitting)}, ${sittingTime(sitting)}`, tr("Find your name, then go to your hall and seat.")]}
      />
      <table className="table table-sm table-bordered mb-0 font-size-sm align-middle">
        <thead>
          <tr>
            <th className="font-size-xs fw-medium"><T>Name</T></th>
            <th className="font-size-xs fw-medium"><T>Matricule</T></th>
            <th className="font-size-xs fw-medium"><T>Exam</T></th>
            <th className="font-size-xs fw-medium"><T>Hall</T></th>
            <th className="font-size-xs fw-medium text-center"><T>Seat</T></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.student_id}-${row.hall_name}-${row.seat}`}>
              <td className="fw-semibold text-nowrap">{row.list_name}</td>
              <td>{row.matricule ?? "—"}</td>
              <td className="font-size-xs text-iron-500">{groupTitle(row.group)}</td>
              <td className="fw-semibold text-nowrap">{row.hall_name ?? "—"}</td>
              <td className="fw-semibold text-center">{row.seat}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
                  <th className="font-size-xs fw-medium text-center" style={{ width: "4rem" }}><T>Seat</T></th>
                  <th className="font-size-xs fw-medium" style={{ width: "9rem" }}><T>Matricule</T></th>
                  <th className="font-size-xs fw-medium"><T>Name</T></th>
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
