import { ListOrdered, TriangleAlert } from "lucide-react";
import { Children, useMemo, useState } from "react";
import toast from "react-hot-toast";
import Button from "../../components/Buttons/Button";
import { FlowFooter, FlowNote, FlowSkeleton, FlowStep, dateSpan } from "../../components/CreationFlow/CreationFlow";
import EmptyState from "../../components/errors/EmptyState";
import Check from "../../components/FormComponents/InputComponents/Check";
import QueryErrorState from "../../components/errors/QueryErrorState";
import ToastDanger from "../../components/Toast/ToastDanger";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import {
  useCandidateOrderExams,
  useCandidateOrderSource,
  useCandidateSheets,
  useOrderManyCandidateOrders,
} from "../../hooks/examCandidateOrder";
import T, { tr } from "../../i18n/T";
import { downloadCandidateSheets, sheetPages, sittingDate, sittingTime } from "./candidateSheetsPdf";
import SheetPreview from "./SheetPreview";

const STEPS = 4;

/** The exams grouped by what they are (one exam type in one year), every specialty together. */
function examGroups(exams = []) {
  const groups = new Map();
  exams.forEach((exam) => {
    const key = [exam.exam_name, exam.semester, exam.academic_year].join("|");
    if (!groups.has(key)) {
      groups.set(key, { key, exam_name: exam.exam_name, semester: exam.semester, academic_year: exam.academic_year, exams: [] });
    }
    groups.get(key).exams.push(exam);
  });
  return [...groups.values()].map((group) => {
    const starts = group.exams.map((exam) => exam.start_date).filter(Boolean).sort();
    const ends = group.exams.map((exam) => exam.end_date).filter(Boolean).sort();
    return { ...group, start: starts[0], end: ends[ends.length - 1], ids: group.exams.map((exam) => exam.exam_id ?? exam.resit_exam_id) };
  });
}

/** The sittings by date, each date with its numbers for the picker. */
function datesOf(sittings = []) {
  const dates = new Map();
  sittings.forEach((sitting) => {
    if (!dates.has(sitting.date)) dates.set(sitting.date, { date: sitting.date, sittings: [] });
    dates.get(sitting.date).sittings.push(sitting);
  });
  return [...dates.values()].map((day) => ({
    ...day,
    halls: new Set(day.sittings.flatMap((sitting) => sitting.halls.map((hall) => hall.hall_id))).size,
    candidates: day.sittings.reduce((sum, sitting) => sum + sitting.halls.reduce((n, hall) => n + hall.candidate_count, 0), 0),
  }));
}

/** "First Semester Exam", with the semester only when the name doesn't already say it. */
const examTitle = (group) => {
  const name = group?.exam_name ?? "";
  const semester = group?.semester ?? "";
  const said = semester && name.toLowerCase().includes(semester.toLowerCase().replace(/\s*semester$/, ""));
  return [name, said ? null : semester].filter(Boolean).join(" · ");
};

const examLabelOf = (group) => [examTitle(group), group?.academic_year].filter(Boolean).join(" · ");

/** "1 hall", "3 halls". */
const count = (n, one, many) => `${n} ${n === 1 ? tr(one) : tr(many)}`;

/**
 * Downloads the lists posted on exam days, for every specialty at once:
 * choose the exam, then the dates, then which sittings and sheets. Door
 * lists go on each hall's door; the entrance list tells everyone their hall.
 * Exams whose candidate order is missing or out of date can be ordered here.
 */
function DownloadCandidateLists({ handleClose }) {
  const source = useCandidateOrderSource();
  const exams = useCandidateOrderExams();
  const groups = useMemo(() => examGroups(exams.data?.data), [exams.data]);
  const [step, setStep] = useState(1);
  const [groupKey, setGroupKey] = useState(null);
  const group = groups.find((item) => item.key === groupKey) ?? (groups.length === 1 ? groups[0] : null);
  const sheets = useCandidateSheets(step > 1 && group ? group.ids : []);
  const days = useMemo(() => datesOf(sheets.data?.data?.sittings), [sheets.data]);
  const [dates, setDates] = useState([]);
  const [skipped, setSkipped] = useState([]);
  const [door, setDoor] = useState(true);
  const [entrance, setEntrance] = useState(true);
  const [saving, setSaving] = useState(false);
  const order = useOrderManyCandidateOrders();

  if (exams.isLoading) return <FlowSkeleton />;
  if (exams.error) {
    return (
      <div className="p-2">
        <QueryErrorState error={exams.error} fallbackTitle={tr("Couldn't load the exams")} onRetry={exams.refetch} />
      </div>
    );
  }
  if (groups.length === 0) {
    return (
      <EmptyState mascot="empty" height="50dvh" mascotHeight="7rem" title={source.emptyTitle} description={source.emptyText} />
    );
  }

  const sittings = (sheets.data?.data?.sittings ?? []).filter((sitting) => dates.includes(sitting.date));
  const chosen = sittings.filter((sitting) => !skipped.includes(sitting.key));
  const pages = sheetPages(chosen, { door, entrance });
  const notReady = (sheets.data?.data?.exams ?? []).filter((exam) => exam.order?.status !== "configured");
  const examLabel = examLabelOf(group);
  const toggleDate = (date) => setDates((current) => (current.includes(date) ? current.filter((d) => d !== date) : [...current, date].sort()));
  const toggleSitting = (key) => setSkipped((current) => (current.includes(key) ? current.filter((k) => k !== key) : [...current, key]));

  const download = async () => {
    const span = chosen.length ? (chosen[0].date === chosen[chosen.length - 1].date ? chosen[0].date : `${chosen[0].date}_${chosen[chosen.length - 1].date}`) : "";
    setSaving(true);
    try {
      const result = await downloadCandidateSheets({
        examLabel,
        sittings: chosen,
        door,
        entrance,
        fileName: `${tr("candidate-lists")}-${(group?.exam_name ?? "exam").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${span}.pdf`,
      });
      // Closing the Save As dialog without saving is not a failure: stay here.
      if (result.cancelled) return;
      toast.custom(
        <ToastSuccess
          title={tr("Lists Saved")}
          description={
            result.path
              ? tr("Saved to {{path}}. Print them and post them before the exam starts.", { path: result.path })
              : tr("Print them and post them before the exam starts.")
          }
        />,
      );
      handleClose?.();
    } catch (error) {
      console.error("Candidate lists could not be saved:", error);
      toast.custom(
        <ToastDanger title={tr("Could Not Save the Lists")} description={tr("The PDF could not be saved. Please try again.")} />,
      );
    } finally {
      setSaving(false);
    }
  };

  const orderMissing = () =>
    order.mutate(
      { examIds: notReady.map((exam) => exam.exam_id), method: "alphabetical" },
      {
        onSuccess: () =>
          toast.custom(<ToastSuccess title={tr("Candidates Ordered")} description={tr("Every specialty now has names in its halls.")} />),
      },
    );

  const primary = {
    1: { label: tr("Next"), can: Boolean(group), run: () => setStep(2) },
    2: { label: tr("Next"), can: dates.length > 0, run: () => setStep(3) },
    3: { label: tr("Preview"), can: pages.length > 0 && !order.isPending, run: () => setStep(4) },
    4: { label: tr("Save PDF"), can: pages.length > 0 && !saving, run: download },
  }[step];

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pt-3 pb-2 d-flex flex-column gap-4 font-size-sm">
        {step === 1 && (
          <FlowStep number={1} total={STEPS} title={tr("Which exam?")}>
            <ChoiceList type="radio" label={tr("Exam")}>
              {groups.map((item) => (
                <ChoiceRow
                  key={item.key}
                  type="radio"
                  selected={group?.key === item.key}
                  onSelect={() => {
                    setGroupKey(item.key);
                    setDates([]);
                    setSkipped([]);
                  }}
                  title={examTitle(item)}
                  detail={[
                    count(item.exams.length, "specialty", "specialties"),
                    item.start && item.end ? dateSpan(item.start, item.end) : null,
                    item.academic_year,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                />
              ))}
            </ChoiceList>
          </FlowStep>
        )}

        {step === 2 && (
          <FlowStep number={2} total={STEPS} title={tr("Which dates?")} context={examLabel}>
            {sheets.isLoading ? (
              <FlowSkeleton />
            ) : sheets.error ? (
              <QueryErrorState error={sheets.error} fallbackTitle={tr("Couldn't load the halls")} onRetry={sheets.refetch} />
            ) : days.length === 0 ? (
              <span className="text-iron-500"><T>No paper of this exam has a date yet.</T></span>
            ) : (
              <ChoiceList type="checkbox" label={tr("Exam days")}>
                <AllRow
                  label={tr("All {{count}} exam days", { count: days.length })}
                  picked={dates.length}
                  total={days.length}
                  onChange={(all) => setDates(all ? days.map((day) => day.date) : [])}
                />
                {days.map((day) => (
                  <ChoiceRow
                    key={day.date}
                    type="checkbox"
                    selected={dates.includes(day.date)}
                    onSelect={() => toggleDate(day.date)}
                    title={sittingDate(day, "EEEE d MMMM")}
                    detail={[
                      count(day.sittings.length, "sitting", "sittings"),
                      count(day.halls, "hall", "halls"),
                      count(day.candidates, "candidate", "candidates"),
                    ].join(" · ")}
                  />
                ))}
              </ChoiceList>
            )}
          </FlowStep>
        )}

        {step === 3 && (
          <FlowStep number={3} total={STEPS} title={tr("What should be printed?")} context={examLabel}>
            <div className="d-flex flex-column gap-3">
              <FlowNote>
                {tr("Candidates are shared among halls by hall capacity. The lists give each candidate a hall, not a seat: the invigilators seat them.")}
              </FlowNote>
              {notReady.length > 0 && (
                <div className="border rounded-3 p-2 d-flex flex-column gap-2" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
                  <span className="d-flex align-items-center gap-2 fw-medium">
                    <TriangleAlert size={15} className="text-old-lace-600 flex-shrink-0" />
                    {notReady.length === 1
                      ? tr("1 specialty has no names in its halls yet")
                      : tr("{{count}} specialties have no names in their halls yet", { count: notReady.length })}
                  </span>
                  <ul className="list-unstyled m-0 d-flex flex-column gap-1 font-size-xs text-iron-600" style={{ paddingLeft: "1.5rem" }}>
                    {notReady.map((exam) => (
                      <li key={exam.exam_id}>
                        {[exam.specialty_name, exam.level_name].filter(Boolean).join(" ") || tr("Exam")}
                        {" · "}
                        {exam.order?.status === "outdated" ? tr("order out of date") : tr("no candidate order")}
                      </li>
                    ))}
                  </ul>
                  <div className="d-flex align-items-center gap-2" style={{ paddingLeft: "1.5rem" }}>
                    <Button size="sm" variant="secondary" icon={ListOrdered} loading={order.isPending} onClick={orderMissing}>
                      <T>Order them alphabetically</T>
                    </Button>
                    <span className="font-size-xs text-iron-500"><T>Otherwise their halls show how many they hold, without names.</T></span>
                  </div>
                </div>
              )}

              <div className="d-flex flex-column gap-2">
                <span className="fw-medium"><T>Sittings</T></span>
                <ChoiceList type="checkbox" label={tr("Sittings")}>
                  {sittings.length > 1 && (
                    <AllRow
                      label={tr("All {{count}} sittings", { count: sittings.length })}
                      picked={chosen.length}
                      total={sittings.length}
                      onChange={(all) => setSkipped(all ? [] : sittings.map((sitting) => sitting.key))}
                    />
                  )}
                  {sittings.map((sitting) => (
                  <ChoiceRow
                    key={sitting.key}
                    type="checkbox"
                    selected={!skipped.includes(sitting.key)}
                    onSelect={() => toggleSitting(sitting.key)}
                    title={`${sittingDate(sitting, "EEE d MMM")} · ${sittingTime(sitting)}`}
                    detail={sitting.halls
                      .map((hall) => `${hall.hall_name ?? tr("Hall")} (${hall.candidate_count})`)
                      .join(" · ")}
                    note={
                      sitting.unplaced.length
                        ? tr("{{count}} without a hall: the halls are full", {
                            count: sitting.unplaced.reduce((sum, item) => sum + item.count, 0),
                          })
                        : null
                    }
                  />
                  ))}
                </ChoiceList>
              </div>

              <div className="d-flex flex-column gap-2">
                <span className="fw-medium"><T>Sheets</T></span>
                <ChoiceList type="checkbox" label={tr("Sheets")}>
                <ChoiceRow
                  type="checkbox"
                  selected={door}
                  onSelect={() => setDoor(!door)}
                  title={tr("Door lists")}
                  detail={tr("One page per hall: who sits there. Also the invigilators' roll call.")}
                />
                <ChoiceRow
                  type="checkbox"
                  selected={entrance}
                  onSelect={() => setEntrance(!entrance)}
                  title={tr("Entrance list")}
                  detail={tr("Every candidate A to Z with their hall, for the main notice board.")}
                />
                </ChoiceList>
              </div>
              {pages.length > 0 && <FlowNote>{count(pages.length, "list to print", "lists to print")}</FlowNote>}
            </div>
          </FlowStep>
        )}

        {step === 4 && (
          <FlowStep number={4} total={STEPS} title={tr("Preview")} context={examLabel}>
            <SheetPreview pages={pages} examLabel={examLabel} />
          </FlowStep>
        )}
      </div>

      <FlowFooter
        backLabel={step === 1 ? tr("Cancel") : tr("Back")}
        onBack={() => (step === 1 ? handleClose?.() : setStep(step - 1))}
        primaryLabel={primary.label}
        onPrimary={primary.run}
        canContinue={primary.can}
        isPending={saving}
      />
    </>
  );
}

/** One bordered list of choices; its rows are split by dividers. */
function ChoiceList({ type, label, children }) {
  return (
    <div
      role={type === "radio" ? "radiogroup" : "group"}
      aria-label={label}
      className="border rounded-3 d-flex flex-column overflow-hidden"
      style={{ backgroundColor: "var(--surface-card, #fff)" }}
    >
      {Children.toArray(children).map((child, index) => (
        <div key={child.key ?? index} style={index ? DIVIDER : undefined}>
          {child}
        </div>
      ))}
    </div>
  );
}

const ROW = "d-flex align-items-start gap-2 p-2 m-0 w-100 pointer-cursor";
const DIVIDER = { borderTop: "1px solid var(--bs-border-color)" };

/** A choice in a list: a radio (one exam) or a check (dates, sittings, sheets). Clicking anywhere on it picks it. */
function ChoiceRow({ type, selected, onSelect, title, detail, note }) {
  return (
    <label className={ROW}>
      <span className="flex-shrink-0 d-flex" style={{ paddingTop: "0.125rem" }}>
        {type === "radio" ? (
          <input type="radio" className="form-check-input m-0" checked={selected} onChange={onSelect} />
        ) : (
          <Check checked={selected} onChange={onSelect} size="1rem" />
        )}
      </span>
      <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
        <span className="fw-medium">{title}</span>
        {detail && <span className="font-size-xs text-iron-500">{detail}</span>}
        {note && <span className="font-size-xs text-old-lace-700">{note}</span>}
      </span>
    </label>
  );
}

/** The list's first row: picks or clears every row, and shows a dash when only some are picked. */
function AllRow({ label, picked, total, onChange }) {
  return (
    <label className={`${ROW} text-iron-500`}>
      <span className="flex-shrink-0 d-flex">
        <Check
          checked={picked === total}
          indeterminate={picked > 0 && picked < total}
          onChange={() => onChange(picked < total)}
          size="1rem"
        />
      </span>
      <span>{label}</span>
    </label>
  );
}

export default DownloadCandidateLists;
