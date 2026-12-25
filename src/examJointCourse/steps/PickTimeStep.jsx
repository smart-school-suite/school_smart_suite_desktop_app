import { ArrowRight, Circle, CircleCheck, Coffee, DoorOpen, RefreshCw, ThumbsUp, TriangleAlert, UserRound, UserRoundCheck } from "lucide-react";
import CustomModal from "../../components/Modals/Modal";
import { MODAL_SIZE } from "@/constants/ui";
import LinkedSpecialtiesDialog, { examNoun, exclusionReason } from "./LinkedSpecialtiesDialog";
import { Children, useEffect, useLayoutEffect, useRef, useState } from "react";
import { EmptyState, Section, TabPanel, TimeSpan, WizardFooter, WizardStep } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { formatExamDate } from "../../examTimetable/constraints/fields";
import { formatDuration, formatTime } from "../../utils/semesterTimetable/timeUtils";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
/** Milliseconds until the proposal expires, refreshed every 15 seconds. */
const useTimeLeft = (expiresAt) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);
  return expiresAt ? Math.max(0, new Date(expiresAt).getTime() - now) : null;
};

const RING = { size: 18, stroke: 2.5 };

/** How long the free times are kept: a small ring that empties as they age, then the minutes left. */
function ExpiryRing({ msLeft, totalMs }) {
  const minutesLeft = Math.ceil(msLeft / 60_000);
  const expired = msLeft === 0;
  const tone = expired || minutesLeft <= 5 ? "var(--cw-warn-ink)" : "var(--primary-color-500)";
  const radius = (RING.size - RING.stroke) / 2;
  const length = 2 * Math.PI * radius;
  const fraction = totalMs > 0 ? Math.min(1, msLeft / totalMs) : 0;
  return (
    <span className="d-inline-flex align-items-center gap-2" role="timer" aria-label={expired ? tr("Results expired") : tr("Results expire in {{minutesLeft}} min", { minutesLeft })}>
      <svg width={RING.size} height={RING.size} viewBox={`0 0 ${RING.size} ${RING.size}`} aria-hidden="true" className="flex-shrink-0" style={{ transform: "rotate(-90deg)" }}>
        <circle cx={RING.size / 2} cy={RING.size / 2} r={radius} fill="none" stroke="var(--cw-line)" strokeWidth={RING.stroke} />
        <circle
          cx={RING.size / 2}
          cy={RING.size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={RING.stroke}
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - fraction)}
          style={{ transition: "stroke-dashoffset 0.6s ease, stroke 0.2s ease" }}
        />
      </svg>
      <span aria-hidden="true" style={expired || minutesLeft <= 5 ? { color: tone } : undefined}>
        {expired ? tr("Expired") : tr("{{minutesLeft}} min left", { minutesLeft })}
      </span>
    </span>
  );
}

const plural = (count, word) => `${Number(count ?? 0).toLocaleString()} ${word}${count === 1 ? "" : "s"}`;

/** One fact that can differ between two times; the date, course and candidate count are the same for all of them. */
const Fact = ({ icon: FactIcon, title, children }) => (
  <span className="d-inline-flex align-items-start gap-2" title={title}>
    <FactIcon size={14} strokeWidth={1.75} aria-hidden="true" className="flex-shrink-0" style={{ marginTop: 3 }} />
    {children}
  </span>
);

/**
 * One free time. The time leads; below it only what tells two times apart:
 * free hall seats, invigilators (when they are checked) and the break from the students' other exam that day.
 */
function ExamTimeCard({ time, selected, recommended, disabled, onSelect, invigilatorsChecked = true }) {
  const choose = () => !disabled && onSelect();
  return (
    <div
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onClick={choose}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          choose();
        }
      }}
      className={`card rounded-4 w-100 h-100 d-flex flex-column border-1 border-solid ${
        selected ? "border-primary-500 bg-primary-50" : "border-iron-200 bg-white"
      } ${disabled ? "opacity-50" : "pointer-cursor hover-border-primary-300"}`}
      style={{ padding: "0.875rem 1rem", gap: "0.75rem" }}
    >
      <div className="d-flex flex-row flex-wrap align-items-start justify-content-between gap-2">
        <span className="font-size-md text-nowrap lh-sm">
          <TimeSpan start={time.start_time} end={time.end_time} />
        </span>
        <span className="d-flex flex-row flex-wrap-reverse align-items-center justify-content-end column-gap-2 row-gap-1 ms-auto" style={{ minHeight: "1.5rem" }}>
          {recommended && (
            <span className="d-inline-flex align-items-center gap-1 font-size-xs fw-medium text-fern-600">
              <ThumbsUp size={12} strokeWidth={2} aria-hidden="true" />
              <T>Recommended</T>
            </span>
          )}
          {selected ? (
            <CircleCheck size={20} strokeWidth={2} className="text-primary-500" aria-hidden="true" />
          ) : (
            <Circle size={20} strokeWidth={1.75} className="text-iron-400" aria-hidden="true" />
          )}
        </span>
      </div>

      <div className="d-flex flex-column font-size-sm" style={{ color: "var(--cw-ink-3)", gap: "0.375rem" }}>
        <Fact icon={DoorOpen} title={tr("Free seats in all exam halls at this time. {{seats_needed}} needed.", { seats_needed: time.seats_needed })}>
          {plural(time.seats_free, "free seat")} · {plural(time.halls_needed, "hall")} needed
        </Fact>
        {(invigilatorsChecked || time.min_break_minutes != null) && (
          <div className="d-flex flex-row flex-wrap row-gap-1" style={{ columnGap: "1.25rem" }}>
            {invigilatorsChecked && (
              <Fact icon={UserRoundCheck} title={tr("{{invigilators_needed}} needed", { invigilators_needed: time.invigilators_needed })}>
                {plural(time.invigilators_free, "invigilator")} free
              </Fact>
            )}
            {time.min_break_minutes != null && (
              <Fact icon={Coffee} title={tr("Shortest break between this exam and the students' other exam that day")}>
                {time.min_break_minutes > 0 ? tr("{{formatDuration}} from other exam", { formatDuration: formatDuration(time.min_break_minutes) }) : tr("Right next to other exam")}
              </Fact>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * The exam dates on one row, oldest first. The row scrolls sideways when the dates don't fit;
 * the arrow keys, Home and End move between them.
 */
function DateStrip({ dates, activeDate, onChange }) {
  const listRef = useRef(null);

  // Keep the chosen date in view when it changes (by click, keyboard or a new search).
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeDate]);

  const move = (event) => {
    const index = dates.findIndex((item) => item.date === activeDate);
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: dates.length - 1 }[event.key];
    if (next === undefined || !dates[next]) return;
    event.preventDefault();
    onChange(dates[next].date);
    listRef.current?.querySelectorAll('[role="tab"]')[next]?.focus();
  };

  return (
    <div ref={listRef} role="tablist" aria-label={tr("Exam dates")} onKeyDown={move} className="d-flex flex-row flex-nowrap gap-2 overflow-x-auto scroll-bar-sm p-1 mb-2">
      {dates.map((item, index) => {
        const active = item.date === activeDate;
        const count = item.times.length;
        // Show the month on the first date and where a new month starts.
        const newMonth = index === 0 || item.date.slice(0, 7) !== dates[index - 1].date.slice(0, 7);
        const countLabel = count ? `${count} time${count === 1 ? "" : "s"}` : tr("No times");
        return (
          <button
            key={item.date}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            aria-label={`${formatExamDate(item.date, "EEEE d MMMM")}, ${count ? `${count} free time${count === 1 ? "" : "s"}` : "no free time"}`}
            onClick={() => onChange(item.date)}
            className={`d-flex flex-column align-items-center flex-shrink-0 rounded-3 border-1 border-solid px-2 py-1 ${
              active ? "border-primary-500 bg-primary-50" : "border-iron-200 bg-white hover-border-primary-300"
            }`}
            style={{ flex: "1 0 4.5rem", minWidth: "4.5rem", color: "var(--cw-ink)" }}
          >
            <span className={`font-size-xs fw-medium text-uppercase ${active ? "text-primary-500" : ""}`} style={active ? undefined : { color: "var(--cw-ink-3)" }}>
              {formatExamDate(item.date, "EEE")}
            </span>
            <span
              className={`font-size-lg fw-semibold lh-sm text-nowrap ${active ? "text-primary-500" : ""}`}
              style={{ fontVariantNumeric: "tabular-nums", ...(active || count ? {} : { color: "var(--cw-ink-3)" }) }}
            >
              {formatExamDate(item.date, "d")}
              {newMonth && <span className="font-size-xs fw-medium ms-1">{formatExamDate(item.date, "MMM")}</span>}
            </span>
            <span className={`font-size-xs text-nowrap ${count ? "" : "text-old-lace-700"}`} style={count ? { color: "var(--cw-ink-3)" } : undefined}>
              {countLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const muted = { color: "var(--cw-ink-3)" };
const warn = { color: "var(--cw-warn-ink)" };

/** A small label over its value. `size` sets the value's weight in the hierarchy. */
const Stat = ({ label, title, style, children }) => (
  <div className="d-flex flex-column" title={title} style={{ gap: 2 }}>
    <span className="font-size-xs" style={muted}>{label}</span>
    <span className="font-size-md fw-semibold text-nowrap lh-sm" style={{ color: "var(--cw-ink)", ...style }}>
      {children}
    </span>
  </div>
);

/** What the search could not check: an icon, a title with its status or action beside it, and one short line. */
const Limitation = ({ icon: LimitationIcon, tone, title, description, aside }) => (
  <div className="d-flex flex-row align-items-start gap-2" style={{ minWidth: 0 }}>
    <LimitationIcon size={16} strokeWidth={1.75} aria-hidden="true" className="flex-shrink-0" style={{ marginTop: 1, ...(tone === "warn" ? warn : muted) }} />
    <div className="d-flex flex-column" style={{ minWidth: 0, gap: 2 }}>
      <span className="d-flex flex-row flex-wrap align-items-center column-gap-2">
        <span className="font-size-sm fw-medium" style={tone === "warn" ? warn : { color: "var(--cw-ink)" }}>{title}</span>
        {aside && <span className="font-size-xs">{aside}</span>}
      </span>
      <span className="font-size-xs" style={muted}>{description}</span>
    </div>
  </div>
);

const GUTTER = "1.25rem";

/**
 * Items in a row with a thin line between them. Each item draws the line on its left; the row is pulled left
 * inside a clipping box, so the first item of every line (also after wrapping) shows none.
 */
const DividedRow = ({ children, className = "" }) => (
  <div className={`overflow-hidden ${className}`}>
    <div className="d-flex flex-row flex-wrap row-gap-3" style={{ marginLeft: `calc(-${GUTTER} - 1px)`, paddingBlock: 2 }}>
      {Children.toArray(children).map((child, index) => (
        <div key={index} className="d-flex align-items-start" style={{ padding: `0 ${GUTTER}`, borderLeft: "1px solid var(--cw-line)", minWidth: 0, maxWidth: "100%" }}>
          {child}
        </div>
      ))}
    </div>
  </div>
);

const SPREAD_GAP = 24;

/**
 * Items spread across a card (space-between) with a thin line centred in each gap. When they no longer fit on
 * one line they wrap without lines, since a line at the start or end of a wrapped row would only add noise.
 * The fit is measured from the items' own widths, so switching layouts can't flip it back.
 */
function SpreadRow({ children }) {
  const rowRef = useRef(null);
  const items = Children.toArray(children);
  const [wraps, setWraps] = useState(false);

  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    const measure = () => {
      const widths = [...row.querySelectorAll(":scope > [data-item]")].map((item) => item.offsetWidth);
      const needed = widths.reduce((sum, width) => sum + width, 0) + (widths.length - 1) * (2 * SPREAD_GAP + 1);
      setWraps(row.clientWidth < needed);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, [items.length]);

  return (
    <div
      ref={rowRef}
      className={`d-flex flex-row align-items-stretch row-gap-3 ${wraps ? "flex-wrap" : "flex-nowrap justify-content-between"}`}
      style={{ columnGap: wraps ? SPREAD_GAP * 1.25 : SPREAD_GAP }}
    >
      {items.map((child, index) => [
        index > 0 && !wraps && <span key={`line-${index}`} aria-hidden="true" className="flex-shrink-0" style={{ width: 1, background: "var(--cw-line)" }} />,
        <div key={`item-${index}`} data-item className="d-flex align-items-start flex-shrink-0">
          {child}
        </div>,
      ])}
    </div>
  );
}

const specialtyName = (label = "") => label.split(" · ")[0];

/**
 * Two rows: what the free times were found with, the pick and how long the results are kept; then what the
 * search did not check (invigilators, specialties without the exam).
 */
function SchedulingSummary({ course, proposal, form, pick, msLeft }) {
  const [open, setOpen] = useState(false);
  const candidates = proposal.candidates?.total ?? 0;
  const missing = proposal.specialties_without_exam ?? [];
  const expired = msLeft === 0;
  // The full life of these results, from when they arrived (older ones without the stamp use the server's 30 minutes).
  const totalMs = proposal.received_at && proposal.expires_at ? new Date(proposal.expires_at).getTime() - proposal.received_at : 30 * 60_000;
  const noun = examNoun(course.exam_type);
  const invigilatorsUnchecked = proposal.checks?.invigilators === false;
  const hasLimitations = invigilatorsUnchecked || missing.length > 0;
  const missingNames = missing.length === 1 ? specialtyName(missing[0].label) : tr("{{specialtyName}} and {{value}} more", { specialtyName: specialtyName(missing[0]?.label), value: missing.length - 1 });

  return (
    <section className="d-flex flex-column gap-3 mb-3" style={{ paddingBottom: "0.75rem", borderBottom: "1px solid var(--cw-line)" }} aria-label={tr("Search summary")}>
      <div className="card rounded-4 border-1 border-solid border-iron-200 bg-white" style={{ padding: "0.875rem 1rem" }}>
        <SpreadRow>
          <Stat label={tr("Candidates")} title={(proposal.candidates?.by_exam ?? []).map((item) => `${item.specialty}: ${item.candidate_count}`).join("\n")}>
            {candidates.toLocaleString()}
          </Stat>
          <Stat label={tr("Duration")}>{formatDuration(proposal.duration_minutes)}</Stat>
          <Stat label={tr("Search window")}>
            {formatTime(form.start_time)} – {formatTime(form.end_time)}
          </Stat>
          <Stat label={tr("Selected")} style={pick ? undefined : muted}>
            {pick ? "1 time" : tr("None")}
          </Stat>
          {msLeft !== null && (
            <Stat label={tr("Results")} title={tr("Free times can change, so the results are only kept for a short while.")}>
              <ExpiryRing msLeft={msLeft} totalMs={totalMs} />
            </Stat>
          )}
        </SpreadRow>
      </div>

      {hasLimitations && (
        <DividedRow>
          {invigilatorsUnchecked && (
            <Limitation
              icon={UserRound}
              title={tr("Invigilators")}
              description={tr("Assigned during timetable generation.")}
              aside={<span style={muted}>· Not checked</span>}
            />
          )}
          {missing.length > 0 && (
            <Limitation
              icon={TriangleAlert}
              tone="warn"
              title={tr("{{missingCount}} specialt{{value}} excluded", { missingCount: missing.length, value: missing.length === 1 ? tr("y") : tr("ies") })}
              description={missing.length === 1 ? `${missingNames}: ${exclusionReason(missing[0], noun)}` : tr("{{missingNames}}. See why in Details.", { missingNames })}
              aside={
                <Button variant="link" size="sm" iconRight={ArrowRight} onClick={() => setOpen(true)} aria-haspopup="dialog">
                  <T>Details</T>
                </Button>
              }
            />
          )}
        </DividedRow>
      )}

      <CustomModal show={open} handleClose={() => setOpen(false)} size={MODAL_SIZE.MD}>
        <LinkedSpecialtiesDialog course={course} handleClose={() => setOpen(false)} />
      </CustomModal>
    </section>
  );
}

function PickTimeStep({ nextStep, previousStep, drawerData }) {
  const { course, form, proposal, pick, setPick, generate, runGenerate } = drawerData;
  const dates = proposal?.dates ?? [];
  const [activeDate, setActiveDate] = useState(pick?.date ?? dates.find((date) => date.times.length)?.date ?? dates[0]?.date);
  const msLeft = useTimeLeft(proposal?.expires_at);
  const expired = msLeft === 0;
  const date = dates.find((item) => item.date === activeDate) ?? dates[0];

  if (!proposal) {
    return (
      <WizardStep footer={<WizardFooter onBack={previousStep} />}>
        <EmptyState title={tr("No times yet")} text={tr("Go back, choose the dates, length and hours, and find free times.")} />
      </WizardStep>
    );
  }

  return (
    <WizardStep
      // title="Pick the time of the joint exam"
      // description={`A joint exam takes place once, at the same time for every linked specialty. Every time below is free for all their students, with enough hall seats${
      //   proposal.checks?.invigilators === false ? "" : " and invigilators"
      // }.`}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel={tr("Review")}
          nextDisabled={!pick || expired}
        />
      }
    >
      <SchedulingSummary
        course={course}
        proposal={proposal}
        form={form}
        pick={pick}
        msLeft={msLeft}
      />

      {expired ? (
        <div role="alert">
          <EmptyState
            icon="lucide:timer-off"
            title={tr("These times have expired")}
            text={tr("Free times change as other exams are scheduled. Search again to see what is free now; your current pick will be cleared.")}
            action={
              <Button variant="primary" icon={RefreshCw} onClick={() => runGenerate()} disabled={generate.isPending} className="mt-2">
                {generate.isPending ? tr("Finding free times…") : tr("Find free times again")}
              </Button>
            }
          />
        </div>
      ) : dates.length === 0 ? (
        <EmptyState icon="lucide:calendar-x-2" title={tr("No shared exam dates")} text={proposal.summary?.message} />
      ) : (
        <>
          <DateStrip dates={dates} activeDate={date?.date} onChange={setActiveDate} />
          {date && (
            <TabPanel panelKey={date.date}>
              <Section
                label={tab(date)}
                hint={date.message}
                action={
                  !expired && (
                    <Button variant="ghost" size="sm" icon="lucide:refresh-cw" onClick={() => runGenerate()}>
                      {generate.isPending ? tr("Finding…") : tr("Find again")}
                    </Button>
                  )
                }
              >
                {date.times.length === 0 ? (
                  <EmptyState icon="lucide:calendar-x-2" title={tr("No free time on {{formatExamDate}}", { formatExamDate: formatExamDate(date.date) })} text={date.message} />
                ) : (
                  <div className="row g-2" role="radiogroup" aria-label={tr("Free times on {{formatExamDate}}", { formatExamDate: formatExamDate(date.date, "EEEE d MMMM") })}>
                    {date.times.map((time) => (
                      <div key={time.option_id} className="col-12 col-xl-6">
                        <ExamTimeCard
                          invigilatorsChecked={proposal.checks?.invigilators !== false}
                          time={time}
                          selected={pick?.option_id === time.option_id}
                          recommended={proposal.recommended_option_id === time.option_id}
                          disabled={expired}
                          onSelect={() => setPick(time)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </Section>
            </TabPanel>
          )}
        </>
      )}
    </WizardStep>
  );
}

const tab = (date) =>
  `${formatExamDate(date.date, "EEEE d MMMM")}${date.other_exams_that_day ? ` · ${date.other_exams_that_day} other exam(s)` : ""}`;

export default PickTimeStep;
