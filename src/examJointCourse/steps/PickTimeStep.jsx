import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import { Icon } from "@iconify/react";
import { Circle, CircleCheck, Coffee, DoorOpen, ThumbsUp, UserRoundCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EmptyState, Note, Section, TabPanel, TimeSpan, WizardFooter, WizardStep } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { formatExamDate } from "../../examTimetable/constraints/fields";
import { formatDuration, formatTime } from "../../utils/semesterTimetable/timeUtils";
import Button from "../../components/Buttons/Button";
import { tr } from "../../i18n/T";
/** Minutes until the proposal expires, refreshed every 15 seconds. */
const useMinutesLeft = (expiresAt) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);
  return expiresAt ? Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 60_000)) : null;
};

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** One fact that can differ between two times; the date, course and candidate count are the same for all of them. */
const Fact = ({ icon: FactIcon, title, children }) => (
  <span className="d-inline-flex align-items-center gap-1 text-nowrap" title={title}>
    <FactIcon size={13} strokeWidth={1.75} aria-hidden="true" />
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
      className={`card rounded-3 p-2 w-100 h-100 d-flex flex-column gap-1 border-1 border-solid ${
        selected ? "border-primary-500 bg-primary-50" : "border-iron-200 bg-white"
      } ${disabled ? "opacity-50" : "pointer-cursor hover-border-primary-300"}`}
    >
      <div className="d-flex flex-row flex-wrap align-items-center justify-content-between column-gap-2">
        <span className="font-size-md text-nowrap">
          <TimeSpan start={time.start_time} end={time.end_time} />
        </span>
        <span className="d-flex flex-row align-items-center gap-2 flex-shrink-0 ms-auto">
          {recommended && (
            <span className="d-inline-flex align-items-center gap-1 font-size-xs fw-medium text-fern-600">
              <ThumbsUp size={12} strokeWidth={2} aria-hidden="true" />
              Recommended
            </span>
          )}
          {selected ? (
            <CircleCheck size={18} className="text-primary-500" aria-hidden="true" />
          ) : (
            <Circle size={18} strokeWidth={1.5} className="text-iron-400" aria-hidden="true" />
          )}
        </span>
      </div>

      <div className="d-flex flex-row flex-wrap align-items-center column-gap-3 row-gap-1 font-size-xs" style={{ color: "var(--cw-ink-3)" }}>
        <Fact icon={DoorOpen} title={`Free seats in all exam halls at this time. ${time.seats_needed} needed.`}>
          {plural(time.seats_free, "free seat")} · {plural(time.halls_needed, "hall")} needed
        </Fact>
        {invigilatorsChecked && (
          <Fact icon={UserRoundCheck} title={`${time.invigilators_needed} needed`}>
            {plural(time.invigilators_free, "invigilator")} free
          </Fact>
        )}
        {time.min_break_minutes != null && (
          <Fact icon={Coffee} title="Shortest break between this exam and the students' other exam that day">
            {time.min_break_minutes > 0 ? `${formatDuration(time.min_break_minutes)} from other exam` : "Right next to other exam"}
          </Fact>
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
    <div ref={listRef} role="tablist" aria-label="Exam dates" onKeyDown={move} className="d-flex flex-row flex-nowrap gap-2 overflow-x-auto scroll-bar-sm p-1 mb-2">
      {dates.map((item, index) => {
        const active = item.date === activeDate;
        const count = item.times.length;
        // Show the month on the first date and where a new month starts.
        const newMonth = index === 0 || item.date.slice(0, 7) !== dates[index - 1].date.slice(0, 7);
        const countLabel = count ? `${count} time${count === 1 ? "" : "s"}` : "No times";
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

function PickTimeStep({ nextStep, previousStep, drawerData }) {
  const { course, form, proposal, pick, setPick, generate, runGenerate } = drawerData;
  const dates = proposal?.dates ?? [];
  const [activeDate, setActiveDate] = useState(pick?.date ?? dates.find((date) => date.times.length)?.date ?? dates[0]?.date);
  const minutesLeft = useMinutesLeft(proposal?.expires_at);
  const expired = minutesLeft === 0;
  const date = dates.find((item) => item.date === activeDate) ?? dates[0];
  const missing = proposal?.specialties_without_exam ?? [];

  if (!proposal) {
    return (
      <WizardStep footer={<WizardFooter onBack={previousStep} />}>
        <EmptyState title="No times yet" text="Go back, choose the dates, length and hours, and find free times." />
      </WizardStep>
    );
  }

  const candidates = proposal.candidates?.total ?? 0;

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
          nextLabel="Review"
          nextDisabled={!pick || expired}
          hint={expired ? "These times expired" : "Pick a time"}
        />
      }
    >
      <div className="jcs-context">
        <span
          className="jcs-context__item"
          title={(proposal.candidates?.by_exam ?? []).map((item) => `${item.specialty}: ${item.candidate_count}`).join("\n")}
        >
          <Icon icon="lucide:users" width={14} height={14} />
          {candidates} candidate{candidates === 1 ? "" : "s"}
        </span>
        <span className="jcs-context__item">
          <Icon icon="lucide:hourglass" width={14} height={14} />
          {proposal.duration_minutes} min
        </span>
        <span className="jcs-context__item">
          <Icon icon="lucide:clock" width={14} height={14} />
          {formatTime(form.start_time)} – {formatTime(form.end_time)}
        </span>
        <span className="jcs-context__item">
          <Icon icon="lucide:circle-check" width={14} height={14} />
          {pick ? "1 of 1 selected" : "None selected"}
        </span>
        {minutesLeft !== null && (
          <span className={`jcs-context__item ${minutesLeft <= 5 ? "jcs-context__item--warn" : ""}`}>
            <Icon icon="lucide:timer" width={14} height={14} />
            {expired ? "Expired" : `Expires in ${minutesLeft} min`}
          </span>
        )}
      </div>

      {proposal.checks?.invigilators === false && (
        <div className="mb-3">
          <Note icon="lucide:user-round-check">{proposal.checks.invigilators_message}</Note>
        </div>
      )}

      {missing.length > 0 && (
        <div className="mb-3">
          <Note>
            Only the linked specialties' students were checked. {missing.map((item) => item.label).join(", ")}{" "}
            {missing.length === 1 ? "has" : "have"} no {course.exam_type?.name ?? "exam"} yet; find the times again once{" "}
            {missing.length === 1 ? "its" : "their"} exam is created.
          </Note>
        </div>
      )}

      {expired && (
        <div className="jcs-alert jcs-alert--warn mb-3" role="alert">
          <Icon icon="lucide:timer-off" width={18} height={18} className="jcs-alert__icon" />
          <div className="d-flex flex-column gap-1">
            <span className="fw-semibold">These times have expired</span>
            <span>Free times can change, so find them again before saving. Your pick will be cleared.</span>
            <Button variant="link" icon="lucide:refresh-cw" onClick={() => runGenerate()}>
              {generate.isPending ? "Finding free times…" : "Find free times again"}
            </Button>
          </div>
        </div>
      )}

      {dates.length === 0 ? (
        <EmptyState icon="lucide:calendar-x-2" title="No shared exam dates" text={proposal.summary?.message} />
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
                      {generate.isPending ? "Finding…" : "Find again"}
                    </Button>
                  )
                }
              >
                {date.times.length === 0 ? (
                  <EmptyState icon="lucide:calendar-x-2" title={`No free time on ${formatExamDate(date.date)}`} text={date.message} />
                ) : (
                  <div className="row g-2" role="radiogroup" aria-label={`Free times on ${formatExamDate(date.date, "EEEE d MMMM")}`}>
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
