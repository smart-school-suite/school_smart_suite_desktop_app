import { Check } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { EmptyState, Note, SegmentedTabs, Section, TabPanel, WizardFooter, WizardStep } from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { useRecommendedSlots } from "../../../../hooks/semesterTimetableHelper/useSlotSuggestions";
import {
  addRequestSlot,
  clearRequestDay,
  removeRequestSlot,
  updateRequestSlot,
} from "../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { dayLayoutFor } from "../../../../utils/semesterTimetable/periodEstimates";
import { availabilityPayload, busyReasons as busyReasonsIn, usePeriodDurationId } from "./availability";
import {
  FIELD_LABELS,
  allRequests,
  isRequestComplete,
  requestEntryOf,
  requestsForDay,
  timeOf,
} from "../../../../utils/semesterTimetable/requestedSlots";
import { dayLabel, dayShortLabel, formatTime, fromMinutes, sortDays } from "../../../../utils/semesterTimetable/timeUtils";
import { useRequestOptions } from "./useRequestOptions";
import Button from "../../../../components/Buttons/Button";
import T, { tr } from "../../../../i18n/T";

/**
 * Requests never take typed times: each request picks one of the day's
 * periods, laid out from the operating hours, that day's period length and
 * its breaks exactly as generation lays them out. Once the teacher or course
 * is known, periods where they are busy are marked and cannot be picked.
 */

/** 60 -> "1 hour", 45 -> "45 minutes", 90 -> "1 hour 30 minutes". */
const spellDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} ${hours === 1 ? "hour" : "hours"}`, rest && `${rest} ${rest === 1 ? "minute" : "minutes"}`]
    .filter(Boolean)
    .join(" ");
};

const rangeLabel = (start, end) => `${formatTime(start)} – ${formatTime(end)}`;

function RequestConfigureStep({ config, nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { soft_constraints: soft, hard_constraints: hard } = useSelector((state) => state.semesterTimetable);
  const entry = requestEntryOf(soft, config.key);
  const days = sortDays(entry.days);
  const [activeDay, setActiveDay] = useState(days[0] ?? "");
  const day = days.includes(activeDay) ? activeDay : (days[0] ?? "");
  const requests = requestsForDay(entry, day);
  const everything = allRequests(entry);
  const incomplete = everything.filter((request) => !isRequestComplete(request, config));
  const options = useRequestOptions(config);
  const layout = dayLayoutFor(hard, day);

  // Teacher windows: only the teachers picked in the Teachers step are offered,
  // and with just one picked, a new request starts with that teacher.
  // Course time slots: likewise for the courses picked in the Courses step.
  const teacherIds = config.pickTeachers ? (entry.teacher_ids ?? []).map(String) : null;
  const courseIds = config.pickCourses ? (entry.course_ids ?? []).map(String) : null;
  const add = () =>
    dispatch(
      addRequestSlot({
        constraint: config.key,
        day,
        preset: {
          ...(teacherIds?.length === 1 ? { teacher_id: teacherIds[0] } : {}),
          ...(courseIds?.length === 1 ? { course_id: courseIds[0] } : {}),
        },
      }),
    );

  return (
    <WizardStep
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel={`Review ${config.noun.many}`}
          nextDisabled={everything.length === 0 || incomplete.length > 0}
          hint={
            everything.length === 0
              ? tr("Add at least one {{one}}", { one: config.noun.one })
              : tr("{{incompleteCount}} {{value}} a {{value2}} and a period", { incompleteCount: incomplete.length, value: incomplete.length === 1 ? tr("request needs") : tr("requests need"), value2: config.fields.map((field) => FIELD_LABELS[field].toLowerCase()).join(", ") })
          }
        />
      }
    >
      {days.length === 0 ? (
        <EmptyState title={tr("No days selected")} text={tr("Go back and choose the days these requests apply to.")} />
      ) : (
        <>
          <SegmentedTabs
            tabs={days.map((tabDay) => ({
              key: tabDay,
              label: dayShortLabel(tabDay),
              fullLabel: dayLabel(tabDay),
              count: requestsForDay(entry, tabDay).length,
            }))}
            activeKey={day}
            onChange={setActiveDay}
          />

          <TabPanel panelKey={day}>
            {!layout ? (
              <EmptyState
                icon="lucide:clock-alert"
                title={tr("No periods on {{dayLabel}} yet", { dayLabel: dayLabel(day) })}
                text={tr("Set the operating hours and period length first.")}
              />
            ) : requests.length === 0 ? (
              <EmptyState
                icon="lucide:clock-plus"
                title={`No ${config.noun.many} on ${dayLabel(day)}`}
                action={
                  <Button variant="secondary" onClick={add}>
                    Add {config.noun.one}
                  </Button>
                }
              />
            ) : (
              <Section
                label={`${requests.length} ${requests.length === 1 ? config.noun.one : config.noun.many}`}
                action={
                  <>
                    <Button variant="ghost" size="sm" icon="lucide:rotate-ccw" onClick={() => dispatch(clearRequestDay({ constraint: config.key, day }))}>
                      <T>Clear day</T>
                    </Button>
                    <Button variant="ghost" size="sm" icon="lucide:plus" onClick={add}>
                      Add {config.noun.one}
                    </Button>
                  </>
                }
              >
                <div className="d-flex flex-column gap-3">
                  {requests.map((request, index) => (
                    <RequestCard
                      key={request.id}
                      config={config}
                      day={day}
                      index={index}
                      request={request}
                      options={options}
                      hard={hard}
                      layout={layout}
                      teacherIds={teacherIds}
                      courseIds={courseIds}
                      others={requests.filter((other) => other.id !== request.id)}
                    />
                  ))}
                </div>
              </Section>
            )}
          </TabPanel>
        </>
      )}
    </WizardStep>
  );
}

/* -------------------------------------------------------------------------- */
/* One request                                                                */
/* -------------------------------------------------------------------------- */

function RequestCard({ config, day, index, request, options, hard, layout, teacherIds, courseIds, others }) {
  const dispatch = useDispatch();
  const update = (changes) =>
    dispatch(updateRequestSlot({ constraint: config.key, day, slotId: request.id, changes }));

  // Availability comes from the recommender, asked for exactly this day's
  // periods (same hours, length and breaks), once a teacher or course is set.
  const periodId = usePeriodDurationId(hard, day);

  const subjectKnown = config.suggest === "recommended" && (request.teacher_id || request.course_id);
  const payload = subjectKnown
    ? availabilityPayload({
        day,
        layout,
        hard,
        periodId,
        schoolSemesterId: options.schoolSemester?.id,
        teacher_id: request.teacher_id,
        course_id: request.course_id,
        hall_id: request.hall_id,
      })
    : null;
  const availability = useRecommendedSlots(payload, { enabled: Boolean(payload) });
  const data = availability.data?.data ?? {};

  // For assignments, a chosen course narrows the teacher list to its teachers.
  const courseTeachers = data.teachers;
  const optionsFor = (field) => {
    if (field === "course_id" && courseIds?.length) {
      return options.options.course_id.filter((option) => courseIds.includes(String(option.value)));
    }
    if (field !== "teacher_id") return options.options[field];
    if (request.course_id && courseTeachers?.length) {
      return courseTeachers.map((teacher) => ({ value: teacher.id, label: teacher.name }));
    }
    if (teacherIds?.length) {
      return options.options.teacher_id.filter((option) => teacherIds.includes(String(option.value)));
    }
    return options.options.teacher_id;
  };

  const start = timeOf(request.start_time);
  const end = timeOf(request.end_time);

  const busyReasons = (period) => busyReasonsIn(data, period);
  const takenByOther = (period) =>
    others.some((other) => timeOf(other.start_time) === fromMinutes(period.start) && timeOf(other.end_time) === fromMinutes(period.end));

  const choices = layout.periods.map((period) => {
    const startTime = fromMinutes(period.start);
    const endTime = fromMinutes(period.end);
    const reasons = busyReasons(period);
    return {
      ...period,
      startTime,
      endTime,
      selected: start === startTime && end === endTime,
      busy: reasons.length > 0,
      reason: reasons[0] ?? null,
      taken: takenByOther(period),
    };
  });
  const matches = choices.some((choice) => choice.selected);

  const pick = (choice) => {
    const changes = { start_time: choice.startTime, end_time: choice.endTime };
    // Assignments: picking a period fills in a teacher who is free then.
    if (config.fields.includes("teacher_id") && !request.teacher_id) {
      const free = (data.recommended ?? []).find((slot) => slot.start_time === choice.startTime && slot.end_time === choice.endTime);
      if (free?.teachers?.length) changes.teacher_id = free.teachers[0].id;
    }
    update(changes);
  };

  return (
    <div className="cw-request">
      <div className="cw-request__head">
        <span className="cw-request__index">#{index + 1}</span>
        <div className="cw-request__fields">
          {config.fields.map((field) => (
            <select
              key={field}
              aria-label={FIELD_LABELS[field]}
              className="form-select form-select-sm font-size-sm"
              value={request[field] ?? ""}
              disabled={options.loading[field]}
              onChange={(event) => {
                const value = event.target.value || null;
                // A different course may not be taught by the chosen teacher.
                const reset = field === "course_id" && config.fields.includes("teacher_id") ? { teacher_id: null } : {};
                update({ [field]: value, ...reset });
              }}
            >
              <option value="">
                {options.loading[field]
                  ? tr("Loading…")
                  : options.errors[field]
                    ? tr("Could not load {{value}}s", { value: FIELD_LABELS[field].toLowerCase() })
                    : `Choose a ${FIELD_LABELS[field].toLowerCase()}`}
              </option>
              {optionsFor(field).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                  {option.meta ? ` (${option.meta})` : ""}
                </option>
              ))}
            </select>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          danger
          icon="lucide:x"
          onClick={() => dispatch(removeRequestSlot({ constraint: config.key, day, slotId: request.id }))}
          aria-label={tr("Remove request")}
          title={tr("Remove request")}
        />
      </div>

      {availability.error && (
        <Note icon="lucide:circle-alert"><T>Availability couldn't be checked. Every period is shown.</T></Note>
      )}

      <ul className="cw-periods cw-periods--grid" role="radiogroup" aria-label={tr("Period")} aria-busy={availability.isFetching || undefined}>
        {choices.map((choice) => {
          const blocked = (choice.busy || choice.taken) && !choice.selected;
          return (
            <li key={choice.start}>
              <button
                type="button"
                role="radio"
                aria-checked={choice.selected}
                disabled={blocked}
                className={`cw-period cw-period--pick ${choice.selected ? "is-free" : ""} ${blocked ? "is-busy" : ""}`}
                onClick={() => pick(choice)}
                title={choice.reason ?? undefined}
              >
                <span className="cw-period__text">
                  <span className="cw-period__range">{rangeLabel(choice.startTime, choice.endTime)}</span>
                  <span className="cw-period__length">
                    {choice.busy ? tr("Busy") : choice.taken ? tr("In another {{one}}", { one: config.noun.one }) : spellDuration(choice.end - choice.start)}
                  </span>
                </span>
                {choice.selected && (
                  <span className="cw-period__check" aria-hidden="true">
                    <Check size={11} strokeWidth={3.5} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {start && end && !matches && (
        <Note icon="lucide:triangle-alert">
          The saved time {rangeLabel(start, end)} isn't one of the day's periods. Pick a period above.
        </Note>
      )}
    </div>
  );
}

export default RequestConfigureStep;
