import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { DayPicker, EmptyState, Note, Outline, Panel, PointList, Section, Stats, TimeSpan, WizardFooter, WizardStep } from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../components/Toast/ToastSuccess";
import {
  addRequestDay,
  removeRequestDay,
  removeRequestSlot,
} from "../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import {
  FIELD_LABELS,
  allRequests,
  requestEntryOf,
  requestsForDay,
  timeOf,
} from "../../../../utils/semesterTimetable/requestedSlots";
import {
  dayLabel,
  resolveScheduleDays,
  sortDays,
  toMinutes,
} from "../../../../utils/semesterTimetable/timeUtils";
import { useRequestOptions } from "./useRequestOptions";
import Button from "../../../../components/Buttons/Button";
import T, { tr } from "../../../../i18n/T";
const useEntry = (config) =>
  useSelector((state) =>
    requestEntryOf(state.semesterTimetable.soft_constraints, config.key),
  );

/* -------------------------------------------------------------------------- */
/* Introduction                                                               */
/* -------------------------------------------------------------------------- */

export function RequestIntroStep({ config, nextStep }) {
  return (
    <WizardStep
      title={config.title}
      description={config.description}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section label={tr("How it works")}>
        <Panel>
          <PointList items={config.points} />
        </Panel>
      </Section>

      <Section>
        <Note icon="lucide:calendar-search">
          <strong><T>Suggested times.</T></strong>{" "}
          {config.suggest === "periods"
            ? tr("Each day shows the periods that fit your operating hours and period length, so requests line up with the timetable grid.")
            : tr("Times are checked against the published timetables and joint courses, so you only pick times that are actually free.")}
        </Note>
      </Section>

      <Section label={tr("What you will set up")}>
        <Outline
          items={[
            { title: tr("Days"), text: tr("The days these requests apply to.") },
            {
              title:
                config.noun.many[0].toUpperCase() + config.noun.many.slice(1),
              text: tr("Who or what, and when: {{value}} and a time.", { value: config.fields
                .map((field) => FIELD_LABELS[field].toLowerCase())
                .join(", ") }),
            },
            { title: tr("Review"), text: tr("Check every request before saving.") },
          ]}
        />
      </Section>
    </WizardStep>
  );
}

/* -------------------------------------------------------------------------- */
/* Days                                                                       */
/* -------------------------------------------------------------------------- */

export function RequestDaysStep({ config, nextStep, previousStep }) {
  const dispatch = useDispatch();
  const entry = useEntry(config);
  const opDays = useSelector(
    (state) =>
      state.semesterTimetable.hard_constraints.operational_period
        .operational_days,
  );
  const hasRequests = entry.slots.some((item) => item.slots?.length);

  const toggle = (day, isSelected) =>
    dispatch(
      isSelected
        ? removeRequestDay({ constraint: config.key, day })
        : addRequestDay({ constraint: config.key, day }),
    );

  return (
    <WizardStep
      title={tr("Which days?")}
      description={tr("Select the days you want to add {{many}} for.", { many: config.noun.many })}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextDisabled={entry.days.length === 0}
          hint={tr("Select at least one day")}
        />
      }
    >
      <Section
        label={tr("Days")}
        hint={
          entry.days.length
            ? `${entry.days.length} selected · ${sortDays(entry.days).map(dayLabel).join(", ")}`
            : tr("Only operating days can be selected")
        }
      >
        <DayPicker
          selected={entry.days}
          available={resolveScheduleDays(opDays)}
          onToggle={toggle}
        />
      </Section>
      {hasRequests && (
        <Section>
          <Note>
            Removing a day also removes the {config.noun.many} set for it.
          </Note>
        </Section>
      )}
    </WizardStep>
  );
}

/* -------------------------------------------------------------------------- */
/* Review                                                                     */
/* -------------------------------------------------------------------------- */

export function RequestReviewStep({
  config,
  handleClose,
  previousStep,
  goToStep,
}) {
  const dispatch = useDispatch();
  const entry = useEntry(config);
  const { labels } = useRequestOptions(config);
  const days = sortDays(entry.days);
  const everything = allRequests(entry);
  const subjects = new Set(
    everything.map((request) =>
      config.fields.map((field) => request[field]).join("|"),
    ),
  );

  const save = () => {
    handleClose();
    toast.custom(
      <ToastSuccess
        title={tr("Configuration Successful")}
        description={tr("Configuration has been successfully completed.")}
      />,
    );
  };

  return (
    <WizardStep
      title={tr("Review {{many}}", { many: config.noun.many })}
      description={tr("These requests are sent with the next timetable generation.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={save}
          nextLabel={`Save ${config.noun.many}`}
          nextIcon="lucide:check"
        />
      }
    >
      <Section label={tr("Summary")}>
        <Stats
          items={[
            { label: tr("Days"), value: days.length },
            {
              label:
                config.noun.many[0].toUpperCase() + config.noun.many.slice(1),
              value: everything.length,
            },
            {
              label:
                config.fields.length > 1
                  ? tr("Distinct lessons")
                  : FIELD_LABELS[config.fields[0]] + "s",
              value: subjects.size,
            },
          ]}
        />
      </Section>

      <Section
        label={tr("By day")}
        action={
          <Button
            variant="link"
            icon="lucide:pencil"
            onClick={() => goToStep(`${config.stepPrefix}_BUILDER_STEP`)}
          >
            <T>Edit</T>
          </Button>
        }
      >
        {days.length === 0 ? (
          <EmptyState
            title={tr("Nothing to review")}
            text={tr("No days have been selected.")}
          />
        ) : (
          <ul className="cw-daylist">
            {days.map((day) => {
              const requests = [...requestsForDay(entry, day)].sort(
                (a, b) =>
                  (toMinutes(timeOf(a.start_time)) ?? 0) -
                  (toMinutes(timeOf(b.start_time)) ?? 0),
              );
              return (
                <li
                  key={day}
                  className={`cw-dayrow align-items-start ${requests.length ? "" : "is-muted"}`}
                >
                  <span className="cw-dayrow__day pt-1">{dayLabel(day)}</span>
                  <span className="cw-dayrow__value d-flex flex-column gap-2 py-1">
                    {requests.length ? (
                      requests.map((request) => (
                        <span
                          key={request.id}
                          className="d-flex flex-row align-items-center justify-content-between gap-2"
                        >
                          <span className="d-flex flex-column">
                            <TimeSpan
                              start={timeOf(request.start_time)}
                              end={timeOf(request.end_time)}
                            />
                            <span className="cw-muted font-size-sm">
                              {config.fields
                                .map(
                                  (field) =>
                                    labels[field]?.[request[field]] ??
                                    FIELD_LABELS[field],
                                )
                                .join(" · ")}
                            </span>
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            danger
                            icon="lucide:x"
                            onClick={() =>
                              dispatch(
                                removeRequestSlot({
                                  constraint: config.key,
                                  day,
                                  slotId: request.id,
                                }),
                              )
                            }
                            aria-label={tr("Remove request")}
                            title={tr("Remove request")}
                          />
                        </span>
                      ))
                    ) : (
                      <span>No {config.noun.many}</span>
                    )}
                  </span>
                  <span className="cw-dayrow__meta pt-1">
                    {requests.length ? (
                      <Badge variant={BADGE_VARIANT.PRIMARY}>{requests.length}</Badge>
                    ) : (
                      <Badge variant={BADGE_VARIANT.NEUTRAL}><T>Empty</T></Badge>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </WizardStep>
  );
}
